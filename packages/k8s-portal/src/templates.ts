import { randomUUID } from "node:crypto";
import { readJsonFile, updateJsonFile } from "../../core/src/io.js";
import { assertDnsLabel, assertLabelKey, assertLabelValue, assertQuantity } from "./k8sIdentifiers.js";

export interface NetworkPolicyRule {
  direction: "ingress" | "egress";
  allowFrom?: string;
}

export interface NamespaceTemplate {
  id: string;
  name: string;
  description?: string;
  defaultCpu: string;
  defaultMemory: string;
  defaultLimitsCpu: string;
  defaultLimitsMemory: string;
  requiredLabels: string[];
  networkPolicies: NetworkPolicyRule[];
  createdAt: string;
}

export type NamespaceTemplateInput = Omit<NamespaceTemplate, "id" | "createdAt">;

export interface TemplateParams {
  name: string;
  owner: string;
  team: string;
  cpu?: string;
  memory?: string;
  limitsCpu?: string;
  limitsMemory?: string;
  labels?: Record<string, string>;
}

export class TemplateStore {
  constructor(private readonly file: string) {}
  list(): Promise<NamespaceTemplate[]> { return readJsonFile(this.file, []); }
  async get(id: string): Promise<NamespaceTemplate | undefined> {
    return (await this.list()).find((item) => item.id === id);
  }
  async create(input: NamespaceTemplateInput): Promise<NamespaceTemplate> {
    assertDnsLabel(input.name, "name");
    assertQuantity(input.defaultCpu, "defaultCpu");
    assertQuantity(input.defaultMemory, "defaultMemory");
    assertQuantity(input.defaultLimitsCpu, "defaultLimitsCpu");
    assertQuantity(input.defaultLimitsMemory, "defaultLimitsMemory");
    for (const label of input.requiredLabels ?? []) assertLabelKey(label, "requiredLabels[]");
    for (const policy of input.networkPolicies ?? []) {
      if (policy.direction !== "ingress" && policy.direction !== "egress") {
        throw new Error(`Direção de NetworkPolicy inválida: ${String(policy.direction)}`);
      }
      if (policy.allowFrom !== undefined) assertDnsLabel(policy.allowFrom, "networkPolicies[].allowFrom");
    }
    return updateJsonFile<NamespaceTemplate[], NamespaceTemplate>(this.file, [], (all) => {
      if (all.some((item) => item.name === input.name)) throw new Error("Template já existe");
      const item: NamespaceTemplate = { ...input, id: randomUUID(), createdAt: new Date().toISOString() };
      return { state: [...all, item], result: item };
    });
  }
}

export function manifestFromTemplate(template: NamespaceTemplate, params: TemplateParams): string {
  const namespaceName = assertDnsLabel(params.name, "name");
  const templateName = assertDnsLabel(template.name, "template.name");
  const cpu = assertQuantity(params.cpu ?? template.defaultCpu, "cpu");
  const memory = assertQuantity(params.memory ?? template.defaultMemory, "memory");
  const limitsCpu = assertQuantity(params.limitsCpu ?? template.defaultLimitsCpu, "limitsCpu");
  const limitsMemory = assertQuantity(params.limitsMemory ?? template.defaultLimitsMemory, "limitsMemory");
  const labels: Record<string, string> = {
    "portal.swissknife/team": assertLabelValue(params.team, "team"),
    "portal.swissknife/owner": assertLabelValue(params.owner, "owner")
  };
  for (const [key, value] of Object.entries(params.labels ?? {})) {
    labels[assertLabelKey(key, "labels[key]")] = assertLabelValue(value, `labels.${key}`);
  }
  for (const required of template.requiredLabels) {
    const prefixed = required.startsWith("portal.swissknife/") ? required : `portal.swissknife/${required}`;
    if (!labels[required] && !labels[prefixed]) throw new Error(`Label obrigatória ausente: ${required}`);
  }
  const labelLines = Object.entries(labels).map(([key, value]) => `    ${key}: ${value}`).join("\n");
  const policies = template.networkPolicies.map((policy, index) => {
    if (policy.direction !== "ingress" && policy.direction !== "egress") {
      throw new Error(`Direção de NetworkPolicy inválida: ${String(policy.direction)}`);
    }
    const allowFrom = policy.allowFrom === undefined
      ? namespaceName
      : assertDnsLabel(policy.allowFrom, "networkPolicies[].allowFrom");
    return `apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: ${templateName}-${policy.direction}-${index}\n  namespace: ${namespaceName}\nspec:\n  podSelector: {}\n  policyTypes: [${policy.direction === "ingress" ? "Ingress" : "Egress"}]\n  ${policy.direction}:\n  - from:\n    - namespaceSelector:\n        matchLabels:\n          name: ${allowFrom}\n`;
  }).join("---\n");
  return [
    `apiVersion: v1\nkind: Namespace\nmetadata:\n  name: ${namespaceName}\n  labels:\n${labelLines}\n`,
    `apiVersion: v1\nkind: ResourceQuota\nmetadata:\n  name: default-quota\n  namespace: ${namespaceName}\nspec:\n  hard:\n    requests.cpu: ${cpu}\n    requests.memory: ${memory}\n    limits.cpu: ${limitsCpu}\n    limits.memory: ${limitsMemory}\n`,
    ...(policies ? [policies] : [])
  ].join("---\n");
}
