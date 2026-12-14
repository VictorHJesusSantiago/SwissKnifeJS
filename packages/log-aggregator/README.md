<div align="center">

[English](README.md) · [Português](README_PT.md) · [Español](README_ES.md)

# SwissKnife Log Aggregator

![Stack](https://img.shields.io/badge/Stack-Node.js-005CA5?style=for-the-badge)

*Append-only NDJSON log ingestion and search API. It accepts structured events or parses JSON-lines, syslog, and Apache/Nginx access logs, then provides filters and a query DSL.*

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

Append-only NDJSON log ingestion and search API. It accepts structured events or parses JSON-lines, syslog, and Apache/Nginx access logs, then provides filters and a query DSL.

### Source README introduction

<details>
<summary>Original project notes</summary>

#### Original README introduction: log-aggregator

API NDJSON append-only para ingestão e busca de logs, sem dependência de
cloud/SIEM externo.

</details>


### 🎯 System Objectives

| Objective | Description |
|---|---|
| Component scope | Append-only NDJSON log ingestion and search API. It accepts structured events or parses JSON-lines, syslog, and Apache/Nginx access logs, then provides filters and a query DSL. |
| Integration | Uses the package interfaces and dependencies documented by this component. |

</details>


## 🏗️ System Architecture

<details>
<summary>Click to expand / collapse this section</summary>

The component follows its package boundary and integrates with the parent repository through documented dependencies and contracts.

### Module Diagram

```mermaid
flowchart TB
  Caller["User or caller"] --> Component["SwissKnife Log Aggregator"]
  Component --> Core["Log ingestion"]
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
<tr><td>Application</td><td>Node.js, JavaScript, NDJSON, HTTP API</td><td>See package manifest</td><td>Run this component</td></tr>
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
SwissKnifeJS/packages/log-aggregator/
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
| `Log ingestion` | Component responsibility identified in the package documentation. |
| `common-format parsing` | Component responsibility identified in the package documentation. |
| `filtering and search` | Component responsibility identified in the package documentation. |
| `append-only storage` | Component responsibility identified in the package documentation. |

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

Node.js, JavaScript, NDJSON, HTTP API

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

### Ingestão

- `POST /logs` — ingere uma entrada estruturada (`level`, `service`, `message`, ...).
- `POST /logs/parse` — ingere texto bruto (`{ "text": "..." }` ou `{ "lines": [...] }`)
  com **detecção automática de formato** por linha: JSON por linha, syslog
  RFC3164/RFC5424 e Apache/Nginx (combined/common log format). Os campos
  estruturados extraídos (host, status, priority, etc.) vão para `metadata`.
- `GET /logs` — filtra por `service`, `level`, `traceId`, `search` e `limit`.

### Busca (Query DSL)

- `GET /logs/search?q=...` — sintaxe tipo
  `campo:valor AND outro:valor OR "frase exata"`, com:
  - wildcards (`*`, `?`) em valores de campo: `service:api-*`
  - faixas de tempo: `timestamp:[2024-01-01T00:00:00Z TO 2024-01-02T00:00:00Z]`
  - negação: `-level:debug`
  - campos suportados: `message`, `level`, `service`, `traceId`, `timestamp`,
    `metadata.<chave>`

### Filtros salvos

- `POST /saved-queries` `{ "name": "erros-api", "query": "service:api AND level:error" }`
- `GET /saved-queries` — lista queries salvas
- `GET /saved-queries/:name/run` — executa uma query salva sobre os logs armazenados
- `DELETE /saved-queries/:id`

### Alertas locais

- `POST /alerts` — cria uma regra: `pattern` (regex ou substring) +
  `threshold` de ocorrências dentro de uma janela (`windowMs`). Ao bater o
  threshold, dispara notificação local: `webhook` genérico, `file` (append
  NDJSON) ou `console`.
- `GET /alerts` — lista regras.
- `DELETE /alerts/:id` — remove regra.

### Rotação e compactação

- `POST /rotate` — força verificação de idade/tamanho do arquivo ativo de
  logs; se exceder os limites, rotaciona e compacta com `gzip` (via
  `node:zlib`) para o diretório `archive/`, removendo arquivos compactados
  excedentes conforme `maxArchives`. Também é executado automaticamente após
  cada ingestão.

O formato em disco pode ser enviado depois a Loki, OpenSearch ou
armazenamento frio.


---

<div align="center">

### SwissKnife Log Aggregator

*Component documentation*

</div>
