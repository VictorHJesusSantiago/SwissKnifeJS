import { isIP } from "node:net";
import { isAbsolute, relative, resolve } from "node:path";
import type { AlertRule } from "./alerting.js";

export const MAX_PATTERN_LENGTH = 512;

const NESTED_QUANTIFIER = /(\([^)]*[+*}][^)]*\)|\[[^\]]*\])\s*[+*]|\)\s*\{\d+,\s*\}/;

const PRIVATE_IPV4 = [
  /^127\./, /^10\./, /^169\.254\./, /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./, /^0\./, /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./
];

function isPrivateHost(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal")) return true;
  if (isIP(host) === 4) return PRIVATE_IPV4.some((range) => range.test(host));
  if (isIP(host) === 6) return host === "::1" || host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80");
  return false;
}

export function assertSafePattern(pattern: string, matchType: AlertRule["matchType"]): void {
  if (pattern.length > MAX_PATTERN_LENGTH) {
    throw new Error(`pattern excede ${MAX_PATTERN_LENGTH} caracteres`);
  }
  if (matchType !== "regex") return;
  if (NESTED_QUANTIFIER.test(pattern)) {
    throw new Error("pattern com quantificador aninhado é rejeitado (risco de ReDoS)");
  }
  try {
    new RegExp(pattern);
  } catch {
    throw new Error("regex inválida em pattern");
  }
}

export interface AlertTargetPolicy {
  fileBaseDir: string;
  webhookAllowlist: readonly string[];
  allowPrivateWebhooks: boolean;
}

export function policyFromEnv(): AlertTargetPolicy {
  return {
    fileBaseDir: resolve(process.env.ALERTS_FILE_BASE_DIR ?? ".swissknife/alerts"),
    webhookAllowlist: (process.env.ALERTS_WEBHOOK_ALLOWLIST ?? "")
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean),
    allowPrivateWebhooks: process.env.ALERTS_ALLOW_PRIVATE_WEBHOOKS === "1"
  };
}

export function assertAllowedTarget(target: AlertRule["target"], policy: AlertTargetPolicy): void {
  if (target.type === "console") return;

  if (target.type === "file") {
    const resolved = resolve(policy.fileBaseDir, target.path);
    const inside = relative(policy.fileBaseDir, resolved);
    if (inside.startsWith("..") || isAbsolute(inside)) {
      throw new Error(`target.path deve estar sob ${policy.fileBaseDir}`);
    }
    return;
  }

  let url: URL;
  try {
    url = new URL(target.url);
  } catch {
    throw new Error("target.url inválida");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("target.url deve usar http ou https");
  }
  if (!policy.allowPrivateWebhooks && isPrivateHost(url.hostname)) {
    throw new Error("target.url aponta para endereço privado/loopback");
  }
  if (policy.webhookAllowlist.length === 0) {
    throw new Error("nenhum host de webhook permitido (defina ALERTS_WEBHOOK_ALLOWLIST)");
  }
  if (!policy.webhookAllowlist.includes(url.host.toLowerCase()) &&
      !policy.webhookAllowlist.includes(url.hostname.toLowerCase())) {
    throw new Error(`host de webhook não permitido: ${url.host}`);
  }
}

export function resolveFileTarget(path: string, policy: AlertTargetPolicy): string {
  return resolve(policy.fileBaseDir, path);
}
