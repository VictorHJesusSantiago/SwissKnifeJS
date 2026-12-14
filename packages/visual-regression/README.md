<div align="center">

[English](README.md) · [Português](README_PT.md) · [Español](README_ES.md)

# SwissKnife Visual Regression CLI

![Stack](https://img.shields.io/badge/Stack-Node.js-005CA5?style=for-the-badge)

*PNG comparison CLI that applies color and changed-pixel thresholds, writes a highlighted diff image, and returns a failure status for regressions. It can approve baselines and generate HTML reports.*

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

PNG comparison CLI that applies color and changed-pixel thresholds, writes a highlighted diff image, and returns a failure status for regressions. It can approve baselines and generate HTML reports.

### Source README introduction

<details>
<summary>Original project notes</summary>

#### Original README introduction: visual-regression

Compara PNGs pixel a pixel, aceita limiar de cor e proporção máxima de mudança,
gera uma imagem diff destacada e encerra com código 1 em regressões.

</details>


### 🎯 System Objectives

| Objective | Description |
|---|---|
| Component scope | PNG comparison CLI that applies color and changed-pixel thresholds, writes a highlighted diff image, and returns a failure status for regressions. It can approve baselines and generate HTML reports. |
| Integration | Uses the package interfaces and dependencies documented by this component. |

</details>


## 🏗️ System Architecture

<details>
<summary>Click to expand / collapse this section</summary>

The component follows its package boundary and integrates with the parent repository through documented dependencies and contracts.

### Module Diagram

```mermaid
flowchart TB
  Caller["User or caller"] --> Component["SwissKnife Visual Regression CLI"]
  Component --> Core["Pixel comparison"]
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
<tr><td>Application</td><td>Node.js, JavaScript, PNG image comparison</td><td>See package manifest</td><td>Run this component</td></tr>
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
SwissKnifeJS/packages/visual-regression/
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
| `Pixel comparison` | Component responsibility identified in the package documentation. |
| `thresholds and regions` | Component responsibility identified in the package documentation. |
| `diff image` | Component responsibility identified in the package documentation. |
| `baseline approval` | Component responsibility identified in the package documentation. |
| `HTML report` | Component responsibility identified in the package documentation. |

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

Node.js, JavaScript, PNG image comparison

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

### CLI

```
visual-regression compare <baseline.png> <actual.png> [--diff diff.png] [--threshold .1] [--max-ratio 0]
  [--regions regions.json] [--viewports "desktop:1440x900,mobile:375x667"]

visual-regression approve <manifest.json> [--threshold .1] [--max-ratio 0]

visual-regression report <manifest.json> [--out visual-report.html] [--threshold .1] [--max-ratio 0]
```

`manifest.json` é um array de `{ "name", "baseline", "actual", "diff"? }`.

`regions.json` é um array de regiões `{ x, y, width, height, ignore?, threshold? }` para
ignorar áreas dinâmicas (relógios, ads) ou aplicar um limiar de diferença próprio a uma
sub-área da imagem.

### Módulos

- `regionTolerance.ts` — tolerância de diferença por região retangular (ignorar ou ajustar threshold).
- `interactiveApproval.ts` — aprovação/rejeição de baseline via CLI interativa (readline nativo).
- `htmlReport.ts` — relatório HTML autocontido com baseline/atual/diff embutidos em base64.
- `viewports.ts` — múltiplos viewports no mesmo teste, com baselines organizadas por viewport.


---

<div align="center">

### SwissKnife Visual Regression CLI

*Component documentation*

</div>
