<div align="center">

[English](README.md) · [Português](README_PT.md) · [Español](README_ES.md)

# SwissKnife HTTP Contract Tester

![Stack](https://img.shields.io/badge/Stack-Node.js-005CA5?style=for-the-badge)

*Command-line HTTP contract tester with direct OpenAPI verification and consumer-driven contracts. It checks documented response status, types, required properties, arrays, and enums against a running service.*

</div>

---


## 📑 Table of Contents

<details>
<summary>Click to expand / collapse this section</summary>

- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Design Patterns Applied](#design-patterns-applied)
- [Project Structure](#project-structure)
- [System Modules](#system-modules)
- [Business Rules](#business-rules)
- [Functional Requirements](#functional-requirements)
- [Non-Functional Requirements](#non-functional-requirements)
- [Data Model](#data-model)
- [System Flows](#system-flows)
- [Security](#security)
- [Installation & Execution](#installation-execution)
- [Automated Tests](#automated-tests)
- [Metrics & Monitoring](#metrics-monitoring)
- [Known Limitations](#known-limitations)

</details>


## 🌟 Overview

<details>
<summary>Click to expand / collapse this section</summary>

Command-line HTTP contract tester with direct OpenAPI verification and consumer-driven contracts. It checks documented response status, types, required properties, arrays, and enums against a running service.

### Source README introduction

<details>
<summary>Original project notes</summary>

#### Original README introduction: contract-tester

Testes de contrato HTTP baseados em OpenAPI, com dois modos de uso:

</details>


### 🎯 System Objectives

| Objective | Description |
|---|---|
| Component scope | Command-line HTTP contract tester with direct OpenAPI verification and consumer-driven contracts. It checks documented response status, types, required properties, arrays, and enums against a running service. |
| Integration | Uses the package interfaces and dependencies documented by this component. |

</details>


## 🏗️ System Architecture

<details>
<summary>Click to expand / collapse this section</summary>

The component follows its package boundary and integrates with the parent repository through documented dependencies and contracts.

### Module Diagram

```mermaid
flowchart TB
  Caller["User or caller"] --> Component["SwissKnife HTTP Contract Tester"]
  Component --> Core["OpenAPI spec validation"]
  Component --> Dependencies["Documented dependencies"]
```

### Architecture Layers

```mermaid
flowchart LR
  UI[Interface] --> App[Application] --> Core[Component] --> Ext[Dependencies]
```

</details>


## 🛠️ Technology Stack

<details>
<summary>Click to expand / collapse this section</summary>

<table>
<tr><th>Layer</th><th>Technology</th><th>Version</th><th>Purpose</th></tr>
<tr><td>Application</td><td>Node.js, JavaScript/TypeScript, OpenAPI</td><td>See package manifest</td><td>Run this component</td></tr>
</table>

Verify exact versions in the manifest and existing build notes.

</details>


## 🎨 Design Patterns Applied

<details>
<summary>Click to expand / collapse this section</summary>

| Pattern | Where | Rationale |
|---|---|---|
| Component separation | Package modules | Keeps this package scope identifiable. |
| Input validation | Contract boundaries, where present | Rejects invalid values before processing. |

</details>


## 📁 Project Structure

<details>
<summary>Click to expand / collapse this section</summary>

```text
SwissKnifeJS/packages/contract-tester/
├── source code and package manifest
├── configuration and tests, when present
├── README.md
├── README_PT.md
└── README_ES.md
```

</details>


## 📦 System Modules

<details>
<summary>Click to expand / collapse this section</summary>

| Module | Responsibility |
|---|---|
| `OpenAPI spec validation` | Component responsibility identified in the package documentation. |
| `live endpoint checks` | Component responsibility identified in the package documentation. |
| `consumer-driven contract mode` | Component responsibility identified in the package documentation. |

</details>


## 💼 Business Rules

<details>
<summary>Click to expand / collapse this section</summary>

| ID | Rule | Enforcement |
|---|---|---|
| BR-01 | Validate input against the component contract. | Relevant module or validator. |
| BR-02 | Use only documented integrations and configuration. | Package boundary. |

</details>


## ✅ Functional Requirements

<details>
<summary>Click to expand / collapse this section</summary>

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-01 | Perform the primary workflow described in this README. | High | See implementation |
| FR-02 | Integrate through the documented package interfaces. | High | Documented |

</details>


## ⚡ Non-Functional Requirements

<details>
<summary>Click to expand / collapse this section</summary>

| ID | Category | Requirement | Target |
|---|---|---|---|
| NFR-01 | Compatibility | Use runtime versions declared by the manifest. | Package manifest |
| NFR-02 | Security | Keep credentials outside source files. | Environment configuration |

</details>


## 🗄️ Data Model

<details>
<summary>Click to expand / collapse this section</summary>

The data representation depends on this component. Its authoritative types and contracts are in the package source.

### Entity-Relationship Diagram

```mermaid
erDiagram
  COMPONENT ||--o{ INPUT : accepts
  COMPONENT ||--o{ RESULT : produces
  INPUT {
    string payload
  }
  RESULT {
    string status
  }
```

</details>


## 🔄 System Flows

<details>
<summary>Click to expand / collapse this section</summary>

The diagram shows a general component interaction; consult the package routes and operations for exact behavior.

```mermaid
sequenceDiagram
autonumber
actor Caller
participant Component
participant Dependency
Caller->>Component: Send input
Component->>Component: Validate and process
Component->>Dependency: Use documented contract, when needed
Dependency-->>Component: Result
Component-->>Caller: Response
```

</details>


## 🔐 Security

<details>
<summary>Click to expand / collapse this section</summary>

Review endpoints, credentials, and permissions before exposing this component.

### Implemented Controls

| Control | Implementation | Effect |
|---|---|---|
| Input validation | See package contracts | Limits malformed input. |
| Secret handling | External configuration, when applicable | Keeps deployment credentials out of source. |

### Known Security Limitations

> [!WARNING]
> Security also depends on the parent application and its deployment boundary.

</details>


## 🚀 Installation & Execution

<details>
<summary>Click to expand / collapse this section</summary>

### Prerequisites

Node.js, JavaScript/TypeScript, OpenAPI

### Build

```sh
contract-test verify-spec ./spec.yaml --base-url http://localhost:3000
```

### Execution

```sh
contract-test verify-spec ./spec.yaml --base-url http://localhost:3000
```

Run commands from this package directory unless a command says to use the parent workspace.

</details>


## 🧪 Automated Tests

<details>
<summary>Click to expand / collapse this section</summary>

Use the test commands documented by this package or its parent workspace. Documented test commands were not run as part of this README update.

### Test Architecture

Inspect this package and parent workspace test folders for suite boundaries.

</details>


## 📊 Metrics & Monitoring

<details>
<summary>Click to expand / collapse this section</summary>

| Signal | Source |
|---|---|
| Runtime status | Process output or health endpoint, if present |
| Test results | Package test reports, if present |
| Diagnostics | Application logs |

</details>


## ⚠️ Known Limitations

<details>
<summary>Click to expand / collapse this section</summary>

> [!IMPORTANT]
> This page covers the component, not every capability of its parent repository.

| Category | Issue | Status |
|---|---|---|
| Integration | External services may require environment-specific settings. | Verify locally |
| Scope | Shared behavior is documented by the parent project. | Intentional |

> [!TIP]
> Review the parent README and package manifest before deployment.

</details>


---

### 1. Validação direta da spec (`verify-spec`)

Percorre todas as operações de um documento OpenAPI contra um serviço real, cria
corpos mínimos, verifica o status documentado e valida tipos, propriedades
obrigatórias, arrays e enums da resposta. Retorna código de saída 1 quando há
quebra de contrato.

```sh
contract-test verify-spec ./spec.yaml --base-url http://localhost:3000
```

(compatibilidade retroativa: `contract-test ./spec.yaml --base-url http://localhost:3000` também funciona)

### 2. Contratos consumer-driven (formato Pact simplificado)

Fluxo "consumer-driven contracts": em vez de testar a spec inteira contra o
provider, você grava as interações reais que o consumidor realmente faz
(request/response), gera um contrato local em JSON, e depois reproduz esse
contrato contra o provider real — sem depender de nenhum serviço em nuvem.

### Gerar um contrato a partir de uma gravação do `openapi-mock`

O `openapi-mock` (`packages/openapi-mock/src/recorder.ts`) expõe
`createRecordingMockServer(spec, outputPath)`, que sobe um mock normal e grava
cada interação atendida em um arquivo **NDJSON** (uma interação JSON por
linha), no formato `RecordedInteraction`:

```json
{
  "timestamp": "2026-07-09T12:00:00.000Z",
  "method": "GET",
  "path": "/users/1",
  "requestHeaders": { "accept": "application/json" },
  "requestBody": null,
  "responseStatus": 200,
  "responseHeaders": { "content-type": "application/json; charset=utf-8" },
  "responseBody": { "id": 1 },
  "operationId": "get-/users/{id}"
}
```

Exemplo de uso programático:

```ts
import { createRecordingMockServer } from "@swissknife/openapi-mock/src/recorder.js";
import { loadSpec } from "@swissknife/openapi-docgen/src/spec.js";

const spec = await loadSpec("./spec.yaml");
const server = createRecordingMockServer(spec, "./recording.ndjson");
server.listen(4010);
// exercite seu consumidor real contra http://localhost:4010 normalmente...
```

Depois, converta a gravação em um contrato com o CLI do `contract-tester`:

```sh
contract-test record \
  --recording ./recording.ndjson \
  --consumer meu-frontend \
  --provider minha-api \
  --out ./contracts/minha-api.contract.json
```

Internamente isso usa `packages/contract-tester/src/mockIntegration.ts`
(`generateContractFromRecording`), que lê o NDJSON, deduplica interações
repetidas (mesmo método + caminho + status, mantém a mais recente) e monta um
`Contract` via `packages/contract-tester/src/contractGenerator.ts`.

### Verificar o contrato contra um provider real

```sh
contract-test verify-contract ./contracts/minha-api.contract.json --base-url http://localhost:3000
```

Cada interação do contrato é reproduzida contra o `--base-url`: o status HTTP
precisa bater exatamente, e o corpo da resposta é comparado por **formato**
(mesmas chaves/tipos — `shapeMatches`), não por igualdade exata de valores,
permitindo que o provider real devolva dados diferentes dos gravados desde que
a estrutura do contrato seja respeitada. Retorna código de saída 1 quando
alguma interação quebra.

### API programática (`contractGenerator.ts`)

- `recordInteraction(description, request, response, operationId?)`
- `createContract(consumer, provider, interactions)`
- `writeContract(path, contract)` / `loadContract(path)`
- `verifyContract(contract, baseUrl)` → `ContractReport`
- `shapeMatches(expected, actual)` → lista de erros de formato

### 3. Relatório de cobertura de endpoints (`coverage`)

Calcula quantos endpoints/métodos da spec OpenAPI foram efetivamente testados
(por um contrato consumer-driven ou por um relatório de execução), listando os
não cobertos.

```sh
# a partir de um contrato consumer-driven
contract-test coverage ./spec.yaml --contract ./contracts/minha-api.contract.json

# a partir de um relatório de execução do modo verify-spec (JSON salvo em disco)
contract-test verify-spec ./spec.yaml --base-url http://localhost:3000 > report.json
contract-test coverage ./spec.yaml --report report.json
```

Saída (`--json` para formato máquina):

```
Cobertura: 3/4 operações (75%)

Não cobertas:
  - DELETE /users/{id}
```

API programática (`coverageReport.ts`):

- `listSpecOperations(spec)` → todas as operações "MÉTODO /caminho" da spec
- `operationsFromContract(contract)` → operações cobertas por um contrato
- `operationsFromContractReport(report)` → operações presentes em um `ContractReport`
- `computeCoverage(spec, testedOperations)` → `{ total, covered, percentage, coveredOperations, uncoveredOperations }`
  (casamento de caminhos concretos como `/users/42` contra templates como `/users/{id}`)
- `formatCoverageReport(report)` → texto legível

### Módulos

| Arquivo | Responsabilidade |
| --- | --- |
| `validator.ts` | Validação de valor vs. schema OpenAPI + `testContract` (modo `verify-spec`) |
| `contractGenerator.ts` | Contratos consumer-driven: gravar, persistir, verificar |
| `mockIntegration.ts` | Ler gravações NDJSON do `openapi-mock` e gerar contratos |
| `coverageReport.ts` | Cobertura de endpoints da spec vs. testados |
| `types.ts` | Tipos compartilhados (`Contract`, `Interaction`, `ContractReport`, ...) |


---

<div align="center">

### SwissKnife HTTP Contract Tester

*Component documentation*

</div>
