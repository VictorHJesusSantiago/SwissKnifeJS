import { mkdtemp, readFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import { manifest, NamespaceStore } from "../packages/k8s-portal/src/namespaces.js";
import { manifestFromTemplate, type NamespaceTemplate } from "../packages/k8s-portal/src/templates.js";
import { assertAllowedTarget, assertSafePattern, policyFromEnv } from "../packages/log-aggregator/src/alertTargets.js";
import { isAllowedCallbackUrl } from "../packages/faq-bot/src/callbackPolicy.js";
import { stripSensitiveHeaders } from "../packages/contract-tester/src/mockIntegration.js";
import { redactHeaders, REDACTED } from "../packages/openapi-mock/src/recorder.js";
import { safeIdentifier, generateTypeScriptSdk } from "../packages/openapi-docgen/src/sdkGenerator.js";
import { SyncManager } from "../packages/snippet-manager/src/sync.js";
import { computeJitterStats } from "../packages/network-test/src/jitterTest.js";
import { updateJsonFile, withFileLock } from "../packages/core/src/io.js";
import { secretEquals } from "../packages/core/src/http.js";
import { csvCell, toCsvDocument } from "../packages/core/src/csv.js";
import { toCsv as uptimeToCsv } from "../packages/uptime-ssl/src/export.js";
import { recordOutcome, buildReport } from "../packages/faq-bot/src/metrics.js";
import type { OpenApi } from "../packages/openapi-docgen/src/spec.js";

const template: NamespaceTemplate = {
  id: "t1", name: "standard", defaultCpu: "1", defaultMemory: "2Gi",
  defaultLimitsCpu: "2", defaultLimitsMemory: "4Gi",
  requiredLabels: [], networkPolicies: [], createdAt: new Date().toISOString()
};

describe("k8s-portal: injeção de manifesto YAML", () => {
  const base = { name: "payments", owner: "ana", team: "pay", cpu: "1", memory: "2Gi" };

  it("rejeita quebra de linha em owner que anexaria outro recurso ao documento", async () => {
    const dir = await mkdtemp(join(tmpdir(), "sk-yaml-"));
    const store = new NamespaceStore(join(dir, "ns.json"));
    const payload = "ana\n---\napiVersion: rbac.authorization.k8s.io/v1\nkind: ClusterRoleBinding";
    await expect(store.create({ ...base, owner: payload })).rejects.toThrow(/owner/);
  });

  it("rejeita quantidade de recurso não numérica", async () => {
    const dir = await mkdtemp(join(tmpdir(), "sk-yaml-cpu-"));
    const store = new NamespaceStore(join(dir, "ns.json"));
    await expect(store.create({ ...base, cpu: "1\n  privileged: true" })).rejects.toThrow(/cpu/);
  });

  it("revalida na geração, mesmo com store adulterado fora do fluxo normal", () => {
    expect(() => manifest({
      ...base, id: "x", status: "approved", createdAt: "", team: "pay\n  evil: true"
    })).toThrow(/team/);
  });

  it("rejeita chave e valor de label arbitrários vindos do template", () => {
    expect(() => manifestFromTemplate(template, {
      name: "payments", owner: "ana", team: "pay", labels: { "a\n  hostNetwork": "true" }
    })).toThrow();
    expect(() => manifestFromTemplate(template, {
      name: "payments", owner: "ana", team: "pay", labels: { valid: "x\n  hostPID: true" }
    })).toThrow();
  });

  it("continua gerando manifesto válido para entrada legítima", () => {
    const rendered = manifestFromTemplate(template, { name: "payments", owner: "ana", team: "pay" });
    expect(rendered).toContain("name: payments");
    expect(rendered).toContain("requests.cpu: 1");
  });
});

describe("log-aggregator: alvos e padrões de alerta", () => {
  const policy = { fileBaseDir: "/srv/alerts", webhookAllowlist: ["hooks.example.com"], allowPrivateWebhooks: false };

  it("rejeita regex com quantificador aninhado (ReDoS)", () => {
    expect(() => assertSafePattern("(a+)+$", "regex")).toThrow(/ReDoS/);
    expect(() => assertSafePattern("x".repeat(600), "substring")).toThrow(/512/);
    expect(() => assertSafePattern("^ERROR", "regex")).not.toThrow();
  });

  it("rejeita escrita de alerta fora do diretório base", () => {
    expect(() => assertAllowedTarget({ type: "file", path: "../../etc/cron.d/x" }, policy)).toThrow(/deve estar sob/);
    expect(() => assertAllowedTarget({ type: "file", path: "app/alerts.ndjson" }, policy)).not.toThrow();
  });

  it("rejeita webhook para endereço de metadados da nuvem e hosts fora da allowlist", () => {
    expect(() => assertAllowedTarget({ type: "webhook", url: "http://169.254.169.254/latest/meta-data/" }, policy))
      .toThrow(/privado|permitido/);
    expect(() => assertAllowedTarget({ type: "webhook", url: "https://evil.example/" }, policy)).toThrow(/não permitido/);
    expect(() => assertAllowedTarget({ type: "webhook", url: "https://hooks.example.com/x" }, policy)).not.toThrow();
  });

  it("sem allowlist configurada, nenhum webhook é aceito (falha fechado)", () => {
    const empty = { ...policyFromEnv(), webhookAllowlist: [] };
    expect(() => assertAllowedTarget({ type: "webhook", url: "https://hooks.slack.com/x" }, empty)).toThrow();
  });
});

describe("faq-bot: SSRF via response_url", () => {
  const allowlist = ["hooks.slack.com"];

  it("recusa loopback, rede interna e esquemas não-HTTPS", () => {
    expect(isAllowedCallbackUrl("http://127.0.0.1:8080/x", allowlist)).toBe(false);
    expect(isAllowedCallbackUrl("https://169.254.169.254/", allowlist)).toBe(false);
    expect(isAllowedCallbackUrl("file:///etc/passwd", allowlist)).toBe(false);
    expect(isAllowedCallbackUrl("https://evil.example/", allowlist)).toBe(false);
  });

  it("aceita o host do Slack e seus subdomínios", () => {
    expect(isAllowedCallbackUrl("https://hooks.slack.com/commands/1", allowlist)).toBe(true);
    expect(isAllowedCallbackUrl("https://api.hooks.slack.com/x", allowlist)).toBe(true);
  });

  it("não aceita host que apenas termina com o texto permitido", () => {
    expect(isAllowedCallbackUrl("https://evilhooks.slack.com.attacker.test/", allowlist)).toBe(false);
  });
});

describe("gravações não persistem credenciais", () => {
  it("redige cabeçalhos sensíveis nas gravações do proxy", () => {
    const redacted = redactHeaders({ authorization: "Bearer segredo", cookie: "s=1", accept: "application/json" });
    expect(redacted.authorization).toBe(REDACTED);
    expect(redacted.cookie).toBe(REDACTED);
    expect(redacted.accept).toBe("application/json");
  });

  it("remove cabeçalhos sensíveis do contrato gerado", () => {
    const stripped = stripSensitiveHeaders({ Authorization: "Bearer x", "X-Api-Key": "k", accept: "application/json" });
    expect(stripped).toEqual({ accept: "application/json" });
  });
});

describe("openapi-docgen: geração de SDK", () => {
  it("neutraliza operationId que injetaria código no arquivo gerado", () => {
    expect(safeIdentifier("x(){}; process.exit(1); function y", "fallback")).toBe("x______process_exit_1___function_y");
    expect(safeIdentifier("", "fallback")).toBe("fallback");
    expect(safeIdentifier("123abc", "fallback")).toBe("_123abc");
    expect(safeIdentifier("class", "fallback")).toBe("class_");
  });

  it("não emite crase nem interpolação a partir do caminho da spec", () => {
    const spec: OpenApi = {
      openapi: "3.0.3",
      info: { title: "x", version: "1" },
      paths: {
        "/a`${process.exit(1)}b": {
          get: { operationId: "evil(){};process.exit(1);function z", responses: { "200": { description: "ok" } } }
        }
      }
    };
    const sdk = generateTypeScriptSdk(spec);
    expect(sdk).not.toContain("`${process.exit(1)}");
    expect(sdk).toContain("export async function evil");
    expect(sdk).not.toMatch(/function evil\(\)\{\}/);
  });
});

describe("snippet-manager: merge do arquivo de sincronização", () => {
  it("descarta registros malformados vindos do arquivo compartilhado", () => {
    const local = [{ id: "a", title: "A", language: "ts", code: "x", tags: [], updatedAt: "2026-01-01T00:00:00.000Z" }];
    const merged = SyncManager.merge(local, [
      { id: "", title: "sem id" } as never,
      { title: "sem id nenhum" } as never,
      { id: "b", updatedAt: "não é data" } as never
    ]);
    expect(merged.map((snippet) => snippet.id)).toEqual(["a"]);
  });

  it("normaliza campos ausentes de um registro remoto válido", () => {
    const merged = SyncManager.merge([], [{ id: "b", updatedAt: "2026-02-01T00:00:00.000Z" } as never]);
    expect(merged[0]).toMatchObject({ id: "b", title: "", language: "text", code: "", tags: [] });
  });
});

describe("network-test: datagramas malformados", () => {
  it("computeJitterStats trata perda total sem lançar", () => {
    expect(computeJitterStats([undefined, undefined])).toMatchObject({ packetsReceived: 0, lossPercent: 100 });
  });
});

describe("injeção de fórmula em CSV (CWE-1236)", () => {
  it("neutraliza células que começam com gatilho de fórmula", () => {
    expect(csvCell("=cmd|' /c calc'!A1")).toBe("'=cmd|' /c calc'!A1");
    expect(csvCell("+1")).toBe("'+1");
    expect(csvCell("-2")).toBe("'-2");
    expect(csvCell("@x")).toBe("'@x");
    expect(csvCell("\tTAB")).toBe("'\tTAB");
    expect(csvCell("normal")).toBe("normal");
    expect(csvCell(42)).toBe("42");
  });

  it("mantém quoting padrão do CSV para vírgulas e aspas", () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('a"b')).toBe('"a""b"');
  });

  it("neutraliza emissor de certificado malicioso no export do uptime-ssl", () => {
    const csv = uptimeToCsv([{
      name: "alvo", url: "https://evil.test", ok: true, latencyMs: 1,
      checkedAt: "2026-01-01T00:00:00Z",
      certificate: { validTo: "2026-06-01T00:00:00Z", daysRemaining: 30, issuer: "=HYPERLINK(0)" }
    } as never]);
    expect(csv).not.toMatch(/,=HYPERLINK/);
    expect(csv).toContain("'=HYPERLINK(0)");
  });

  it("toCsvDocument termina com newline e escapa o cabeçalho", () => {
    const doc = toCsvDocument(["a", "b"], [[1, 2]]);
    expect(doc).toBe("a,b\n1,2\n");
  });
});

describe("faq-bot: métricas resistentes a chave maliciosa e crescimento", () => {
  it("conta perguntas chamadas __proto__/constructor sem virar NaN", async () => {
    const dir = await mkdtemp(join(tmpdir(), "sk-metrics-"));
    const file = join(dir, "metrics.json");
    await recordOutcome(file, "__proto__", false);
    await recordOutcome(file, "__proto__", false);
    await recordOutcome(file, "constructor", true);
    const report = await buildReport(file);
    const proto = report.topQuestions.find((q) => q.question === "__proto__");
    expect(proto?.count).toBe(2);
    expect(report.escalated).toBe(2);
    expect(report.resolved).toBe(1);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});

describe("core: escrita concorrente e comparação de segredos", () => {
  it("não perde atualizações concorrentes no mesmo arquivo", async () => {
    const dir = await mkdtemp(join(tmpdir(), "sk-lock-"));
    const file = join(dir, "counter.json");
    await Promise.all(Array.from({ length: 25 }, () =>
      updateJsonFile<{ count: number }, void>(file, { count: 0 }, (state) => ({
        state: { count: state.count + 1 }, result: undefined
      }))
    ));
    expect(JSON.parse(await readFile(file, "utf8")).count).toBe(25);
  });

  it("serializa operações no mesmo caminho preservando a ordem", async () => {
    const order: number[] = [];
    await Promise.all([1, 2, 3].map((n) => withFileLock("/tmp/sk-order", async () => {
      order.push(n);
      await new Promise((resolve) => setTimeout(resolve, 5));
      order.push(-n);
    })));
    expect(order).toEqual([1, -1, 2, -2, 3, -3]);
  });

  it("secretEquals rejeita valores ausentes e de tamanhos diferentes", () => {
    expect(secretEquals("token", "token")).toBe(true);
    expect(secretEquals("token", "outro")).toBe(false);
    expect(secretEquals("token", "tok")).toBe(false);
    expect(secretEquals(undefined, "token")).toBe(false);
    expect(secretEquals("token", undefined)).toBe(false);
  });
});
