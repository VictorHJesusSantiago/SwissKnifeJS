import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { open } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { dirname, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

export async function readJsonFile<T>(path: string, fallback?: T): Promise<T> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as T;
  } catch (error) {
    if (fallback !== undefined && (error as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw error;
  }
}

export async function writeJsonAtomic(path: string, data: unknown): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const temporary = `${path}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`;
  await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await rename(temporary, path);
}

const fileLocks = new Map<string, Promise<unknown>>();

export function withFileLock<T>(path: string, operation: () => Promise<T>): Promise<T> {
  const key = resolve(path);
  const previous = fileLocks.get(key) ?? Promise.resolve();
  const run = previous.then(operation, operation);
  const tail = run.then(() => undefined, () => undefined);
  fileLocks.set(key, tail);
  void tail.then(() => {
    if (fileLocks.get(key) === tail) fileLocks.delete(key);
  });
  return run;
}

export interface CrossProcessLockOptions {
  timeoutMs?: number;
  staleMs?: number;
  pollMs?: number;
}

export async function withCrossProcessLock<T>(
  path: string,
  operation: () => Promise<T>,
  options: CrossProcessLockOptions = {}
): Promise<T> {
  const lockPath = `${resolve(path)}.lock`;
  const timeoutMs = options.timeoutMs ?? 10_000;
  const staleMs = options.staleMs ?? 30_000;
  const pollMs = options.pollMs ?? 50;

  return withFileLock(path, async () => {
    await mkdir(dirname(lockPath), { recursive: true });
    const deadline = Date.now() + timeoutMs;
    for (;;) {
      try {
        const handle = await open(lockPath, "wx");
        await handle.writeFile(`${process.pid}:${Date.now()}`);
        await handle.close();
        break;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
        await reclaimIfStale(lockPath, staleMs);
        if (Date.now() > deadline) throw new Error(`timeout aguardando lock de ${path}`);
        await delay(pollMs);
      }
    }
    try {
      return await operation();
    } finally {
      await rm(lockPath, { force: true });
    }
  });
}

async function reclaimIfStale(lockPath: string, staleMs: number): Promise<void> {
  try {
    const content = await readFile(lockPath, "utf8");
    const stampedAt = Number(content.split(":")[1] ?? 0);
    if (Number.isFinite(stampedAt) && Date.now() - stampedAt > staleMs) {
      await rm(lockPath, { force: true });
    }
  } catch {
  }
}

export async function updateJsonFile<TState, TResult>(
  path: string,
  fallback: TState,
  mutate: (state: TState) => Promise<{ state: TState; result: TResult }> | { state: TState; result: TResult }
): Promise<TResult> {
  return withFileLock(path, async () => {
    const current = await readJsonFile<TState>(path, fallback);
    const { state, result } = await mutate(current);
    await writeJsonAtomic(path, state);
    return result;
  });
}
