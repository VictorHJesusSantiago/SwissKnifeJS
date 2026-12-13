type Labels = Record<string, string>;

function renderLabels(labels: Labels): string {
  const entries = Object.entries(labels);
  if (entries.length === 0) return "";
  const inner = entries
    .map(([key, value]) => `${key}="${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n")}"`)
    .join(",");
  return `{${inner}}`;
}

function labelKey(labels: Labels): string {
  return Object.keys(labels).sort().map((k) => `${k}=${labels[k]}`).join(",");
}

class Counter {
  private readonly values = new Map<string, { labels: Labels; value: number }>();
  constructor(readonly name: string, readonly help: string) {}
  inc(labels: Labels = {}, amount = 1): void {
    const key = labelKey(labels);
    const current = this.values.get(key);
    if (current) current.value += amount;
    else this.values.set(key, { labels, value: amount });
  }
  render(): string {
    const lines = [`# HELP ${this.name} ${this.help}`, `# TYPE ${this.name} counter`];
    for (const { labels, value } of this.values.values()) lines.push(`${this.name}${renderLabels(labels)} ${value}`);
    return lines.join("\n");
  }
}

const DEFAULT_BUCKETS = [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000];
const HTTP_METHODS = new Set(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "TRACE", "CONNECT"]);

class Histogram {
  private readonly series = new Map<string, { labels: Labels; counts: number[]; sum: number; total: number }>();
  constructor(readonly name: string, readonly help: string, private readonly buckets = DEFAULT_BUCKETS) {}
  observe(value: number, labels: Labels = {}): void {
    const key = labelKey(labels);
    let entry = this.series.get(key);
    if (!entry) {
      entry = { labels, counts: new Array(this.buckets.length).fill(0), sum: 0, total: 0 };
      this.series.set(key, entry);
    }
    entry.sum += value;
    entry.total += 1;
    for (let i = 0; i < this.buckets.length; i += 1) if (value <= this.buckets[i]!) entry.counts[i]! += 1;
  }
  render(): string {
    const lines = [`# HELP ${this.name} ${this.help}`, `# TYPE ${this.name} histogram`];
    for (const entry of this.series.values()) {
      let cumulative = 0;
      for (let i = 0; i < this.buckets.length; i += 1) {
        cumulative = entry.counts[i]!;
        lines.push(`${this.name}_bucket${renderLabels({ ...entry.labels, le: String(this.buckets[i]) })} ${cumulative}`);
      }
      lines.push(`${this.name}_bucket${renderLabels({ ...entry.labels, le: "+Inf" })} ${entry.total}`);
      lines.push(`${this.name}_sum${renderLabels(entry.labels)} ${entry.sum}`);
      lines.push(`${this.name}_count${renderLabels(entry.labels)} ${entry.total}`);
    }
    return lines.join("\n");
  }
}

export class HttpMetrics {
  private readonly requests: Counter;
  private readonly errors: Counter;
  private readonly duration: Histogram;

  constructor(service: string) {
    const prefix = `${service.replace(/[^a-zA-Z0-9_]/g, "_")}_http`;
    this.requests = new Counter(`${prefix}_requests_total`, "Total de requisições HTTP.");
    this.errors = new Counter(`${prefix}_errors_total`, "Total de respostas HTTP com status >= 500.");
    this.duration = new Histogram(`${prefix}_request_duration_ms`, "Duração das requisições HTTP em ms.");
  }

  record(method: string, status: number, durationMs: number): void {
    const normalizedMethod = method.toUpperCase();
    const methodLabel = HTTP_METHODS.has(normalizedMethod) ? normalizedMethod : "OTHER";
    const labels = { method: methodLabel, status: String(status) };
    this.requests.inc(labels);
    if (status >= 500) this.errors.inc({ method: methodLabel });
    this.duration.observe(durationMs, { method: methodLabel });
  }

  render(): string {
    return `${[this.requests.render(), this.errors.render(), this.duration.render()].join("\n\n")}\n`;
  }
}

export const METRICS_CONTENT_TYPE = "text/plain; version=0.0.4; charset=utf-8";
