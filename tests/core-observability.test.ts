import { mkdtemp, readFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import { Logger } from "../packages/core/src/logger.js";
import { RateLimiter } from "../packages/core/src/rateLimit.js";
import { paginate, parsePageParams, stripApiVersion } from "../packages/core/src/api.js";
import { withCrossProcessLock } from "../packages/core/src/io.js";

describe("Logger", () => {
  const sink = () => {
    const lines: string[] = [];
    return { lines, write: (line: string) => lines.push(line) };
  };

  it("emite JSON com timestamp, level, service e message", () => {
    const s = sink();
    new Logger("svc", "info", s.write).info("subiu", { port: 4080 });
    const record = JSON.parse(s.lines[0]!);
    expect(record).toMatchObject({ level: "info", service: "svc", message: "subiu", port: 4080 });
    expect(typeof record.timestamp).toBe("string");
  });

  it("respeita o threshold de nível", () => {
    const s = sink();
    new Logger("svc", "warn", s.write).info("silenciado");
    expect(s.lines).toHaveLength(0);
  });

  it("propaga campos vinculados do child e redige segredos", () => {
    const s = sink();
    new Logger("svc", "debug", s.write)
      .child({ traceId: "abc" })
      .error("falhou", { authorization: "Bearer segredo", nested: { password: "x" } });
    const record = JSON.parse(s.lines[0]!);
    expect(record.traceId).toBe("abc");
    expect(record.authorization).toBe("[REDACTED]");
    expect(record.nested.password).toBe("[REDACTED]");
  });
});

describe("RateLimiter", () => {
  it("bloqueia ao exceder o limite dentro da janela", () => {
    const clock = 1000;
    const limiter = new RateLimiter({ limit: 2, windowMs: 1000, now: () => clock });
    expect(limiter.checkKey("ip").allowed).toBe(true);
    expect(limiter.checkKey("ip").allowed).toBe(true);
    const blocked = limiter.checkKey("ip");
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("libera novamente após a janela expirar", () => {
    let clock = 0;
    const limiter = new RateLimiter({ limit: 1, windowMs: 1000, now: () => clock });
    expect(limiter.checkKey("ip").allowed).toBe(true);
    expect(limiter.checkKey("ip").allowed).toBe(false);
    clock = 1500;
    expect(limiter.checkKey("ip").allowed).toBe(true);
  });

  it("isola chaves distintas", () => {
    const limiter = new RateLimiter({ limit: 1, windowMs: 1000, now: () => 0 });
    expect(limiter.checkKey("a").allowed).toBe(true);
    expect(limiter.checkKey("b").allowed).toBe(true);
  });
});

describe("versionamento e paginação de API", () => {
  it("remove o prefixo /v1 e mantém caminhos sem versão", () => {
    expect(stripApiVersion("/v1/logs")).toBe("/logs");
    expect(stripApiVersion("/logs")).toBe("/logs");
    expect(stripApiVersion("/v1")).toBe("/");
  });

  it("não remove versões não suportadas (caem no 404)", () => {
    expect(stripApiVersion("/v2/logs")).toBe("/v2/logs");
  });

  it("pagina com limites e reporta o próximo offset", () => {
    const page = paginate([1, 2, 3, 4, 5], { limit: 2, offset: 2 });
    expect(page).toMatchObject({ items: [3, 4], total: 5, limit: 2, offset: 2, nextOffset: 4 });
    const last = paginate([1, 2, 3], { limit: 5, offset: 0 });
    expect(last.nextOffset).toBeNull();
  });

  it("parseia e limita parâmetros de página", () => {
    expect(parsePageParams(new URLSearchParams("limit=99999&offset=-4"), { maxLimit: 100 }))
      .toEqual({ limit: 100, offset: 0 });
    expect(parsePageParams(new URLSearchParams("limit=abc"))).toEqual({ limit: 100, offset: 0 });
  });
});

describe("withCrossProcessLock", () => {
  it("serializa seções críticas e recupera lock órfão", async () => {
    const dir = await mkdtemp(join(tmpdir(), "sk-xlock-"));
    const file = join(dir, "state.json");
    const order: number[] = [];
    await Promise.all([1, 2, 3].map((n) => withCrossProcessLock(file, async () => {
      order.push(n);
      await new Promise((resolve) => setTimeout(resolve, 5));
      order.push(-n);
    })));
    expect(order).toEqual([1, -1, 2, -2, 3, -3]);
  });

  it("libera o lockfile ao final", async () => {
    const dir = await mkdtemp(join(tmpdir(), "sk-xlock2-"));
    const file = join(dir, "state.json");
    await withCrossProcessLock(file, async () => { });
    await expect(readFile(`${file}.lock`, "utf8")).rejects.toMatchObject({ code: "ENOENT" });
  });
});
