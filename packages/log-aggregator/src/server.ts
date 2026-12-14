import { createServer, type Server } from "node:http";
import { pathToFileURL } from "node:url";
import { randomUUID } from "node:crypto";
import { isAuthorized, json, problem, readJson } from "../../core/src/http.js";
import { applyRateLimit, RateLimiter } from "../../core/src/rateLimit.js";
import { parsePageParams, paginate, stripApiVersion } from "../../core/src/api.js";
import { isPublicBind, serve } from "../../core/src/lifecycle.js";
import { createLogger, type Logger } from "../../core/src/logger.js";
import { HttpMetrics, METRICS_CONTENT_TYPE } from "../../core/src/metrics.js";
import { LogStore, type LogEntry } from "./store.js";
import { parseLogLine, detectFormat } from "./logParsers.js";
import { AlertEngine, createNotifier, type AlertRule } from "./alerting.js";
import { policyFromEnv } from "./alertTargets.js";
import { rotateIfNeeded } from "./rotation.js";
import { runQuery } from "./queryDsl.js";
import { SavedQueryStore } from "./savedQueries.js";

export interface LogServerConfig {
  dataFile?: string;
  alertsFile?: string;
  savedQueriesFile?: string;
  adminToken?: string;
  ingestToken?: string;
  maxScan?: number;
  maxParseLines?: number;
  rateLimit?: { limit: number; windowMs: number };
  logger?: Logger;
}

const MAX_LIMIT = 1_000;

export async function buildLogServer(config: LogServerConfig = {}): Promise<Server> {
  const dataFile = config.dataFile ?? process.env.DATA_FILE ?? ".swissknife/logs.ndjson";
  const maxScan = config.maxScan ?? Number(process.env.MAX_SCAN ?? 20_000);
  const maxParseLines = config.maxParseLines ?? Number(process.env.MAX_PARSE_LINES ?? 5_000);
  const logger = config.logger ?? createLogger("log-aggregator");
  const metrics = new HttpMetrics("log_aggregator");

  const store = new LogStore(dataFile);
  const targetPolicy = policyFromEnv();
  const alertEngine = new AlertEngine(config.alertsFile ?? process.env.ALERTS_FILE ?? ".swissknife/alert-rules.json", {
    targetPolicy,
    notifier: createNotifier(targetPolicy)
  });
  const savedQueries = new SavedQueryStore(config.savedQueriesFile ?? process.env.SAVED_QUERIES_FILE ?? ".swissknife/saved-queries.json");
  await alertEngine.load();

  const adminToken = config.adminToken ?? process.env.LOGS_ADMIN_TOKEN;
  const ingestToken = config.ingestToken ?? process.env.LOGS_INGEST_TOKEN;
  const publicBind = isPublicBind(process.env.HOST ?? "127.0.0.1");
  if (!adminToken) logger.warn("LOGS_ADMIN_TOKEN não definido: rotas de configuração responderão 401");

  const limiter = new RateLimiter({
    limit: config.rateLimit?.limit ?? Number(process.env.RATE_LIMIT ?? 600),
    windowMs: config.rateLimit?.windowMs ?? Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000)
  });

  function boundedLimit(raw: string | null, fallback = 100): number {
    const parsed = Number(raw ?? fallback);
    if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
    return Math.min(MAX_LIMIT, Math.floor(parsed));
  }

  return createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "http://logs");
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
      if (request.method === "POST" && pathname === "/logs") {
        if (ingestToken && !isAuthorized(request, ingestToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        const entry = await store.ingest(await readJson<Omit<LogEntry, "id" | "timestamp">>(request));
        await alertEngine.evaluate(entry);
        await rotateIfNeeded(dataFile);
        return json(response, 201, entry);
      }

      if (request.method === "GET" && pathname === "/logs") {
        if (publicBind && !isAuthorized(request, adminToken)) return problem(response, 401, "Unauthorized", undefined, traceId);
        return json(response, 200, await store.query({
          service: url.searchParams.get("service") ?? undefined, level: url.searchParams.get("level") ?? undefined,
          search: url.searchParams.get("search") ?? undefined, traceId: url.searchParams.get("traceId") ?? undefined,
          limit: boundedLimit(url.searchParams.get("limit"))
        }));
      }

      if (request.method === "POST" && pathname === "/logs/parse") {
        if (ingestToken && !isAuthorized(request, ingestToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        const body = await readJson<{ text?: string; lines?: string[] }>(request);
        const rawLines = body.lines ?? (body.text ? body.text.split("\n") : []);
        if (rawLines.length > maxParseLines) {
          return problem(response, 413, "Muitas linhas", `máximo de ${maxParseLines} por requisição`, traceId);
        }
        const format = detectFormat(rawLines);
        const entries: LogEntry[] = [];
        for (const line of rawLines) {
          if (!line.trim()) continue;
          const parsed = parseLogLine(line);
          const entry = await store.ingest({
            level: (["debug", "info", "warn", "error"].includes(parsed.level ?? "") ? parsed.level : "info") as LogEntry["level"],
            service: parsed.service ?? "unknown",
            message: parsed.message,
            timestamp: parsed.timestamp,
            metadata: { format: parsed.format, ...parsed.fields }
          } as Omit<LogEntry, "id" | "timestamp"> & { timestamp?: string });
          await alertEngine.evaluate(entry);
          entries.push(entry);
        }
        await rotateIfNeeded(dataFile);
        return json(response, 201, { detectedFormat: format, count: entries.length, entries });
      }

      if (request.method === "GET" && pathname === "/logs/search") {
        if (publicBind && !isAuthorized(request, adminToken)) return problem(response, 401, "Unauthorized", undefined, traceId);
        const q = url.searchParams.get("q") ?? "";
        const scanned = await store.query({ limit: maxScan });
        const matched = runQuery(q, scanned);
        const page = paginate(matched, parsePageParams(url.searchParams, { maxLimit: MAX_LIMIT }));
        return json(response, 200, { scanned: scanned.length, ...page });
      }

      if (request.method === "POST" && pathname === "/alerts") {
        if (!isAuthorized(request, adminToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        return json(response, 201, await alertEngine.addRule(await readJson<Omit<AlertRule, "id">>(request)));
      }
      if (request.method === "GET" && pathname === "/alerts") {
        if (!isAuthorized(request, adminToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        return json(response, 200, alertEngine.listRules());
      }
      if (request.method === "DELETE" && pathname.startsWith("/alerts/")) {
        if (!isAuthorized(request, adminToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        const removed = await alertEngine.removeRule(pathname.slice("/alerts/".length));
        return json(response, removed ? 200 : 404, { removed });
      }

      if (request.method === "POST" && pathname === "/rotate") {
        if (!isAuthorized(request, adminToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        const maxSizeBytes = url.searchParams.get("maxSizeBytes");
        const maxAgeMs = url.searchParams.get("maxAgeMs");
        return json(response, 200, await rotateIfNeeded(dataFile, {
          maxSizeBytes: maxSizeBytes ? Number(maxSizeBytes) : undefined,
          maxAgeMs: maxAgeMs ? Number(maxAgeMs) : undefined,
          maxArchives: 0
        }));
      }

      if (request.method === "POST" && pathname === "/saved-queries") {
        if (!isAuthorized(request, adminToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        return json(response, 201, await savedQueries.save(await readJson<{ name: string; query: string }>(request)));
      }
      if (request.method === "GET" && pathname === "/saved-queries") {
        if (publicBind && !isAuthorized(request, adminToken)) return problem(response, 401, "Unauthorized", undefined, traceId);
        return json(response, 200, await savedQueries.list());
      }
      if (request.method === "GET" && pathname.startsWith("/saved-queries/") && pathname.endsWith("/run")) {
        if (publicBind && !isAuthorized(request, adminToken)) return problem(response, 401, "Unauthorized", undefined, traceId);
        const name = decodeURIComponent(pathname.slice("/saved-queries/".length, -"/run".length));
        const saved = await savedQueries.get(name);
        if (!saved) return problem(response, 404, "Query salva não encontrada", undefined, traceId);
        const scanned = await store.query({ limit: maxScan });
        const matched = runQuery(saved.query, scanned);
        const page = paginate(matched, parsePageParams(url.searchParams, { maxLimit: MAX_LIMIT }));
        return json(response, 200, { scanned: scanned.length, ...page });
      }
      if (request.method === "DELETE" && pathname.startsWith("/saved-queries/")) {
        if (!isAuthorized(request, adminToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        const removed = await savedQueries.remove(pathname.slice("/saved-queries/".length));
        return json(response, removed ? 200 : 404, { removed });
      }

      return problem(response, 404, "Rota não encontrada", undefined, traceId);
    } catch (error) {
      log.error("falha ao processar requisição", { error: error instanceof Error ? error.message : String(error) });
      return problem(response, 400, "Requisição inválida", error instanceof Error ? error.message : String(error), traceId);
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const adminToken = process.env.LOGS_ADMIN_TOKEN;
  const ingestToken = process.env.LOGS_INGEST_TOKEN;
  serve(await buildLogServer(), {
    name: "Agregador de logs", port: Number(process.env.PORT ?? 4080),
    requiredSecrets: [{ name: "LOGS_ADMIN_TOKEN", value: adminToken }, { name: "LOGS_INGEST_TOKEN", value: ingestToken }]
  });
}
