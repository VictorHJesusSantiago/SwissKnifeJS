import { mkdtemp } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { buildPortalServer } from "../packages/k8s-portal/src/server.js";
import { buildLogServer } from "../packages/log-aggregator/src/server.js";
import { buildFaqServer } from "../packages/faq-bot/src/server.js";
import { Logger } from "../packages/core/src/logger.js";

const silentLogger = new Logger("test", "error", () => {});
const started: Server[] = [];

afterEach(async () => {
  await Promise.all(started.splice(0).map((server) => new Promise<void>((resolve) => server.close(() => resolve()))));
});

async function listen(server: Server): Promise<string> {
  started.push(server);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  const { port } = server.address() as AddressInfo;
  return `http://127.0.0.1:${port}`;
}

async function tmp(prefix: string): Promise<string> {
  return mkdtemp(join(tmpdir(), prefix));
}

describe("k8s-portal — rotas", () => {
  async function start(overrides = {}) {
    const dir = await tmp("sk-portal-srv-");
    const server = buildPortalServer({
      adminToken: "admin-secret",
      dataFile: join(dir, "ns.json"),
      templatesFile: join(dir, "tpl.json"),
      auditFile: join(dir, "audit.log"),
      usageFile: join(dir, "usage.json"),
      logger: silentLogger,
      ...overrides
    });
    return listen(server);
  }

  it("expõe /health sem autenticação e com traceId", async () => {
    const base = await start();
    const res = await fetch(`${base}/health`);
    expect(res.status).toBe(200);
    expect(res.headers.get("x-trace-id")).toBeTruthy();
    expect(await res.json()).toEqual({ status: "ok" });
  });

  it("rejeita criação de namespace sem token (401 Problem Details)", async () => {
    const base = await start();
    const res = await fetch(`${base}/namespaces`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "pay", owner: "ana", team: "pay", cpu: "1", memory: "1Gi" })
    });
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body).toMatchObject({ status: 401, title: "Não autorizado" });
    expect(body.traceId).toBeTruthy();
  });

  it("cria namespace com token e devolve envelope paginado na listagem", async () => {
    const base = await start();
    const created = await fetch(`${base}/namespaces`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer admin-secret" },
      body: JSON.stringify({ name: "payments", owner: "ana", team: "pay", cpu: "1", memory: "1Gi" })
    });
    expect(created.status).toBe(201);
    const list = await fetch(`${base}/namespaces?limit=10`);
    const page = await list.json();
    expect(page).toMatchObject({ total: 1, limit: 10, offset: 0, nextOffset: null });
    expect(page.items).toHaveLength(1);
  });

  it("aceita o prefixo de versão /v1 nas mesmas rotas", async () => {
    const base = await start();
    const res = await fetch(`${base}/v1/namespaces`);
    expect(res.status).toBe(200);
    expect((await res.json()).items).toEqual([]);
  });

  it("rejeita injeção de YAML no manifesto via 400", async () => {
    const base = await start();
    const res = await fetch(`${base}/namespaces`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer admin-secret" },
      body: JSON.stringify({ name: "payments", owner: "ana\n---\nkind: Evil", team: "pay", cpu: "1", memory: "1Gi" })
    });
    expect(res.status).toBe(400);
    expect((await res.json()).detail).toMatch(/owner/);
  });

  it("aplica rate limit e responde 429 com Retry-After", async () => {
    const base = await start({ rateLimit: { limit: 2, windowMs: 60_000 } });
    await fetch(`${base}/namespaces`);
    await fetch(`${base}/namespaces`);
    const blocked = await fetch(`${base}/namespaces`);
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBeTruthy();
    expect(blocked.headers.get("x-ratelimit-remaining")).toBe("0");
  });
});

describe("log-aggregator — rotas", () => {
  async function start(overrides = {}) {
    const dir = await tmp("sk-logs-srv-");
    const server = await buildLogServer({
      adminToken: "logs-secret",
      dataFile: join(dir, "logs.ndjson"),
      alertsFile: join(dir, "rules.json"),
      savedQueriesFile: join(dir, "saved.json"),
      logger: silentLogger,
      ...overrides
    });
    return listen(server);
  }

  it("ingere log e permite consultá-lo", async () => {
    const base = await start();
    const ingest = await fetch(`${base}/logs`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ level: "error", service: "api", message: "timeout" })
    });
    expect(ingest.status).toBe(201);
    const query = await fetch(`${base}/logs?service=api`);
    expect((await query.json())).toHaveLength(1);
  });

  it("exige token para criar regra de alerta", async () => {
    const base = await start();
    const noAuth = await fetch(`${base}/alerts`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "x", pattern: "erro", matchType: "substring", threshold: 1, windowMs: 1000, target: { type: "console" } })
    });
    expect(noAuth.status).toBe(401);
    const withAuth = await fetch(`${base}/alerts`, {
      method: "POST", headers: { "content-type": "application/json", authorization: "Bearer logs-secret" },
      body: JSON.stringify({ name: "x", pattern: "erro", matchType: "substring", threshold: 1, windowMs: 1000, target: { type: "console" } })
    });
    expect(withAuth.status).toBe(201);
  });

  it("recusa regex perigosa vinda da requisição (ReDoS)", async () => {
    const base = await start();
    const res = await fetch(`${base}/alerts`, {
      method: "POST", headers: { "content-type": "application/json", authorization: "Bearer logs-secret" },
      body: JSON.stringify({ name: "x", pattern: "(a+)+$", matchType: "regex", threshold: 1, windowMs: 1000, target: { type: "console" } })
    });
    expect(res.status).toBe(400);
    expect((await res.json()).detail).toMatch(/ReDoS/);
  });

  it("busca via DSL devolve envelope paginado com scanned", async () => {
    const base = await start();
    await fetch(`${base}/logs`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ level: "error", service: "api", message: "falha X" })
    });
    const res = await fetch(`${base}/logs/search?q=level:error&limit=10`);
    const body = await res.json();
    expect(body).toMatchObject({ scanned: 1, total: 1, limit: 10 });
    expect(body.items).toHaveLength(1);
  });
});

describe("faq-bot — rotas", () => {
  async function start(overrides = {}) {
    const dir = await tmp("sk-faq-srv-");
    const server = await buildFaqServer({
      adminToken: "faq-secret",
      faqFile: join(dir, "faqs.json"),
      unansweredFile: join(dir, "unanswered.json"),
      metricsFile: join(dir, "metrics.json"),
      logger: silentLogger,
      ...overrides
    });
    return listen(server);
  }

  it("responde triagem quando não há FAQ e registra não-respondida", async () => {
    const base = await start();
    const res = await fetch(`${base}/`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: "como faço deploy?" })
    });
    expect(res.status).toBe(200);
    expect((await res.json()).category).toBe("triagem");
    const unanswered = await fetch(`${base}/unanswered`, { headers: { authorization: "Bearer faq-secret" } });
    expect((await unanswered.json()).items.length).toBeGreaterThanOrEqual(1);
  });

  it("exige token em /metrics e /unanswered", async () => {
    const base = await start();
    expect((await fetch(`${base}/metrics`)).status).toBe(401);
    expect((await fetch(`${base}/unanswered`)).status).toBe(401);
  });

  it("rejeita pergunta acima do limite de tamanho", async () => {
    const base = await start();
    const res = await fetch(`${base}/`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: "x".repeat(3000) })
    });
    expect(res.status).toBe(413);
  });

  it("não emite CORS wildcard por padrão", async () => {
    const base = await start();
    const res = await fetch(`${base}/health`);
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
  });
});
