
export type LogLevel = "debug" | "info" | "warn" | "error";

const LEVEL_ORDER: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };

function thresholdFromEnv(): LogLevel {
  const raw = (process.env.LOG_LEVEL ?? "info").toLowerCase();
  return raw in LEVEL_ORDER ? (raw as LogLevel) : "info";
}

const REDACT_KEYS = new Set([
  "authorization", "cookie", "set-cookie", "password", "token", "secret",
  "apikey", "api_key", "x-api-key", "access_token", "refresh_token"
]);

function redact(value: unknown, depth = 0): unknown {
  if (depth > 6 || value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((item) => redact(item, depth + 1));
  const result: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value)) {
    result[key] = REDACT_KEYS.has(key.toLowerCase()) ? "[REDACTED]" : redact(child, depth + 1);
  }
  return result;
}

export interface LogFields {
  traceId?: string;
  [key: string]: unknown;
}

export type LogSink = (line: string) => void;

const defaultSink: LogSink = (line) => process.stdout.write(`${line}\n`);

export class Logger {
  constructor(
    private readonly service: string,
    private readonly threshold: LogLevel = thresholdFromEnv(),
    private readonly sink: LogSink = defaultSink,
    private readonly bound: LogFields = {}
  ) {}

  child(fields: LogFields): Logger {
    return new Logger(this.service, this.threshold, this.sink, { ...this.bound, ...fields });
  }

  private write(level: LogLevel, message: string, fields: LogFields = {}): void {
    if (LEVEL_ORDER[level] < LEVEL_ORDER[this.threshold]) return;
    const record = {
      timestamp: new Date().toISOString(),
      level,
      service: this.service,
      ...(redact({ ...this.bound, ...fields }) as Record<string, unknown>),
      message
    };
    this.sink(JSON.stringify(record));
  }

  debug(message: string, fields?: LogFields): void { this.write("debug", message, fields); }
  info(message: string, fields?: LogFields): void { this.write("info", message, fields); }
  warn(message: string, fields?: LogFields): void { this.write("warn", message, fields); }
  error(message: string, fields?: LogFields): void { this.write("error", message, fields); }
}

export function createLogger(service: string, sink?: LogSink): Logger {
  return new Logger(service, thresholdFromEnv(), sink ?? defaultSink);
}
