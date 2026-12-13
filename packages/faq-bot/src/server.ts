import { createServer, type Server } from "node:http";
import { pathToFileURL } from "node:url";
import { randomUUID } from "node:crypto";
import { isAuthorized, json, problem, readBody } from "../../core/src/http.js";
import { applyRateLimit, RateLimiter } from "../../core/src/rateLimit.js";
import { parsePageParams, sendPage, stripApiVersion } from "../../core/src/api.js";
import { serve } from "../../core/src/lifecycle.js";
import { createLogger, type Logger } from "../../core/src/logger.js";
import { HttpMetrics, METRICS_CONTENT_TYPE } from "../../core/src/metrics.js";
import { readJsonFile, withFileLock, writeJsonAtomic } from "../../core/src/io.js";
import { answerQuestion, type Faq } from "./engine.js";
import { exportFaqMarkdown, importFaqMarkdown } from "./faqMarkdown.js";
import { listUnanswered, promoteUnanswered, recordUnanswered } from "./learning.js";
import { buildReport, recordOutcome } from "./metrics.js";
import { isAllowedCallbackUrl, callbackAllowlistFromEnv } from "./callbackPolicy.js";

export interface FaqServerConfig {
  faqFile?: string;
  unansweredFile?: string;
  metricsFile?: string;
  adminToken?: string;
  callbackAllowlist?: string[];
  rateLimit?: { limit: number; windowMs: number };
  logger?: Logger;
}

const MAX_QUESTION_LENGTH = 2_000;
const CALLBACK_TIMEOUT_MS = 5_000;

export async function buildFaqServer(config: FaqServerConfig = {}): Promise<Server> {
  const faqFile = config.faqFile ?? process.env.FAQ_FILE ?? "examples/faqs.json";
  const unansweredFile = config.unansweredFile ?? process.env.UNANSWERED_FILE ?? "examples/unanswered.json";
  const metricsFile = config.metricsFile ?? process.env.METRICS_FILE ?? "examples/metrics.json";
  const adminToken = config.adminToken ?? process.env.FAQ_ADMIN_TOKEN;
  const callbackAllowlist = config.callbackAllowlist ?? callbackAllowlistFromEnv();
  const logger = config.logger ?? createLogger("faq-bot");
  const metrics = new HttpMetrics("faq_bot");

  let faqs = await readJsonFile<Faq[]>(faqFile, []);
  if (!adminToken) logger.warn("FAQ_ADMIN_TOKEN não definido: rotas de administração responderão 401");

  const limiter = new RateLimiter({
    limit: config.rateLimit?.limit ?? Number(process.env.RATE_LIMIT ?? 120),
    windowMs: config.rateLimit?.windowMs ?? Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000)
  });

  return createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "http://faq-bot");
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
    if (request.method === "GET" && pathname === "/metrics/prometheus") {
      const body = metrics.render();
      response.writeHead(200, { "content-type": METRICS_CONTENT_TYPE, "content-length": Buffer.byteLength(body) });
      return response.end(body);
    }
    if (!applyRateLimit(limiter, request, response, traceId)) return;

    try {
      if (request.method === "GET" && pathname === "/unanswered") {
        if (!isAuthorized(request, adminToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        return sendPage(response, await listUnanswered(unansweredFile), parsePageParams(url.searchParams));
      }

      if (request.method === "POST" && pathname === "/unanswered/promote") {
        if (!isAuthorized(request, adminToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        const body = JSON.parse((await readBody(request)).toString()) as { id?: string; faq?: Faq };
        if (!body.id || !body.faq) return problem(response, 400, "Campos id e faq obrigatórios", undefined, traceId);
        faqs = await promoteUnanswered(unansweredFile, faqFile, body.id, body.faq);
        return json(response, 200, { faqs });
      }

      if (request.method === "GET" && pathname === "/export") {
        const markdown = exportFaqMarkdown(faqs);
        response.writeHead(200, { "content-type": "text/markdown; charset=utf-8", "x-content-type-options": "nosniff" });
        return response.end(markdown);
      }

      if (request.method === "POST" && pathname === "/import") {
        if (!isAuthorized(request, adminToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        const imported = importFaqMarkdown((await readBody(request)).toString("utf8"));
        if (!imported.length) return problem(response, 400, "Nenhuma pergunta encontrada no Markdown", undefined, traceId);
        faqs = imported;
        await withFileLock(faqFile, () => writeJsonAtomic(faqFile, faqs));
        return json(response, 200, { faqs });
      }

      if (request.method === "GET" && pathname === "/metrics") {
        if (!isAuthorized(request, adminToken)) return problem(response, 401, "Não autorizado", undefined, traceId);
        return json(response, 200, await buildReport(metricsFile));
      }

      if (request.method !== "POST" || pathname !== "/") return problem(response, 404, "Rota não encontrada", undefined, traceId);

      const raw = await readBody(request);
      const contentType = request.headers["content-type"] ?? "";
      let text = "";
      let slackResponseUrl: string | undefined;
      if (contentType.includes("application/x-www-form-urlencoded")) {
        const form = new URLSearchParams(raw.toString());
        text = form.get("text") ?? "";
        slackResponseUrl = form.get("response_url") ?? undefined;
      } else {
        const body = JSON.parse(raw.toString()) as { text?: string; value?: { text?: string } };
        text = body.text ?? body.value?.text ?? "";
      }
      if (!text.trim()) return problem(response, 400, "Campo text obrigatório", undefined, traceId);
      if (text.length > MAX_QUESTION_LENGTH) {
        return problem(response, 413, "Pergunta muito longa", `máximo de ${MAX_QUESTION_LENGTH} caracteres`, traceId);
      }
      const match = answerQuestion(text, faqs);
      const resolved = match.category !== "triagem";
      await recordOutcome(metricsFile, text, resolved);
      if (!resolved) await recordUnanswered(unansweredFile, text);
      const payload = { text: match.answer, category: match.category, confidence: Number(match.score.toFixed(2)) };
      if (slackResponseUrl) {
        if (!isAllowedCallbackUrl(slackResponseUrl, callbackAllowlist)) {
          log.warn("response_url recusada: host não autorizado");
        } else {
          void fetch(slackResponseUrl, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(CALLBACK_TIMEOUT_MS)
          }).catch((error: unknown) => log.error("falha ao responder no Slack", { error: String(error) }));
        }
      }
      return json(response, 200, payload);
    } catch (error) {
      log.error("falha ao processar requisição", { error: error instanceof Error ? error.message : String(error) });
      return problem(response, 400, "Requisição inválida", error instanceof Error ? error.message : String(error), traceId);
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  serve(await buildFaqServer(), {
    name: "FAQ bot", port: Number(process.env.PORT ?? 4070),
    requiredSecrets: [{ name: "FAQ_ADMIN_TOKEN", value: process.env.FAQ_ADMIN_TOKEN }]
  });
}
