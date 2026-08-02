import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readJsonFile, updateJsonFile } from "../../core/src/io.js";
import { assertDnsLabel, assertLabelValue, assertQuantity } from "./k8sIdentifiers.js";

export interface NamespaceRequest {
  id: string; name: string; owner: string; team: string; cpu: string; memory: string;
  status: "pending" | "approved" | "rejected" | "applied"; createdAt: string; reason?: string;
}

export class NamespaceStore {
  constructor(private readonly file: string) {}
  list(): Promise<NamespaceRequest[]> { return readJsonFile(this.file, []); }

  private static validate(input: Omit<NamespaceRequest, "id" | "status" | "createdAt">): void {
    assertDnsLabel(input.name, "name");
    assertLabelValue(input.owner, "owner");
    assertLabelValue(input.team, "team");
    assertQuantity(input.cpu, "cpu");
    assertQuantity(input.memory, "memory");
  }

  async create(input: Omit<NamespaceRequest, "id" | "status" | "createdAt">): Promise<NamespaceRequest> {
    NamespaceStore.validate(input);
    return updateJsonFile<NamespaceRequest[], NamespaceRequest>(this.file, [], (all) => {
      if (all.some((item) => item.name === input.name && item.status !== "rejected")) {
        throw new Error("Namespace já solicitado");
      }
      const item: NamespaceRequest = { ...input, id: randomUUID(), status: "pending", createdAt: new Date().toISOString() };
      return { state: [...all, item], result: item };
    });
  }

  update(id: string, status: NamespaceRequest["status"], reason?: string): Promise<NamespaceRequest> {
    return updateJsonFile<NamespaceRequest[], NamespaceRequest>(this.file, [], (all) => {
      const item = all.find((entry) => entry.id === id);
      if (!item) throw new Error("Solicitação não encontrada");
      item.status = status; item.reason = reason;
      return { state: all, result: item };
    });
  }
}

export function manifest(item: NamespaceRequest): string {
  const name = assertDnsLabel(item.name, "name");
  const team = assertLabelValue(item.team, "team");
  const owner = assertLabelValue(item.owner, "owner");
  const cpu = assertQuantity(item.cpu, "cpu");
  const memory = assertQuantity(item.memory, "memory");
  const labels = `    portal.swissknife/team: ${team}\n    portal.swissknife/owner: ${owner}`;
  return `apiVersion: v1\nkind: Namespace\nmetadata:\n  name: ${name}\n  labels:\n${labels}\n---\napiVersion: v1\nkind: ResourceQuota\nmetadata:\n  name: default-quota\n  namespace: ${name}\nspec:\n  hard:\n    requests.cpu: ${cpu}\n    requests.memory: ${memory}\n    limits.cpu: ${cpu}\n    limits.memory: ${memory}\n`;
}

const KUBECTL_TIMEOUT_MS = 30_000;

export function applyManifest(yaml: string, timeoutMs = KUBECTL_TIMEOUT_MS): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn("kubectl", ["apply", "-f", "-"], { shell: false, stdio: ["pipe", "pipe", "pipe"] });
    let stderr = "";
    let settled = false;
    const finish = (error?: Error): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) reject(error); else resolve();
    };
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      finish(new Error(`kubectl excedeu ${timeoutMs}ms`));
    }, timeoutMs);
    child.stderr.on("data", (chunk) => { stderr += String(chunk).slice(0, 4096); });
    child.stdin.on("error", (error) => finish(error));
    child.once("error", (error) => finish(error));
    child.once("close", (code) => finish(code === 0 ? undefined : new Error(stderr.trim() || `kubectl terminou com ${code}`)));
    child.stdin.end(yaml);
  });
}
