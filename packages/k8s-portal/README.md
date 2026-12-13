<div align="center">

[English](README.md) · [Português](README_PT.md) · [Español](README_ES.md)

# SwissKnife Kubernetes Namespace Portal

![Stack](https://img.shields.io/badge/Stack-Node.js-005CA5?style=for-the-badge)

*API for requesting, approving, and applying Kubernetes namespaces with ResourceQuota and NetworkPolicy. Admin approval uses a bearer token; application can be delegated to kubectl or returned for GitOps review.*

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

API for requesting, approving, and applying Kubernetes namespaces with ResourceQuota and NetworkPolicy. Admin approval uses a bearer token; application can be delegated to kubectl or returned for GitOps review.

### Source README introduction

<details>
<summary>Original project notes</summary>

#### Original README introduction: k8s-portal

API para solicitar, aprovar e aplicar namespaces com `ResourceQuota`. Aprovação
exige `Authorization: Bearer $ADMIN_TOKEN`. `{"apply":true}` executa `kubectl`
usando o contexto ativo; sem isso retorna o manifesto para GitOps/revisão.

</details>


### 🎯 System Objectives

| Objective | Description |
|---|---|
| Component scope | API for requesting, approving, and applying Kubernetes namespaces with ResourceQuota and NetworkPolicy. Admin approval uses a bearer token; application can be delegated to kubectl or returned for GitOps review. |
| Integration | Uses the package interfaces and dependencies documented by this component. |

</details>


## 🏗️ System Architecture

<details>
<summary>Click to expand / collapse this section</summary>

The component follows its package boundary and integrates with the parent repository through documented dependencies and contracts.

### Module Diagram

```mermaid
flowchart TB
  Caller["User or caller"] --> Component["SwissKnife Kubernetes Namespace Portal"]
  Component --> Core["Namespace templates"]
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
<tr><td>Application</td><td>Node.js, JavaScript, Kubernetes manifests, kubectl</td><td>See package manifest</td><td>Run this component</td></tr>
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
SwissKnifeJS/packages/k8s-portal/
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
| `Namespace templates` | Component responsibility identified in the package documentation. |
| `approval flow` | Component responsibility identified in the package documentation. |
| `quota and policy manifest generation` | Component responsibility identified in the package documentation. |
| `optional kubectl apply` | Component responsibility identified in the package documentation. |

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

Node.js, JavaScript, Kubernetes manifests, kubectl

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

### Templates de namespace

`POST /templates` cria um template reutilizável (`name`, `defaultCpu`,
`defaultLimitsCpu`, `defaultMemory`, `defaultLimitsMemory`, `requiredLabels`,
`networkPolicies`). `POST /templates/:id/namespaces` gera o manifesto
(Namespace + ResourceQuota + NetworkPolicy) a partir do template, recebendo
`{ name, owner, team, cpu?, memory?, limitsCpu?, limitsMemory?, labels? }`.

As labels do namespace gerado são sempre prefixadas com `portal.swissknife/`
(ex.: `portal.swissknife/team`, `portal.swissknife/owner`). Ao declarar
`requiredLabels` em um template você pode usar tanto a forma curta (`"team"`)
quanto a forma já prefixada (`"portal.swissknife/team"`) — ambas são aceitas
e validadas contra as mesmas labels geradas.

### Validação de políticas

`POST /policies/validate` recebe `{ manifest, requiredLabels? }` e retorna as
violações encontradas (labels obrigatórias ausentes, `privileged: true`,
containers sem `requests`/`limits`).

### Auditoria

`GET /audit` lista o log local (append-only) de ações realizadas no portal
(criação/aprovação/rejeição/aplicação de namespaces, criação de templates
etc.), com filtros por `actor`, `action`, `target` e `since`.

### Relatório de uso de recursos

`POST /usage` registra uma amostra de uso (`namespace`, `cpu`, `memory`) e
`GET /reports/usage?format=json|csv` agrega o uso mais recente por namespace
contra a quota aplicada, retornando percentual de utilização.


---

<div align="center">

### SwissKnife Kubernetes Namespace Portal

*Component documentation*

</div>
