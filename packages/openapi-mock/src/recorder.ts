import { appendFile, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { createServer, type Server, type ServerResponse } from "node:http";
import { join } from "node:path";
import { isAuthorized, problem, readBody } from "../../core/src/http.js";
import { isPublicBind } from "../../core/src/lifecycle.js";
import { createMockHandler } from "./server.js";
import type { OpenApi } from "../../openapi-docgen/src/spec.js";

export interface RecordedInteraction {
  timestamp: string;
  method: string;
  path: string;
  requestHeaders: Record<string, string>;
  requestBody: unknown;
  responseStatus: number;
  responseHeaders: Record<string, string>;
  responseBody: unknown;
  operationId?: string;
}

const SENSITIVE_HEADERS = new Set([
  "authorization", "proxy-authorization", "cookie", "set-cookie",
  "x-api-key", "api-key", "x-auth-token", "x-amz-security-token", "x-csrf-token"
]);

export const REDACTED = "[REDACTED]";

export function redactHeaders(headers: Record<string, string>): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    result[key] = SENSITIVE_HEADERS.has(key.toLowerCase()) ? REDACTED : value;
  }
  return result;
}

function headersToRecord(headers: Record<string, string | string[] | undefined>): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    if (value === undefined) continue;
    result[key] = SENSITIVE_HEADERS.has(key.toLowerCase())
      ? REDACTED
      : Array.isArray(value) ? value.join(", ") : value;
  }
  return result;
}

function parseJsonBody(buffer: Buffer): unknown {
  if (buffer.length === 0) return undefined;
  try {
    return JSON.parse(buffer.toString("utf8"));
  } catch {
    return buffer.toString("utf8");
  }
}

export function createRecordingMockServer(spec: OpenApi, outputPath: string): Server {
  const handler = createMockHandler(spec);
  return createServer((request, response) => {
    void (async () => {
      const requestBodyBuffer = await readBody(request).catch(() => Buffer.alloc(0));
      const chunks: Buffer[] = [];
      const originalEnd = response.end.bind(response) as ServerResponse["end"];
      response.end = ((...args: Parameters<ServerResponse["end"]>) => {
        const [chunk] = args;
        if (chunk && typeof chunk !== "function") {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string));
        }
        const record: RecordedInteraction = {
          timestamp: new Date().toISOString(),
          method: (request.method ?? "GET").toUpperCase(),
          path: request.url ?? "/",
          requestHeaders: headersToRecord(request.headers as Record<string, string | string[] | undefined>),
          requestBody: parseJsonBody(requestBodyBuffer),
          responseStatus: response.statusCode,
          responseHeaders: headersToRecord(response.getHeaders() as Record<string, string | string[] | undefined>),
          responseBody: parseJsonBody(Buffer.concat(chunks)),
          operationId: response.getHeader("x-mock-operation")?.toString()
        };
        void appendFile(outputPath, `${JSON.stringify(record)}\n`, "utf8");
        return originalEnd(...args);
      }) as ServerResponse["end"];
      handler(request, response);
    })();
  });
}

export interface ProxyRecorderOptions {
  target: string;
  outDir: string;
  token?: string;
}

export interface ProxyRecording {
  method: string;
  path: string;
  requestHeaders: Record<string, string>;
  requestBody?: string;
  status: number;
  responseHeaders: Record<string, string>;
  responseBody: string;
  recordedAt: string;
}

function fetchHeadersToObject(headers: Headers): Record<string, string> {
  const result: Record<string, string> = {};
  headers.forEach((value, key) => { result[key] = value; });
  return result;
}

function sanitizeFileName(method: string, path: string): string {
  const slug = `${method}-${path}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return `${slug || "root"}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.json`;
}

export function createProxyRecorderServer(options: ProxyRecorderOptions): Server {
  const targetUrl = options.target.replace(/\/$/, "");
  const publicBind = isPublicBind(process.env.HOST ?? "127.0.0.1");
  return createServer((request, response) => {
    if (publicBind && !isAuthorized(request, options.token)) {
      return problem(response, 401, "Unauthorized");
    }
    void handleProxyRecordedRequest(request, response, targetUrl, options.outDir).catch((error: unknown) => {
      console.error("[openapi-mock] falha ao encaminhar requisição:", error);
      if (response.headersSent) return response.destroy();
      response.writeHead(502, { "content-type": "application/json; charset=utf-8" });
      response.end(JSON.stringify({ error: "Falha ao contatar o backend alvo" }));
    });
  });
}

async function handleProxyRecordedRequest(
  request: import("node:http").IncomingMessage,
  response: ServerResponse,
  targetUrl: string,
  outDir: string
): Promise<void> {
  const method = request.method ?? "GET";
  const path = request.url ?? "/";
  const requestHeaders: Record<string, string> = {};
  for (const [key, value] of Object.entries(request.headers)) {
    if (typeof value === "string" && !["host", "connection", "content-length"].includes(key)) requestHeaders[key] = value;
  }
  const bodyBuffer = method === "GET" || method === "HEAD" ? Buffer.alloc(0) : await readBody(request);

  const upstream = await fetch(`${targetUrl}${path}`, {
    method,
    headers: requestHeaders,
    body: bodyBuffer.length ? new Uint8Array(bodyBuffer) : undefined,
    redirect: "error"
  });
  const responseBodyBuffer = Buffer.from(await upstream.arrayBuffer());
  const responseHeaders = fetchHeadersToObject(upstream.headers);

  const recording: ProxyRecording = {
    method,
    path,
    requestHeaders: redactHeaders(requestHeaders),
    requestBody: bodyBuffer.length ? bodyBuffer.toString("utf8") : undefined,
    status: upstream.status,
    responseHeaders: redactHeaders(responseHeaders),
    responseBody: responseBodyBuffer.toString("utf8"),
    recordedAt: new Date().toISOString()
  };
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, sanitizeFileName(method, path)), JSON.stringify(recording, null, 2), "utf8");

  response.writeHead(upstream.status, downstreamHeaders(responseHeaders, responseBodyBuffer.length));
  response.end(responseBodyBuffer);
}

const HOP_BY_HOP = new Set([
  "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
  "te", "trailer", "transfer-encoding", "upgrade", "content-encoding", "content-length"
]);

function downstreamHeaders(headers: Record<string, string>, contentLength: number): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    if (!HOP_BY_HOP.has(key.toLowerCase())) result[key] = value;
  }
  result["content-length"] = String(contentLength);
  return result;
}

export async function loadProxyRecordings(dir: string): Promise<ProxyRecording[]> {
  const entries = await readdir(dir).catch(() => [] as string[]);
  const files = entries.filter((entry) => entry.endsWith(".json"));
  return Promise.all(files.map(async (file) => JSON.parse(await readFile(join(dir, file), "utf8")) as ProxyRecording));
}

export interface MockScenario {
  method: string;
  path: string;
  status: number;
  body: unknown;
}

function parseJsonSafe(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export function scenariosFromRecordings(recordings: ProxyRecording[]): MockScenario[] {
  return recordings.map((recording) => ({
    method: recording.method.toUpperCase(),
    path: recording.path,
    status: recording.status,
    body: parseJsonSafe(recording.responseBody)
  }));
}

export async function generateScenarioFile(recordingsDir: string, outFile: string): Promise<MockScenario[]> {
  const recordings = await loadProxyRecordings(recordingsDir);
  const scenarios = scenariosFromRecordings(recordings);
  await writeFile(outFile, JSON.stringify(scenarios, null, 2), "utf8");
  return scenarios;
}

export async function loadScenarioFile(path: string): Promise<MockScenario[]> {
  return JSON.parse(await readFile(path, "utf8")) as MockScenario[];
}
