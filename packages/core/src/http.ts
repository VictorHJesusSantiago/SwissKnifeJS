import { timingSafeEqual } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

export async function readBody(request: IncomingMessage, limit = 1_048_576): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > limit) throw new Error("Corpo da requisição excede o limite");
    chunks.push(buffer);
  }
  return Buffer.concat(chunks);
}

export async function readJson<T>(request: IncomingMessage, limit?: number): Promise<T> {
  const body = await readBody(request, limit);
  try {
    return JSON.parse(body.toString("utf8")) as T;
  } catch {
    throw new Error("JSON inválido");
  }
}

function allowedOrigin(): string | undefined {
  const configured = process.env.CORS_ALLOW_ORIGIN?.trim();
  return configured ? configured : undefined;
}

const SECURITY_HEADERS: Record<string, string> = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "no-referrer"
};

export function json(response: ServerResponse, status: number, value: unknown): void {
  const body = JSON.stringify(value);
  const origin = allowedOrigin();
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    ...SECURITY_HEADERS,
    ...(origin ? { "access-control-allow-origin": origin, vary: "Origin" } : {})
  });
  response.end(body);
}

export function problem(
  response: ServerResponse,
  status: number,
  title: string,
  detail?: string,
  traceId?: string
): void {
  json(response, status, {
    type: "about:blank",
    title,
    status,
    ...(detail ? { detail } : {}),
    ...(traceId ? { traceId } : {})
  });
}

export function secretEquals(expected: string | undefined, received: string | undefined): boolean {
  if (!expected || !received) return false;
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function isAuthorized(request: IncomingMessage, token: string | undefined): boolean {
  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) return false;
  return secretEquals(token, header.slice("Bearer ".length));
}

const routeCache = new Map<string, { expression: RegExp; names: string[] }>();

function compileRoute(pattern: string): { expression: RegExp; names: string[] } {
  const cached = routeCache.get(pattern);
  if (cached) return cached;
  const names: string[] = [];
  const source = pattern
    .split("/")
    .map((part) => part.startsWith(":") ? (names.push(part.slice(1)), "([^/]+)") : escapeRegex(part))
    .join("/");
  const compiled = { expression: new RegExp(`^${source}/?$`), names };
  routeCache.set(pattern, compiled);
  return compiled;
}

export function routePath(pattern: string, pathname: string): Record<string, string> | undefined {
  const { expression, names } = compileRoute(pattern);
  const match = pathname.match(expression);
  if (!match) return undefined;
  return Object.fromEntries(names.map((name, index) => [name, decodeURIComponent(match[index + 1]!)]));
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
