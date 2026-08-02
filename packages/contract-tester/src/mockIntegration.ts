import { readFile } from "node:fs/promises";
import { createContract, recordInteraction } from "./contractGenerator.js";
import type { Contract, Interaction } from "./types.js";

export interface RecordedInteraction {
  timestamp: string;
  method: string;
  path: string;
  requestHeaders: Record<string, string>;
  requestBody: unknown;
  responseStatus: number;
  responseHeaders: Record<string, string>;
  responseBody: unknown;
  operationId?: string;
}

export function parseRecordingLine(line: string): RecordedInteraction {
  return JSON.parse(line) as RecordedInteraction;
}

export async function readRecordedInteractions(path: string): Promise<RecordedInteraction[]> {
  const text = await readFile(path, "utf8");
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map(parseRecordingLine);
}

const SENSITIVE_HEADERS = new Set([
  "authorization", "proxy-authorization", "cookie", "set-cookie",
  "x-api-key", "api-key", "x-auth-token", "x-amz-security-token", "x-csrf-token"
]);

export function stripSensitiveHeaders(headers: Record<string, string> | undefined): Record<string, string> {
  return Object.fromEntries(
    Object.entries(headers ?? {}).filter(([key]) => !SENSITIVE_HEADERS.has(key.toLowerCase()))
  );
}

export function recordedToInteraction(record: RecordedInteraction): Interaction {
  const request = {
    method: record.method,
    path: record.path,
    headers: stripSensitiveHeaders(record.requestHeaders),
    body: record.requestBody === null ? undefined : record.requestBody
  };
  const response = {
    status: record.responseStatus,
    headers: stripSensitiveHeaders(record.responseHeaders),
    body: record.responseBody === null ? undefined : record.responseBody
  };
  return recordInteraction(
    record.operationId ?? `${record.method.toUpperCase()} ${record.path}`,
    request,
    response,
    record.operationId
  );
}

function dedupeInteractions(records: RecordedInteraction[]): RecordedInteraction[] {
  const byKey = new Map<string, RecordedInteraction>();
  for (const record of records) {
    const key = `${record.method.toUpperCase()} ${record.path.split("?")[0]} ${record.responseStatus}`;
    byKey.set(key, record);
  }
  return [...byKey.values()];
}

export async function generateContractFromRecording(
  recordingPath: string,
  consumer: string,
  provider: string,
  options: { dedupe?: boolean } = {}
): Promise<Contract> {
  const records = await readRecordedInteractions(recordingPath);
  const filtered = options.dedupe === false ? records : dedupeInteractions(records);
  const interactions = filtered.map(recordedToInteraction);
  return createContract(consumer, provider, interactions);
}
