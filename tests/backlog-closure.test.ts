import { mkdtemp } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { parseArgs } from "../packages/core/src/args.js";
import { HttpMetrics } from "../packages/core/src/metrics.js";
import { RateLimiter, InMemoryRateLimitStore, type RateLimitStore } from "../packages/core/src/rateLimit.js";
import { parseQuery, runQuery } from "../packages/log-aggregator/src/queryDsl.js";
import { buildLogServer } from "../packages/log-aggregator/src/server.js";
import { buildFaqServer } from "../packages/faq-bot/src/server.js";
import { Logger } from "../packages/core/src/logger.js";
import type { LogEntry } from "../packages/log-aggregator/src/store.js";

const silentLogger = new Logger("test", "error", () => {});
const started: Server[] = [];

afterEach(async () => {
  await Promise.all(started.splice(0).map((s) => new Promise<void>((resolve) => s.close(() => resolve()))));
});

async function listen(server: Server): Promise<string> {
  started.push(server);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

describe("D1 — parseArgs", () => {
  it("aceita valor negativo como valor da opção", () => {
    expect(parseArgs(["--threshold", "-5", "--port", "8080"])).toMatchObject({ threshold: "-5", port: "8080" });
  });

  it("trata `--` como terminador: tudo depois é posicional", () => {
    const args = parseArgs(["--flag", "--", "--not-a-flag", "-1", "file.txt"]);
    expect(args.flag).toBe(true);
    expect(args._).toEqual(["--not-a-flag", "-1", "file.txt"]);
  });

  it("opção seguida de outra opção longa vira flag booleana", () => {
    expect(parseArgs(["--verbose", "--out", "x"])).toMatchObject({ verbose: true, out: "x" });
  });
});

describe("D20 — métricas Prometheus (RED)", () => {
  it("renderiza counters, histograma e contador de erros no formato de exposição", () => {
    const metrics = new HttpMetrics("svc");
    metrics.record("GET", 200, 12);
    metrics.record("GET", 200, 40);
    metrics.record("POST", 500, 5);
    const text = metrics.render();
    expect(text).toContain("# TYPE svc_http_requests_total counter");
    expect(text).toContain('svc_http_requests_total{method="GET",status="200"} 2');
    expect(text).toContain('svc_http_errors_total{method="POST"} 1');
    expect(text).toContain("svc_http_request_duration_ms_bucket");
    expect(text).toContain('svc_http_request_duration_ms_count{method="GET"} 2');
  });

  it("expõe /metrics no log-aggregator e conta a própria requisição", async () => {
    const dir = await mkdtemp(join(tmpdir(), "sk-metrics-srv-"));
    const base = await listen(await buildLogServer({
      adminToken: "t", dataFile: join(dir, "l.ndjson"), alertsFile: join(dir, "r.json"),
      savedQueriesFile: join(dir, "s.json"), logger: silentLogger
    }));
    await fetch(`${base}/health`);
    const res = await fetch(`${base}/metrics`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/plain");
    expect(await res.text()).toContain("log_aggregator_http_requests_total");
  });

  it("faq-bot mantém /metrics de negócio e expõe Prometheus em /metrics/prometheus", async () => {
    const dir = await mkdtemp(join(tmpdir(), "sk-faq-metrics-"));
    const base = await listen(await buildFaqServer({
      adminToken: "faq", faqFile: join(dir, "f.json"), unansweredFile: join(dir, "u.json"),
      metricsFile: join(dir, "m.json"), logger: silentLogger
    }));
    const business = await fetch(`${base}/metrics`, { headers: { authorization: "Bearer faq" } });
    expect(business.status).toBe(200);
    expect(await business.json()).toHaveProperty("resolutionRate");
    const prom = await fetch(`${base}/metrics/prometheus`);
    expect(prom.status).toBe(200);
    expect(await prom.text()).toContain("faq_bot_http_requests_total");
  });
});

describe("D16 — rate limiter com store plugável", () => {
  it("usa o store injetado", () => {
    const writes: string[] = [];
    const backing = new InMemoryRateLimitStore();
    const store: RateLimitStore = {
      read: (k, w) => backing.read(k, w),
      write: (k, ts) => { writes.push(k); backing.write(k, ts); },
      sweep: (w) => backing.sweep(w)
    };
    const limiter = new RateLimiter({ limit: 1, windowMs: 1000, now: () => 0, store });
    expect(limiter.checkKey("ip").allowed).toBe(true);
    expect(limiter.checkKey("ip").allowed).toBe(false);
    expect(writes).toContain("ip");
  });
});

describe("D13 — guarda de ReDoS na query DSL", () => {
  const entries: LogEntry[] = [
    { id: "1", timestamp: "2026-01-01T00:00:00Z", level: "error", service: "api", message: "falha" }
  ];

  it("rejeita query longa demais", () => {
    expect(() => parseQuery("a".repeat(2000))).toThrow(/1024/);
  });

  it("rejeita valor com curingas em excesso", () => {
    expect(() => runQuery(`service:${"*".repeat(20)}`, entries)).toThrow(/curingas/);
  });

  it("continua aceitando curingas moderados", () => {
    expect(runQuery("service:a*", entries)).toHaveLength(1);
  });
});
