import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { Contract, ContractFailure, ContractReport, ContractRequest, ContractResponse, Interaction } from "./types.js";

export function recordInteraction(
  description: string,
  request: ContractRequest,
  response: ContractResponse,
  operationId?: string
): Interaction {
  return { description, operationId, request, response };
}

export function createContract(consumer: string, provider: string, interactions: Interaction[]): Contract {
  return { consumer, provider, createdAt: new Date().toISOString(), interactions };
}

export async function writeContract(path: string, contract: Contract): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(contract, null, 2)}\n`, "utf8");
}

export async function loadContract(path: string): Promise<Contract> {
  const text = await readFile(path, "utf8");
  const contract = JSON.parse(text) as Contract;
  if (!contract.consumer || !contract.provider || !Array.isArray(contract.interactions)) {
    throw new Error(`Contrato inválido em ${path}: campos consumer/provider/interactions obrigatórios`);
  }
  return contract;
}

export function operationKey(request: ContractRequest): string {
  return `${request.method.toUpperCase()} ${normalizePath(request.path)}`;
}

function normalizePath(path: string): string {
  const [pathname] = path.split("?");
  return pathname || "/";
}

export function shapeMatches(expected: unknown, actual: unknown, path = "$"): string[] {
  if (expected === undefined) return [];
  if (expected === null) return actual === null ? [] : [`${path} deveria ser null`];
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual)) return [`${path} deveria ser array`];
    if (expected.length === 0) return [];
    const errors: string[] = [];
    actual.forEach((item, index) => errors.push(...shapeMatches(expected[0], item, `${path}[${index}]`)));
    return errors;
  }
  if (typeof expected === "object") {
    if (!actual || typeof actual !== "object" || Array.isArray(actual)) return [`${path} deveria ser objeto`];
    const errors: string[] = [];
    for (const [key, value] of Object.entries(expected as Record<string, unknown>)) {
      if (!(key in (actual as Record<string, unknown>))) {
        errors.push(`${path}.${key} ausente na resposta`);
        continue;
      }
      errors.push(...shapeMatches(value, (actual as Record<string, unknown>)[key], `${path}.${key}`));
    }
    return errors;
  }
  if (typeof expected !== typeof actual) return [`${path} deveria ser do tipo ${typeof expected}, recebeu ${typeof actual}`];
  return [];
}

function buildRequestUrl(baseUrl: string, request: ContractRequest): URL {
  const base = new URL(baseUrl);
  if ((base.protocol !== "http:" && base.protocol !== "https:") || base.username || base.password) {
    throw new Error("baseUrl deve usar HTTP(S) sem credenciais embutidas");
  }
  const path = request.path.startsWith("/") ? request.path.slice(1) : request.path;
  const basePath = base.pathname.endsWith("/") ? base.pathname : `${base.pathname}/`;
  const url = new URL(path, `${base.origin}${basePath}`);
  if (url.origin !== base.origin) throw new Error("O caminho do contrato deve permanecer na origem base");
  return url;
}

export async function verifyContract(contract: Contract, baseUrl: string): Promise<ContractReport> {
  const failures: ContractFailure[] = [];
  const passedOperations: string[] = [];
  let passed = 0;
  for (const interaction of contract.interactions) {
    const label = interaction.operationId ?? `${operationKey(interaction.request)} (${interaction.description})`;
    const operation = operationKey(interaction.request);
    try {
      const url = buildRequestUrl(baseUrl, interaction.request);
      const hasBody = interaction.request.body !== undefined;
      const response = await fetch(url, {
        method: interaction.request.method.toUpperCase(),
        redirect: "error",
        headers: {
          ...(hasBody ? { "content-type": "application/json" } : {}),
          ...(interaction.request.headers ?? {})
        },
        body: hasBody ? JSON.stringify(interaction.request.body) : undefined
      });
      if (response.status !== interaction.response.status) {
        throw new Error(`status esperado ${interaction.response.status}, recebido ${response.status}`);
      }
      if (interaction.response.body !== undefined) {
        const contentType = response.headers.get("content-type") ?? "";
        const actualBody = contentType.includes("application/json") ? await response.json() : await response.text();
        const errors = shapeMatches(interaction.response.body, actualBody);
        if (errors.length) throw new Error(errors.join("; "));
      }
      passed += 1;
      passedOperations.push(operation);
    } catch (error) {
      failures.push({ operation: label, message: error instanceof Error ? error.message : String(error) });
    }
  }
  return { passed, failed: failures.length, failures, passedOperations };
}
