import { isIP } from "node:net";

const DEFAULT_ALLOWLIST = ["hooks.slack.com", "slack.com"] as const;

const PRIVATE_IPV4 = [
  /^127\./, /^10\./, /^169\.254\./, /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./, /^0\./
];

export function callbackAllowlistFromEnv(): string[] {
  const configured = (process.env.FAQ_CALLBACK_ALLOWLIST ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return configured.length ? configured : [...DEFAULT_ALLOWLIST];
}

function isPrivateHost(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal")) return true;
  if (isIP(host) === 4) return PRIVATE_IPV4.some((range) => range.test(host));
  if (isIP(host) === 6) return host === "::1" || host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80");
  return false;
}

export function isAllowedCallbackUrl(value: string, allowlist: readonly string[]): boolean {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  const hostname = url.hostname.toLowerCase();
  if (isPrivateHost(hostname)) return false;
  return allowlist.some((allowed) => hostname === allowed || hostname.endsWith(`.${allowed}`));
}
