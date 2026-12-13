<div align="center">

**🌐 Choose Language / Selecione o Idioma / Elija el Idioma**

[![🇺🇸 English](https://img.shields.io/badge/🇺🇸%20English-Current-005CA5?style=for-the-badge)](README.md)&nbsp;&nbsp;&nbsp;[![🇧🇷 Português](https://img.shields.io/badge/🇧🇷%20Português-README__PT.md-009C3B?style=for-the-badge)](README_PT.md)&nbsp;&nbsp;&nbsp;[![🇪🇸 Español](https://img.shields.io/badge/🇪🇸%20Español-README__ES.md-C60B1E?style=for-the-badge)](README_ES.md)

</div>

---

<div align="center">

```
███████╗██╗    ██╗██╗███████╗███████╗    ██╗    ██╗██╗██████╗
██╔════╝██║    ██║██║██╔════╝██╔════╝    ██║    ██║██║██╔══██╗
███████╗██║ █╗ ██║██║███████╗███████╗    ██║ █╗ ██║██║██████╔╝
╚════██║██║███╗██║██║╚════██║╚════██║    ██║███╗██║██║██╔══██╗
███████║╚███╔███╔╝██║███████║███████║    ╚███╔███╔╝██║██║  ██║
╚══════╝ ╚══╝╚══╝ ╚═╝╚══════╝╚══════╝     ╚══╝╚══╝ ╚═╝╚═╝  ╚═╝
      JS — DevOps & productivity toolkit (TypeScript / Node.js)
```

---

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/Node-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Monorepo](https://img.shields.io/badge/Monorepo-npm%20Workspaces-7B2CBF?style=for-the-badge)]()
[![License](https://img.shields.io/badge/License-Educational-8B5CF6?style=for-the-badge)]()
[![Status](https://img.shields.io/badge/Status-Production--Ready-10B981?style=for-the-badge&logo=checkmarx&logoColor=white)]()

<br/>

> **A monorepo of DevOps & productivity tools written in TypeScript/Node.js** —
> uptime & TLS, bots, IDE extensions, multi-cloud CLI, Kubernetes, OpenAPI,
> testing and observability.

<br/>

![Packages](https://img.shields.io/badge/Packages-16-10B981?style=flat-square)
![TS Files](https://img.shields.io/badge/TS%20Files-111-3178C6?style=flat-square)
![Tests](https://img.shields.io/badge/Test%20Files-32-6E9F18?style=flat-square)
![Runtime](https://img.shields.io/badge/Runtime-Node%2022%2B-339933?style=flat-square)

</div>

---

## 📑 Table of Contents

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

<table>
<tr>
<td valign="top" width="50%">

**🏗️ System**
- [Overview](#-overview)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Design Patterns](#-design-patterns-applied)
- [Project Structure](#-project-structure)

**📦 Modules**
- [Monitoring & Bots](#-monitoring--bots)
- [IDEs, Cloud & Kubernetes](#-ides-cloud--kubernetes)
- [OpenAPI & Testing](#-openapi--testing)
- [Retro & Observability](#-retro--observability)

</td>
<td valign="top" width="50%">

**💼 Business**
- [Business Rules](#-business-rules)
- [Functional Requirements](#-functional-requirements)
- [Non-Functional Requirements](#-non-functional-requirements)

**📐 Design**
- [Data Model](#-data-model)
- [System Flows](#-system-flows)

**🔐 Security & Ops**
- [Security](#-security)
- [Installation & Execution](#-installation--execution)
- [Automated Tests](#-automated-tests)
- [Metrics & Monitoring](#-metrics--monitoring)
- [Known Limitations](#-known-limitations)

</td>
</tr>
</table>

---

</details>

## 🌟 Overview

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

**SwissKnifeJS** is an **npm-workspaces monorepo** of **16 TypeScript/Node.js packages** covering DevOps and productivity: uptime & TLS monitoring (`uptime-ssl`), Slack/Teams FAQ bots (`faq-bot`), VS Code extension (`vscode-productivity`), an Electron snippet manager (`snippet-manager`), distributed network tests (`network-test`), a multi-cloud CLI for AWS/Azure/GCP (`multicloud-cli`), a Kubernetes self-service portal (`k8s-portal`), OpenAPI mocking/documentation (`openapi-mock`, `openapi-docgen`), contract testing (`contract-tester`), Playwright flakiness history (`e2e-flakiness`), PNG visual regression (`visual-regression`), Jira/Azure DevOps sprint retro chats (`sprint-retro`) and a lightweight log aggregator (`log-aggregator`).

The workspace root adds `core` (shared helpers) and `cli` (unified entry point).

> 🧰 **Core tenet:** local, transparent storage; JSON + env config; HTTP APIs with no external infra; input validation and graceful shutdown; small components importable as libraries.

### 🎯 System Objectives

| Objective | Description |
|-----------|-------------|
| 📊 **Monitor** | Uptime, latency, TLS certificate expiry |
| 🤖 **Automate** | FAQ triage bots via Slack/Teams webhooks |
| ☁️ **Cloud** | Unified AWS / Azure / GCP interface |
| 📚 **OpenAPI** | Mock, validate and document APIs |
| ✅ **Test** | Contract + e2e + visual regression testing |
| 📉 **Observability** | Log aggregation and analytics |

---

</details>

## 🏗️ System Architecture

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

### Monorepo Structure

```mermaid
flowchart TB
    subgraph WS["📦  npm WORKSAPCES (packages/*)"]
        CORE["core (shared)"]
        CLI["cli (entry)"]
        TOOLS["14 tool packages"]
    end
    ROOT["🏠  Root: tsconfig / vitest / eslint / scripts"]
    WS --> ROOT
    ROOT --> BUILD["tsc build"]
    ROOT --> TEST["vitest"]
    style WS fill:#1e3a5f,color:#fff,stroke:#4a90d9
    style ROOT fill:#7B2CBF,color:#fff
    style BUILD fill:#1a3a1a,color:#fff,stroke:#4caf50
    style TEST fill:#1a3a1a,color:#fff,stroke:#4caf50
```

### Tool Categories

```mermaid
flowchart LR
    subgraph apps["Apps/Bots"]
        A1[uptime-ssl] A2[faq-bot] A3[log-aggregator]
    end
    subgraph cloud["Cloud/K8s"]
        B1[multicloud-cli] B2[k8s-portal]
    end
    subgraph api["API/Testing"]
        C1[openapi-mock] C2[openapi-docgen] C3[contract-tester]
    end
    subgraph dev["Dev Experience"]
        D1[e2e-flakiness] D2[visual-regression] D3[snippet-manager]
    end
    CORE[core] --> CLI[cli]
```

---

</details>

## 🛠️ Technology Stack

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **🧠 Language** | TypeScript | 5.8 | All packages |
| **🖥️ Runtime** | Node.js | 22+ | Execution |
| **📦 Build** | `tsc` + npm workspaces | — | Monorepo build |
| **🧪 Tests** | Vitest | 3.x | Unit/integration tests |
| **🗄️ Config** | JSON + env vars | — | Tool configuration |
| **🧰 Storage** | Local files | — | Transparent local store |
| **🛠️ Extras** | Playwright, Electron, ws, yaml, pngjs, faker | — | Tool-specific deps |

---

</details>

## 🎨 Design Patterns Applied

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

| Pattern | Where | Rationale |
|---------|-------|-----------|
| 📦 **Monorepo / workspace** | npm workspaces | Share tooling & deps across packages |
| 🧩 **Library components** | `core` + packages | Small importable modules |
| ⚙️ **Graceful shutdown** | Servers/bots | Clean lifecycle handling |
| ✅ **Input validation** | All CLIs/APIs | Guard against malformed input |
| 🔌 **Adapter (cloud)** | `multicloud-cli` | Unified AWS/Azure/GCP interface |
| 🛡️ **Transparent storage** | Local JSON/files | No external infra dependence |

---

</details>

## 📁 Project Structure

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

```
SwissKnifeJS/
│
├── 📄 package.json               # workspaces + scripts
├── 📄 tsconfig.json / vitest.config.ts / eslint.config.js
├── 📂 packages/
│   ├── 📂 core/                  # shared helpers
│   ├── 📂 cli/                   # unified CLI entry
│   ├── 📂 uptime-ssl/            # HTTP + TLS monitoring
│   ├── 📂 faq-bot/               # Slack/Teams FAQ bot
│   ├── 📂 vscode-productivity/   # VS Code extension
│   ├── 📂 snippet-manager/       # Electron snippet manager
│   ├── 📂 network-test/          # distributed network tests
│   ├── 📂 multicloud-cli/        # AWS/Azure/GCP CLI
│   ├── 📂 k8s-portal/            # Kubernetes self-service API
│   ├── 📂 openapi-mock/          # OpenAPI mock server
│   ├── 📂 openapi-docgen/        # OpenAPI validator/docs
│   ├── 📂 contract-tester/       # HTTP contract tests
│   ├── 📂 e2e-flakiness/         # Playwright + flakiness
│   ├── 📂 visual-regression/     # PNG screenshot diff
│   ├── 📂 sprint-retro/          # Jira/Azure retro
│   └── 📂 log-aggregator/        # log ingest + search
├── 📂 tests/                     # 32 Vitest test files
├── 📂 docs/ / examples/ / deploy/ / coverage/
│
├── 📄 README.md                  # 🇺🇸 English (primary)
├── 📄 README_PT.md               # 🇧🇷 Português
└── 📄 README_ES.md               # 🇪🇸 Español
```

---

</details>

## 📦 System Modules

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

### 📊 Monitoring & Bots

`uptime-ssl` monitors HTTP, latency and TLS certificate validity; `faq-bot` triages FAQ via Slack/Teams webhooks.

### 🖥️ IDEs, Cloud & Kubernetes

`vscode-productivity` adds focus/notes/status to VS Code; `snippet-manager` is an Electron desktop snippet tool; `multicloud-cli` unifies AWS/Azure/GCP; `k8s-portal` is a Kubernetes self-service API.

### 📚 OpenAPI & Testing

`openapi-mock`, `openapi-docgen` and `contract-tester` cover mocking, validating/rendering docs and HTTP contract tests from OpenAPI documents; `e2e-flakiness` and `visual-regression` add Playwright history and PNG screenshot diffing.

### 📉 Retro & Observability

`sprint-retro` produces automated Jira/Azure DevOps retrospectives; `log-aggregator` ingests and searches logs via a lightweight HTTP API.

---

</details>

## 💼 Business Rules

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

| # | Rule | Enforcement |
|---|------|-------------|
| BR-01 | Every CLI validates its input | Per-package input guards |
| BR-02 | Storage is local and transparent | JSON/files, no external infra |
| BR-03 | Config is JSON + environment variables | Uniform config handling |
| BR-04 | Servers shut down gracefully | Signal handling in bot/server packages |
| BR-05 | Components are importable as libraries | Modular `core` + package exports |
| BR-06 | Multi-cloud has one common interface | `multicloud-cli` adapters |

---

</details>

## ✅ Functional Requirements

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| **RF-01** | Uptime + latency + TLS monitoring | 🔴 High | ✅ Implemented |
| **RF-02** | Slack/Teams FAQ bot | 🟡 Medium | ✅ Implemented |
| **RF-03** | VS Code + Electron productivity tools | 🟡 Medium | ✅ Implemented |
| **RF-04** | Unified multi-cloud CLI | 🟡 Medium | ✅ Implemented |
| **RF-05** | Kubernetes self-service portal | 🟡 Medium | ✅ Implemented |
| **RF-06** | OpenAPI mock / docgen / contract tests | 🔴 High | ✅ Implemented |
| **RF-07** | e2e flakiness + visual regression | 🟢 Low | ✅ Implemented |
| **RF-08** | Log aggregation + sprint retro | 🟢 Low | ✅ Implemented |

---

</details>

## ⚡ Non-Functional Requirements

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

| ID | Category | Requirement | Target |
|----|----------|-------------|--------|
| **RNF-01** | 🧰 Portability | Node 22+, works anywhere | No external infra |
| **RNF-02** | ✅ Correctness | Unit + integration coverage | 32 Vitest test files |
| **RNF-03** | 🧩 Modularity | Small importable packages | 16 workspace packages |
| **RNF-04** | 🔒 Robustness | Input validation + graceful shutdown | Tool guards + signals |
| **RNF-05** | 🔧 Tooling | Lint + typecheck clean | ESLint + `tsc --noEmit` |

---

</details>

## 🗄️ Data Model

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

> [!NOTE]
> Each tool keeps its own lightweight local storage (JSON/files); no central database is required.

| Entity | Attributes |
|--------|-----------|
| 📡 UptimeCheck | url, latency, status, certExpiry |
| 💬 FAQEntry | question, answer, tags |
| 🧾 Snippet | id, name, content, language |
| 📜 OpenAPI | spec, endpoints, schemas |
| 📈 RetroReport | sprint, team, themes, actions |
| 📝 LogEntry | level, message, timestamp, source |

---

</details>

## 🔄 System Flows

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

### Uptime Monitoring Flow

```mermaid
flowchart LR
    A([Targets]) --> B[HTTP check]
    B --> C{Reachable?}
    C -- No --> D[Alert]
    C -- Yes --> E[Measure latency]
    E --> F{TLS valid?}
    F -- No --> G[Warn on expiry]
    F -- Yes --> H[Store result]
    style C fill:#1565C0,color:#fff
    style F fill:#1565C0,color:#fff
```

### FAQ Bot Flow

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 User
    participant WB as Webhook (Slack/Teams)
    participant B as faq-bot
    U->>WB: message
    WB->>B: POST webhook
    B->>B: match FAQ / triage
    B-->>WB: reply
    WB-->>U: response
```

---

</details>

## 🔐 Security

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

### Implemented Controls

| Control | Implementation | Effect |
|---------|---------------|--------|
| ✅ **Input validation** | Per-package guards | Block malformed input |
| 🔒 **Local first** | Transparent local storage | No external exposure |
| 🔏 **Env-based secrets** | Cloud/API credentials via env | No hardcoded secrets |
| 🧹 **Graceful shutdown** | Signal handling | Clean termination |

### Known Security Notes

> [!WARNING]
> The suite favors local transparency over server hardening; production deployments should follow each tool's own env/secrets documentation.

| Limitation | Risk | Mitigation path |
|------------|------|-----------------|
| 🌐 **Cloud SDK breadth** | Multi-cloud adapters vary | Follow per-cloud docs |
| 📡 **Webhook trust** | Bots accept webhook input | Validate + rate-limit |
| 🧠 **Local storage** | Not distributed-safe | Add redundancy if needed |

---

</details>

## 🚀 Installation & Execution

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

### Prerequisites

```bash
node --version    # Node 22+
npm --version
```

### Install, Build & Test

```bash
npm install
npm run build          # tsc build all
npm test               # vitest run tests
npm run typecheck      # tsc --noEmit
npm run lint           # eslint
```

### Use the tools

```bash
npm run swissknife -- ...            # unified CLI
npm run uptime -- ...                # uptime-ssl
npm run faq-bot                      # start FAQ bot
npm run k8s-portal                   # start K8s portal
npm run openapi-mock -- <spec>       # mock server
```

> See `docs/quickstart.md` and each package README for specifics.

---

</details>

## 🧪 Automated Tests

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

### Test Files (32 in `tests/`)

Tests are written with **Vitest** (`vitest run tests`, `--coverage` for coverage). Coverage reports land in `coverage/`.

| Area | Covers |
|------|--------|
| Monitoring | uptime-ssl checks |
| Bots | faq-bot matching |
| OpenAPI | mock, docgen, contract |
| Cloud/K8s | multicloud, k8s-portal |
| Testing tools | flakiness, visual-regression |
| Observability | log-aggregator |

```bash
npm test
npm run coverage
```

---

</details>

## 📊 Metrics & Monitoring

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

| Metric | Value |
|--------|-------|
| Packages | 16 |
| TypeScript files (packages) | 111 |
| Vitest test files | 32 |
| Runtime | Node 22+ |
| Test runner | Vitest 3 |
| Linter | ESLint 9 |

### Tooling

```bash
npm run typecheck
npm run lint
```

---

</details>

## ⚠️ Known Limitations

<details>
<summary>▶️ <strong>Click to expand / collapse this section</strong></summary>

> [!IMPORTANT]
> A broad engineering playground — each tool is self-contained; depth varies by package.

| Category | Issue | Status |
|----------|-------|--------|
| 🌐 **Cloud breadth** | Adapters may not cover every service | ⚠️ Open — per-service depth |
| 🧠 **Local storage** | Not clustered/durable by default | ⚠️ Open — optional DB |
| 📡 **Bot capability** | FAQ matching is triage-level | ⚠️ Open — NLP expansion |
| 🧪 **Coverage spread** | 32 test files across many packages | ⚠️ Open — deepen per tool |

</details>

---

<div align="center">

---

### SwissKnifeJS

*DevOps & productivity tools — 16 TypeScript packages, one workspace.*

[![TypeScript](https://img.shields.io/badge/Written%20in-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/Runtime-Node%2022%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Vitest](https://img.shields.io/badge/Tested%20with-Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)

<br/>

```
"Small tools, local storage, no external infra — from terminal to IDE."
```

</div>
