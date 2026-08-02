import { readJsonFile, writeJsonAtomic } from "../../core/src/io.js";
import type { Snippet } from "./store.js";

interface SyncFile {
  snippets: Snippet[];
}

export class SyncManager {
  constructor(private syncFilePath: string | undefined) {}

  setPath(path: string | undefined): void {
    this.syncFilePath = path;
  }

  getPath(): string | undefined {
    return this.syncFilePath;
  }

  private async readSyncFile(): Promise<Snippet[]> {
    if (!this.syncFilePath) return [];
    const data = await readJsonFile<SyncFile>(this.syncFilePath, { snippets: [] });
    return data.snippets ?? [];
  }

  private static sanitize(value: unknown): Snippet | undefined {
    if (!value || typeof value !== "object") return undefined;
    const raw = value as Record<string, unknown>;
    if (typeof raw.id !== "string" || !raw.id) return undefined;
    const updatedAt = typeof raw.updatedAt === "string" ? raw.updatedAt : "";
    if (Number.isNaN(new Date(updatedAt).getTime())) return undefined;
    return {
      id: raw.id,
      title: String(raw.title ?? ""),
      language: String(raw.language ?? "text"),
      code: String(raw.code ?? ""),
      tags: Array.isArray(raw.tags) ? raw.tags.map(String) : [],
      category: raw.category === undefined ? undefined : String(raw.category),
      updatedAt
    };
  }

  static merge(local: Snippet[], remote: Snippet[]): Snippet[] {
    const byId = new Map<string, Snippet>();
    for (const snippet of local) byId.set(snippet.id, snippet);
    for (const candidate of remote) {
      const snippet = SyncManager.sanitize(candidate);
      if (!snippet) continue;
      const existing = byId.get(snippet.id);
      if (!existing || new Date(snippet.updatedAt).getTime() > new Date(existing.updatedAt).getTime()) {
        byId.set(snippet.id, snippet);
      }
    }
    return [...byId.values()].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  async syncNow(local: Snippet[]): Promise<Snippet[]> {
    if (!this.syncFilePath) return local;
    const remote = await this.readSyncFile();
    const merged = SyncManager.merge(local, remote);
    await writeJsonAtomic(this.syncFilePath, { snippets: merged } satisfies SyncFile);
    return merged;
  }
}
