import { connect, type PeerCertificate, type TLSSocket } from "node:tls";
import { request as httpsRequest } from "node:https";

export interface Target {
  name: string;
  url: string;
  timeoutMs?: number;
  expectedStatus?: number[];
  sslWarningDays?: number;
  headers?: Record<string, string>;
}

export interface CheckResult {
  name: string;
  url: string;
  ok: boolean;
  status?: number;
  latencyMs: number;
  checkedAt: string;
  certificate?: { validTo: string; daysRemaining: number; issuer?: string };
  error?: string;
}

const ACCEPTED_STATUS = [200, 201, 202, 204, 301, 302];

export async function checkTarget(target: Target): Promise<CheckResult> {
  return target.url.startsWith("https:") ? checkHttps(target) : checkPlain(target);
}

function certificateInfo(cert: PeerCertificate | undefined): CheckResult["certificate"] {
  if (!cert || !cert.valid_to) return undefined;
  const rawIssuer = cert.issuer?.O;
  return {
    validTo: new Date(cert.valid_to).toISOString(),
    daysRemaining: Math.floor((new Date(cert.valid_to).getTime() - Date.now()) / 86_400_000),
    issuer: Array.isArray(rawIssuer) ? rawIssuer.join(", ") : rawIssuer
  };
}

function checkHttps(target: Target): Promise<CheckResult> {
  return new Promise((resolve) => {
    const started = performance.now();
    const url = new URL(target.url);
    const accepted = target.expectedStatus ?? ACCEPTED_STATUS;
    const base = (extra: Partial<CheckResult> = {}): CheckResult => ({
      name: target.name, url: target.url, ok: false,
      latencyMs: Math.round(performance.now() - started),
      checkedAt: new Date().toISOString(), ...extra
    });
    const request = httpsRequest({
      host: url.hostname,
      port: Number(url.port || 443),
      path: `${url.pathname}${url.search}`,
      method: "GET",
      servername: url.hostname,
      headers: target.headers
    }, (response) => {
      const certificate = certificateInfo((response.socket as TLSSocket).getPeerCertificate());
      response.resume();
      response.on("end", () => {
        const sslOk = !certificate || certificate.daysRemaining >= (target.sslWarningDays ?? 14);
        resolve(base({
          ok: accepted.includes(response.statusCode ?? 0) && sslOk,
          status: response.statusCode, certificate
        }));
      });
    });
    request.setTimeout(target.timeoutMs ?? 10_000, () => request.destroy(new Error("Timeout ao checar alvo")));
    request.once("error", (error) => resolve(base({ error: error.message })));
    request.end();
  });
}

async function checkPlain(target: Target): Promise<CheckResult> {
  const started = performance.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), target.timeoutMs ?? 10_000);
  try {
    const response = await fetch(target.url, { headers: target.headers, redirect: "manual", signal: controller.signal });
    const accepted = target.expectedStatus ?? ACCEPTED_STATUS;
    return {
      name: target.name, url: target.url,
      ok: accepted.includes(response.status),
      status: response.status, latencyMs: Math.round(performance.now() - started),
      checkedAt: new Date().toISOString()
    };
  } catch (error) {
    return {
      name: target.name, url: target.url, ok: false,
      latencyMs: Math.round(performance.now() - started),
      checkedAt: new Date().toISOString(),
      error: error instanceof Error ? error.message : String(error)
    };
  } finally {
    clearTimeout(timer);
  }
}

export function inspectCertificate(url: URL): Promise<CheckResult["certificate"]> {
  return new Promise((resolve, reject) => {
    const socket = connect({ host: url.hostname, port: Number(url.port || 443), servername: url.hostname }, () => {
      const cert = socket.getPeerCertificate();
      socket.end();
      if (!cert.valid_to) return reject(new Error("Certificado TLS não encontrado"));
      const daysRemaining = Math.floor((new Date(cert.valid_to).getTime() - Date.now()) / 86_400_000);
      const rawIssuer = cert.issuer?.O;
      resolve({
        validTo: new Date(cert.valid_to).toISOString(),
        daysRemaining,
        issuer: Array.isArray(rawIssuer) ? rawIssuer.join(", ") : rawIssuer
      });
    });
    socket.setTimeout(10_000, () => socket.destroy(new Error("Timeout ao consultar TLS")));
    socket.once("error", reject);
  });
}

export interface AlertConfig {
  url: string;
  method?: string;
  headers?: Record<string, string>;
}

export interface AlertEvent {
  type: "down" | "ssl-expiring";
  target: string;
  url: string;
  message: string;
  daysRemaining?: number;
  result: CheckResult;
}

export function buildAlertEvents(results: CheckResult[], sslWarningDays: number): AlertEvent[] {
  const events: AlertEvent[] = [];
  for (const result of results) {
    if (!result.ok) {
      events.push({
        type: "down", target: result.name, url: result.url,
        message: result.error ?? `HTTP ${result.status}`, result
      });
    }
    if (result.certificate && result.certificate.daysRemaining <= sslWarningDays) {
      events.push({
        type: "ssl-expiring", target: result.name, url: result.url,
        message: `Certificado expira em ${result.certificate.daysRemaining} dia(s)`,
        daysRemaining: result.certificate.daysRemaining, result
      });
    }
  }
  return events;
}

export async function sendAlert(alert: AlertConfig, event: AlertEvent): Promise<void> {
  const response = await fetch(alert.url, {
    method: alert.method ?? "POST",
    headers: { "content-type": "application/json", ...alert.headers },
    body: JSON.stringify(event)
  });
  if (!response.ok) throw new Error(`Webhook de alerta respondeu ${response.status}`);
}

export async function sendAlerts(alert: AlertConfig, events: AlertEvent[]): Promise<void> {
  for (const event of events) await sendAlert(alert, event);
}
