import type { IncomingMessage, ServerResponse } from "node:http";
import { problem } from "./http.js";

export interface RateLimitOptions {
  limit: number;
  windowMs: number;
  keyOf?: (request: IncomingMessage) => string;
  now?: () => number;
  store?: RateLimitStore;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

export interface RateLimitStore {
  read(key: string, windowStart: number): number[];
  write(key: string, timestamps: number[]): void;
  sweep(windowStart: number): void;
}

export class InMemoryRateLimitStore implements RateLimitStore {
  private readonly hits = new Map<string, number[]>();
  read(key: string, windowStart: number): number[] {
    return (this.hits.get(key) ?? []).filter((timestamp) => timestamp > windowStart);
  }
  write(key: string, timestamps: number[]): void {
    if (timestamps.length === 0) this.hits.delete(key);
    else this.hits.set(key, timestamps);
  }
  sweep(windowStart: number): void {
    for (const [key, timestamps] of this.hits) {
      const live = timestamps.filter((timestamp) => timestamp > windowStart);
      if (live.length === 0) this.hits.delete(key);
      else this.hits.set(key, live);
    }
  }
}

export function clientIp(request: IncomingMessage): string {
  // Forwarded headers are client-controlled unless a trusted proxy layer
  // removes/replaces them. Use the socket peer by default so callers cannot
  // evade the limiter by rotating X-Forwarded-For values.
  return request.socket.remoteAddress ?? "unknown";
}

export class RateLimiter {
  private readonly store: RateLimitStore;
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly keyOf: (request: IncomingMessage) => string;
  private readonly now: () => number;
  private lastSweep = 0;

  constructor(options: RateLimitOptions) {
    if (options.limit < 1) throw new Error("limit deve ser >= 1");
    if (options.windowMs <= 0) throw new Error("windowMs deve ser > 0");
    this.limit = options.limit;
    this.windowMs = options.windowMs;
    this.keyOf = options.keyOf ?? clientIp;
    this.now = options.now ?? Date.now;
    this.store = options.store ?? new InMemoryRateLimitStore();
  }

  check(request: IncomingMessage): RateLimitResult {
    return this.checkKey(this.keyOf(request));
  }

  checkKey(key: string): RateLimitResult {
    const now = this.now();
    const windowStart = now - this.windowMs;
    if (now - this.lastSweep >= this.windowMs) {
      this.lastSweep = now;
      this.store.sweep(windowStart);
    }

    const recent = this.store.read(key, windowStart);
    const allowed = recent.length < this.limit;
    if (allowed) {
      recent.push(now);
      this.store.write(key, recent);
    }

    const oldest = recent[0] ?? now;
    const resetAt = oldest + this.windowMs;
    return {
      allowed,
      limit: this.limit,
      remaining: Math.max(0, this.limit - recent.length),
      resetAt,
      retryAfterSeconds: allowed ? 0 : Math.max(1, Math.ceil((resetAt - now) / 1000))
    };
  }
}

export function applyRateLimit(
  limiter: RateLimiter,
  request: IncomingMessage,
  response: ServerResponse,
  traceId?: string
): boolean {
  const result = limiter.check(request);
  response.setHeader("x-ratelimit-limit", String(result.limit));
  response.setHeader("x-ratelimit-remaining", String(result.remaining));
  response.setHeader("x-ratelimit-reset", String(Math.ceil(result.resetAt / 1000)));
  if (result.allowed) return true;
  response.setHeader("retry-after", String(result.retryAfterSeconds));
  problem(response, 429, "Limite de requisições excedido", `tente novamente em ${result.retryAfterSeconds}s`, traceId);
  return false;
}
