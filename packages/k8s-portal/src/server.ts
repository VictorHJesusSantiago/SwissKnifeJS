import { createServer, type IncomingMessage, type Server } from "node:http";
import { pathToFileURL } from "node:url";
import { randomUUID } from "node:crypto";
import { isAuthorized, json, problem, readJson, routePath } from "../../core/src/http.js";
import { applyRateLimit, RateLimiter } from "../../core/src/rateLimit.js";
import { parsePageParams, sendPage, stripApiVersion } from "../../core/src/api.js";
import { isPublicBind, serve } from "../../core/src/lifecycle.js";
import { createLogger, type Logger } from "../../core/src/logger.js";
import { HttpMetrics, METRICS_CONTENT_TYPE } from "../../core/src/metrics.js";
import { applyManifest, manifest, NamespaceStore, type NamespaceRequest } from "./namespaces.js";
import { TemplateStore, manifestFromTemplate, type NamespaceTemplateInput, type TemplateParams } from "./templates.js";
import { AuditLog } from "./audit.js";
import { validateManifest, type K8sManifest } from "./policyValidator.js";
import { UsageStore, buildReport, toCsv } from "./resourceReport.js";

export interface PortalConfig {
  dataFile?: string;
  templatesFile?: string;
  auditFile?: string;
  usageFile?: string;
  adminToken?: string;
  writeToken?: string;
  rateLimit?: { limit: number; windowMs: number };
  logger?: Logger;
}

function actorOf(request: IncomingMessage): string {
  const actor = request.headers["x-actor"];
  return (typeof actor === "string" ? actor : undefined)?.slice(0, 128) ?? "anônimo";
}

export function buildPortalServer(config: PortalConfig = {}): Server {
  const store = new NamespaceStore(config.dataFile ?? process.env.DATA_FILE ?? ".swissknife/namespaces.json");
  const templateStore = new TemplateStore(config.templatesFile ?? process.env.TEMPLATES_FILE ?? ".swissknife/templates.json");
  const auditLog = new AuditLog(config.auditFile ?? process.env.AUDIT_FILE ?? ".swissknife/audit.log");
  const usageStore = new UsageStore(config.usageFile ?? process.env.USAGE_FILE ?? ".swissknife/usage.json");
  const logger = config.logger ?? createLogger("k8s-portal");
  const metrics = new HttpMetrics("k8s_portal");

  const adminToken = config.adminToken ?? process.env.ADMIN_TOKEN;
  const writeToken = config.writeToken ?? process.env.PORTAL_TOKEN ?? adminToken;
  const publicBind = isPublicBind(process.env.HOST ?? "127.0.0.1");
  if (!adminToken) logger.warn("ADMIN_TOKEN não definido: rotas de escrita responderão 401");

  const limiter = new RateLimiter({
    limit: config.rateLimit?.limit ?? Number(process.env.RATE_LIMIT ?? 120),
    windowMs: config.rateLimit?.windowMs ?? Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000)
  });

  return createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "http://portal");
    const pathname = stripApiVersion(url.pathname);
    const traceId = (request.headers["x-trace-id"] as string | undefined) ?? randomUUID();
    response.setHeader("x-trace-id", traceId);
    const log = logger.child({ traceId, method: request.method, path: url.pathname });
    const startedAt = Date.now();
    response.on("finish", () => {
      const durationMs = Date.now() - startedAt;
      metrics.record(request.method ?? "GET", response.statusCode, durationMs);
      log.info("request", { status: response.statusCode, durationMs });
    });

    if (request.method === "GET" && pathname === "/health") return json(response, 200, { status: "ok" });
    if (request.method === "GET" && pathname === "/metrics") {
      const body = metrics.render();
      response.writeHead(200, { "content-type": METRICS_CONTENT_TYPE, "content-length": Buffer.byteLength(body) });
      return response.end(body);
    }
    if (!applyRateLimit(limiter, request, response, traceId)) return;

    try {
      if (request.method === "GET" && pathname === "/namespaces") {
        if (publicBind && !isAuthorized(request, adminToken)) return problem(response, 401, "Unauthorized", undefined, traceId);
        return sendPage(response, await store.list(), parsePageParams(url.searchParams));
      }
      if (request.method === "POST" && pathname === "/namespaces") {
        if (!isAuthorized(request, writeToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        const input = await readJson<Omit<NamespaceRequest, "id" | "status" | "createdAt">>(request);
        const item = await store.create(input);
        await auditLog.record({ actor: actorOf(request), action: "namespace.create", target: item.name, details: input });
        return json(response, 201, item);
      }

      const nsParams = routePath("/namespaces/:id/:action", pathname);
      if (request.method === "POST" && nsParams) {
        if (!isAuthorized(request, adminToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        if (!["approve", "reject"].includes(nsParams.action!)) return problem(response, 400, "Ação inválida", undefined, traceId);
        const body = await readJson<{ reason?: string; apply?: boolean }>(request);
        let item = await store.update(nsParams.id!, nsParams.action === "approve" ? "approved" : "rejected", body.reason);
        await auditLog.record({ actor: actorOf(request), action: `namespace.${nsParams.action}`, target: item.name, details: body });
        if (nsParams.action === "approve" && body.apply) {
          await applyManifest(manifest(item));
          item = await store.update(nsParams.id!, "applied");
          await auditLog.record({ actor: actorOf(request), action: "namespace.applied", target: item.name });
        }
        return json(response, 200, { ...item, manifest: nsParams.action === "approve" ? manifest(item) : undefined });
      }

      if (request.method === "GET" && pathname === "/templates") {
        if (publicBind && !isAuthorized(request, adminToken)) return problem(response, 401, "Unauthorized", undefined, traceId);
        return sendPage(response, await templateStore.list(), parsePageParams(url.searchParams));
      }
      if (request.method === "POST" && pathname === "/templates") {
        if (!isAuthorized(request, adminToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        const input = await readJson<NamespaceTemplateInput>(request);
        const item = await templateStore.create(input);
        await auditLog.record({ actor: actorOf(request), action: "template.create", target: item.name, details: input });
        return json(response, 201, item);
      }
      const templateApplyParams = routePath("/templates/:id/namespaces", pathname);
      if (request.method === "POST" && templateApplyParams) {
        if (!isAuthorized(request, writeToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        const template = await templateStore.get(templateApplyParams.id!);
        if (!template) return problem(response, 404, "Template não encontrado", undefined, traceId);
        const params = await readJson<TemplateParams>(request);
        const generatedManifest = manifestFromTemplate(template, params);
        const item = await store.create({
          name: params.name, owner: params.owner, team: params.team,
          cpu: params.cpu ?? template.defaultCpu, memory: params.memory ?? template.defaultMemory
        });
        await auditLog.record({ actor: actorOf(request), action: "template.apply", target: item.name, details: { templateId: template.id, params } });
        return json(response, 201, { ...item, manifest: generatedManifest });
      }

      if (request.method === "GET" && pathname === "/audit") {
        if (!isAuthorized(request, adminToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        const query = {
          actor: url.searchParams.get("actor") ?? undefined,
          action: url.searchParams.get("action") ?? undefined,
          target: url.searchParams.get("target") ?? undefined,
          since: url.searchParams.get("since") ?? undefined
        };
        return sendPage(response, await auditLog.query(query), parsePageParams(url.searchParams));
      }

      if (request.method === "POST" && pathname === "/policies/validate") {
        const body = await readJson<{ manifest: K8sManifest; requiredLabels?: string[] }>(request);
        const violations = validateManifest(body.manifest, body.requiredLabels);
        return json(response, 200, { valid: violations.length === 0, violations });
      }

      if (request.method === "POST" && pathname === "/usage") {
        if (!isAuthorized(request, writeToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        const body = await readJson<{ namespace: string; cpuUsed: number; memoryUsedGi: number }>(request);
        return json(response, 201, await usageStore.record(body));
      }
      if (request.method === "GET" && pathname === "/reports/usage") {
        if (publicBind && !isAuthorized(request, adminToken)) return problem(response, 401, "Unauthorized", undefined, traceId);
        const [namespaces, usage] = await Promise.all([store.list(), usageStore.list()]);
        const report = buildReport(namespaces, usage);
        if ((url.searchParams.get("format") ?? "json") === "csv") {
          const body = toCsv(report);
          response.writeHead(200, {
            "content-type": "text/csv; charset=utf-8",
            "content-length": Buffer.byteLength(body),
            "content-disposition": 'attachment; filename="usage.csv"',
            "x-content-type-options": "nosniff"
          });
          return response.end(body);
        }
        return json(response, 200, report);
      }

      return problem(response, 404, "Rota não encontrada", undefined, traceId);
    } catch (error) {
      log.error("falha ao processar requisição", { error: error instanceof Error ? error.message : String(error) });
      return problem(response, 400, "Requisição inválida", error instanceof Error ? error.message : String(error), traceId);
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const adminToken = process.env.ADMIN_TOKEN;
  const writeToken = process.env.PORTAL_TOKEN ?? adminToken;
  serve(buildPortalServer(), {
    name: "Portal Kubernetes", port: Number(process.env.PORT ?? 4050),
    requiredSecrets: [{ name: "ADMIN_TOKEN", value: adminToken }, { name: "PORTAL_TOKEN", value: writeToken }]
  });
}
