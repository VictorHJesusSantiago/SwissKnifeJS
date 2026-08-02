export interface ContractRequest {
  method: string;
  path: string;
  headers?: Record<string, string>;
  body?: unknown;
}

export interface ContractResponse {
  status: number;
  headers?: Record<string, string>;
  body?: unknown;
}

export interface Interaction {
  description: string;
  operationId?: string;
  request: ContractRequest;
  response: ContractResponse;
}

export interface Contract {
  consumer: string;
  provider: string;
  createdAt: string;
  interactions: Interaction[];
}

export interface ContractFailure { operation: string; message: string }
export interface ContractReport {
  passed: number;
  failed: number;
  failures: ContractFailure[];
  passedOperations: string[];
}
