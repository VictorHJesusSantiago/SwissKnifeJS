<div align="center">

[English](README.md) · [Português](README_PT.md) · [Español](README_ES.md)

# SwissKnife OpenAPI Mock Server

![Stack](https://img.shields.io/badge/Stack-Node.js-005CA5?style=for-the-badge)

*Generates HTTP routes from OpenAPI paths, selects documented responses, and creates payloads from examples or schemas. Optional recording, scenarios, WebSocket, and chaos configuration are documented by the CLI.*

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

Generates HTTP routes from OpenAPI paths, selects documented responses, and creates payloads from examples or schemas. Optional recording, scenarios, WebSocket, and chaos configuration are documented by the CLI.

### Source README introduction

<details>
<summary>Original project notes</summary>

#### Original README introduction: openapi-mock

Cria rotas HTTP a partir de `paths`, escolhe a primeira resposta 2xx e gera
payload por `example` ou schema. O header `x-mock-status` força um status
documentado para testar erros.

```
openapi-mock <spec.yaml|json> [--port 4010] [--chaos chaos.json] [--faker]
             [--scenarios scenarios.json] [--ws ws.json]
openapi-mock --record --target http://localhost:3000 [--out ./recordings] [--port 4010]
openapi-mock --generate-scenarios [--recordings ./recordings] [--out ./scenarios.json]
```

</details>


### 🎯 System Objectives

| Objective | Description |
|---|---|
| Component scope | Generates HTTP routes from OpenAPI paths, selects documented responses, and creates payloads from examples or schemas. Optional recording, scenarios, WebSocket, and chaos configuration are documented by the CLI. |
| Integration | Uses the package interfaces and dependencies documented by this component. |

</details>


## 🏗️ System Architecture

<details>
<summary>Click to expand / collapse this section</summary>

The component follows its package boundary and integrates with the parent repository through documented dependencies and contracts.

### Module Diagram

```mermaid
flowchart TB
  Caller["User or caller"] --> Component["SwissKnife OpenAPI Mock Server"]
  Component --> Core["Route generation"]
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
<tr><td>Application</td><td>Node.js, JavaScript, OpenAPI, HTTP</td><td>See package manifest</td><td>Run this component</td></tr>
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
SwissKnifeJS/packages/openapi-mock/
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
| `Route generation` | Component responsibility identified in the package documentation. |
| `response examples and schemas` | Component responsibility identified in the package documentation. |
| `recording` | Component responsibility identified in the package documentation. |
| `scenarios and fault simulation` | Component responsibility identified in the package documentation. |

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

Node.js, JavaScript, OpenAPI, HTTP

### Build

```sh
See this package's package.json scripts
```

### Execution

```sh
See this package's package.json scripts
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

### Chaos testing (`--chaos chaos.json`)

Delay e taxa de erro configuráveis por rota. Chave `"METHOD /caminho"`,
`"/caminho"` (qualquer método) ou `"*"` (curinga para todas as rotas):

```json
{
  "GET /users": {
    "delay": { "ms": 200 },
    "error": { "rate": 0.3, "status": 503 }
  },
  "*": {
    "delay": { "min": 50, "max": 300 }
  }
}
```

`error.rate` é a probabilidade (0 a 1) de forçar o `status` (ou um dos
`status` sorteado, se for array) no lugar da resposta normal.

### Dados fake realistas (`--faker`)

Gera valores via `@faker-js/faker` a partir do `format`/nome dos campos do
schema (uuid, email, date-time, uri, ipv4/6, nomes, preços, status etc.),
em vez dos exemplos genéricos padrão.

### Gravação e replay (`--record` / `--generate-scenarios` / `--scenarios`)

1. `openapi-mock --record --target http://localhost:3000 --out ./recordings`
   sobe um proxy reverso: cada requisição é repassada ao backend real e o
   par requisição/resposta é salvo em `./recordings`.
2. `openapi-mock --generate-scenarios --recordings ./recordings --out ./scenarios.json`
   converte as gravações em cenários de mock (método, caminho, status, corpo).
3. `openapi-mock spec.json --scenarios ./scenarios.json` serve esses cenários
   (checados antes do matching por spec).

### Mock de WebSocket (`--ws ws.json`)

```json
[
  {
    "path": "/ws/chat",
    "onOpen": [{ "type": "welcome" }],
    "scripted": [
      { "when": "ping", "reply": { "type": "pong" } },
      { "match": "^oi", "reply": [{ "type": "ack" }, { "type": "resposta" }], "delayMs": 100 }
    ]
  }
]
```

`when` casa texto exato; `match` é uma regex (como string). `reply` pode ser
uma mensagem única ou uma lista enviada em sequência.


---

<div align="center">

### SwissKnife OpenAPI Mock Server

*Component documentation*

</div>
