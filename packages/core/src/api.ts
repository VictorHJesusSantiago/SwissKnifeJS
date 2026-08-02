import type { ServerResponse } from "node:http";
import { json } from "./http.js";

const SUPPORTED_VERSIONS = new Set(["v1"]);

export function stripApiVersion(pathname: string): string {
  const match = /^\/(v\d+)(\/.*|)$/.exec(pathname);
  if (!match) return pathname;
  if (!SUPPORTED_VERSIONS.has(match[1]!)) return pathname;
  return match[2] === "" ? "/" : match[2]!;
}

export interface PageParams {
  limit: number;
  offset: number;
}

export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
  nextOffset: number | null;
}

export function parsePageParams(
  params: URLSearchParams,
  defaults: { limit?: number; maxLimit?: number } = {}
): PageParams {
  const maxLimit = defaults.maxLimit ?? 1000;
  const fallback = defaults.limit ?? 100;
  const rawLimit = Number(params.get("limit") ?? fallback);
  const rawOffset = Number(params.get("offset") ?? 0);
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(maxLimit, Math.floor(rawLimit)) : fallback;
  const offset = Number.isFinite(rawOffset) && rawOffset > 0 ? Math.floor(rawOffset) : 0;
  return { limit, offset };
}

export function paginate<T>(items: readonly T[], page: PageParams): Page<T> {
  const slice = items.slice(page.offset, page.offset + page.limit);
  const end = page.offset + slice.length;
  return {
    items: slice,
    total: items.length,
    limit: page.limit,
    offset: page.offset,
    nextOffset: end < items.length ? end : null
  };
}

export function sendPage<T>(response: ServerResponse, items: readonly T[], page: PageParams): void {
  json(response, 200, paginate(items, page));
}
