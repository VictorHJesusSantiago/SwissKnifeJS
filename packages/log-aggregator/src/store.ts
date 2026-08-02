import { createReadStream } from "node:fs";
import { appendFile, mkdir } from "node:fs/promises";
import { createInterface } from "node:readline";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";

export type Level = "debug" | "info" | "warn" | "error";
export const LEVELS: readonly Level[] = ["debug", "info", "warn", "error"];

export interface LogEntry {
  id: string; timestamp: string; level: Level; service: string; message: string;
  traceId?: string; metadata?: Record<string, unknown>;
}

export interface LogQuery {
  service?: string;
  level?: string;
  search?: string;
  traceId?: string;
  limit?: number;
}

const MAX_MESSAGE_LENGTH = 16_384;
const MAX_SERVICE_LENGTH = 128;
const DEFAULT_LIMIT = 100;

export class LogStore {
  constructor(private readonly file: string) {}

  async ingest(input: Omit<LogEntry, "id" | "timestamp"> & { timestamp?: string }): Promise<LogEntry> {
    if (!LEVELS.includes(input.level)) throw new Error("level inválido");
    if (typeof input.service !== "string" || !input.service) throw new Error("service e message são obrigatórios");
    if (typeof input.message !== "string" || !input.message) throw new Error("service e message são obrigatórios");
    if (input.service.length > MAX_SERVICE_LENGTH) throw new Error(`service excede ${MAX_SERVICE_LENGTH} caracteres`);
    if (input.message.length > MAX_MESSAGE_LENGTH) throw new Error(`message excede ${MAX_MESSAGE_LENGTH} caracteres`);
    const entry: LogEntry = { ...input, id: randomUUID(), timestamp: input.timestamp ?? new Date().toISOString() };
    await mkdir(dirname(this.file), { recursive: true });
    await appendFile(this.file, `${JSON.stringify(entry)}\n`, "utf8");
    return entry;
  }

  async query(filters: LogQuery = {}): Promise<LogEntry[]> {
    const limit = Math.max(1, Math.floor(filters.limit ?? DEFAULT_LIMIT));
    const search = filters.search?.toLowerCase();
    const ring = new Array<LogEntry | undefined>(limit);
    let seen = 0;

    const stream = createReadStream(this.file, { encoding: "utf8" });
    const lines = createInterface({ input: stream, crlfDelay: Infinity });
    try {
      for await (const line of lines) {
        if (!line.trim()) continue;
        let entry: LogEntry;
        try {
          entry = JSON.parse(line) as LogEntry;
        } catch {
          continue;
        }
        if (filters.service && entry.service !== filters.service) continue;
        if (filters.level && entry.level !== filters.level) continue;
        if (filters.traceId && entry.traceId !== filters.traceId) continue;
        if (search && !entry.message?.toLowerCase().includes(search)) continue;
        ring[seen % limit] = entry;
        seen += 1;
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw error;
    } finally {
      lines.close();
      stream.destroy();
    }

    const kept = Math.min(seen, limit);
    const newestFirst: LogEntry[] = [];
    for (let offset = 1; offset <= kept; offset += 1) {
      newestFirst.push(ring[(seen - offset) % limit]!);
    }
    return newestFirst;
  }
}
