import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";
import type { LogEntry } from "./store.js";
import { assertAllowedTarget, assertSafePattern, resolveFileTarget, type AlertTargetPolicy } from "./alertTargets.js";

export interface AlertRule {
  id: string;
  name: string;
  pattern: string;
  matchType: "regex" | "substring";
  threshold: number;
  windowMs: number;
  target: { type: "webhook"; url: string } | { type: "file"; path: string } | { type: "console" };
  enabled?: boolean;
}

export interface AlertEvent {
  id: string;
  ruleId: string;
  ruleName: string;
  timestamp: string;
  matchCount: number;
  windowMs: number;
  sampleEntries: LogEntry[];
}

type Notifier = (event: AlertEvent, rule: AlertRule) => Promise<void>;

export interface AlertEngineOptions {
  notifier?: Notifier;
  targetPolicy?: AlertTargetPolicy;
}

export class AlertEngine {
  private readonly rules: Map<string, AlertRule> = new Map();
  private readonly hits: Map<string, number[]> = new Map();
  private readonly compiled: Map<string, RegExp> = new Map();
  private readonly notifier: Notifier;
  private readonly targetPolicy: AlertTargetPolicy | undefined;

  constructor(private readonly rulesFile: string, options: AlertEngineOptions | Notifier = {}) {
    const resolved: AlertEngineOptions = typeof options === "function" ? { notifier: options } : options;
    this.notifier = resolved.notifier ?? defaultNotifier;
    this.targetPolicy = resolved.targetPolicy;
  }

  async load(): Promise<void> {
    let text = "";
    try {
      text = await readFile(this.rulesFile, "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      return;
    }
    const rules = JSON.parse(text || "[]") as AlertRule[];
    this.rules.clear();
    this.compiled.clear();
    for (const rule of rules) this.register(rule);
  }

  private register(rule: AlertRule): void {
    this.rules.set(rule.id, rule);
    if (rule.matchType === "regex") this.compiled.set(rule.id, new RegExp(rule.pattern));
  }

  private async persist(): Promise<void> {
    await mkdir(dirname(this.rulesFile), { recursive: true });
    await writeFile(this.rulesFile, JSON.stringify([...this.rules.values()], null, 2), "utf8");
  }

  async addRule(input: Omit<AlertRule, "id">): Promise<AlertRule> {
    if (!input.name || !input.pattern) throw new Error("name e pattern são obrigatórios");
    if (input.matchType !== "regex" && input.matchType !== "substring") throw new Error("matchType inválido");
    if (!Number.isInteger(input.threshold) || input.threshold < 1) throw new Error("threshold deve ser um inteiro >= 1");
    if (!Number.isFinite(input.windowMs) || input.windowMs <= 0) throw new Error("windowMs deve ser > 0");
    assertSafePattern(input.pattern, input.matchType);
    if (this.targetPolicy) assertAllowedTarget(input.target, this.targetPolicy);
    const rule: AlertRule = { ...input, id: randomUUID(), enabled: input.enabled ?? true };
    this.register(rule);
    await this.persist();
    return rule;
  }

  async removeRule(id: string): Promise<boolean> {
    const removed = this.rules.delete(id);
    this.compiled.delete(id);
    this.hits.delete(id);
    if (removed) await this.persist();
    return removed;
  }

  listRules(): AlertRule[] {
    return [...this.rules.values()];
  }

  private matches(rule: AlertRule, haystack: string, lowerHaystack: string): boolean {
    if (rule.matchType === "substring") return lowerHaystack.includes(rule.pattern.toLowerCase());
    return (this.compiled.get(rule.id) ?? new RegExp(rule.pattern)).test(haystack);
  }

  async evaluate(entry: LogEntry): Promise<AlertEvent[]> {
    const now = Date.parse(entry.timestamp) || Date.now();
    const fired: AlertEvent[] = [];
    const haystack = `${entry.message} ${JSON.stringify(entry.metadata ?? {})}`;
    const lowerHaystack = haystack.toLowerCase();
    for (const rule of this.rules.values()) {
      if (rule.enabled === false) continue;
      if (!this.matches(rule, haystack, lowerHaystack)) continue;
      const timestamps = (this.hits.get(rule.id) ?? []).filter((t) => now - t <= rule.windowMs);
      timestamps.push(now);
      this.hits.set(rule.id, timestamps);
      if (timestamps.length >= rule.threshold) {
        const event: AlertEvent = {
          id: randomUUID(),
          ruleId: rule.id,
          ruleName: rule.name,
          timestamp: new Date(now).toISOString(),
          matchCount: timestamps.length,
          windowMs: rule.windowMs,
          sampleEntries: [entry]
        };
        this.hits.set(rule.id, []);
        try {
          await this.notifier(event, rule);
        } catch (error) {
          console.error(`[alert] falha ao notificar regra ${rule.name}:`, error);
        }
        fired.push(event);
      }
    }
    return fired;
  }
}

const WEBHOOK_TIMEOUT_MS = 5_000;

export function createNotifier(policy?: AlertTargetPolicy): Notifier {
  return async (event, rule) => {
    const target = rule.target;
    if (target.type === "console") {
      console.log(`[alert] ${event.ruleName}: ${event.matchCount} ocorrências em ${event.windowMs}ms`);
      return;
    }
    if (target.type === "file") {
      const path = policy ? resolveFileTarget(target.path, policy) : target.path;
      await mkdir(dirname(path), { recursive: true });
      await appendFile(path, `${JSON.stringify(event)}\n`, "utf8");
      return;
    }
    if (policy) assertAllowedTarget(target, policy);
    const response = await fetch(target.url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: `Alerta "${event.ruleName}": ${event.matchCount} ocorrências`, event }),
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS)
    });
    if (!response.ok) throw new Error(`Webhook respondeu ${response.status}`);
  };
}

const defaultNotifier: Notifier = createNotifier();
