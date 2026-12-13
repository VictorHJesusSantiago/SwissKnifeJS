<div align="center">

**🌐 Choose Language / Selecione o Idioma / Elija el Idioma**

[![🇺🇸 English](https://img.shields.io/badge/🇺🇸%20English-README.md-005CA5?style=for-the-badge)](README.md)&nbsp;&nbsp;&nbsp;[![🇧🇷 Português](https://img.shields.io/badge/🇧🇷%20Português-README__PT.md-009C3B?style=for-the-badge)](README_PT.md)&nbsp;&nbsp;&nbsp;[![🇪🇸 Español](https://img.shields.io/badge/🇪🇸%20Español-Actual-C60B1E?style=for-the-badge)](README_ES.md)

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
      JS — Kit de herramientas DevOps & productividad (TypeScript / Node.js)
```

---

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/Node-20%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Vitest](https://img.shields.io/badge/Pruebas-Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Monorepo](https://img.shields.io/badge/Monorepo-npm%20Workspaces-7B2CBF?style=for-the-badge)]()
[![Licencia](https://img.shields.io/badge/Licencia-Educativa-8B5CF6?style=for-the-badge)]()
[![Estado](https://img.shields.io/badge/Estado-Producción--Ready-10B981?style=for-the-badge&logo=checkmarx&logoColor=white)]()

<br/>

> **Un monorepo de herramientas DevOps & productividad escritas en TypeScript/Node.js** —
> monitoreo de uptime & TLS, bots, extensiones de IDE, CLI multi-cloud, Kubernetes,
> OpenAPI, testing y observabilidad.

<br/>

![Paquetes](https://img.shields.io/badge/Paquetes-16-10B981?style=flat-square)
![Archivos TS](https://img.shields.io/badge/Archivos%20TS-111-3178C6?style=flat-square)
![Pruebas](https://img.shields.io/badge/Archivos%20de%20Prueba-32-6E9F18?style=flat-square)
![Runtime](https://img.shields.io/badge/Runtime-Node%2020%2B-339933?style=flat-square)

</div>

---

## 📑 Tabla de Contenidos

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

<table>
<tr>
<td valign="top" width="50%">

**🏗️ Sistema**
- [Resumen](#-resumen)
- [Arquitectura del Sistema](#️-arquitectura-del-sistema)
- [Stack Tecnológico](#️-stack-tecnológico)
- [Patrones de Diseño](#-patrones-de-diseño-aplicados)
- [Estructura del Proyecto](#-estructura-del-proyecto)

**📦 Módulos**
- [Monitoreo & Bots](#-monitoreo--bots)
- [IDEs, Cloud & Kubernetes](#-ides-cloud--kubernetes)
- [OpenAPI & Pruebas](#-openapi--pruebas)
- [Retro & Observabilidad](#-retro--observabilidad)

</td>
<td valign="top" width="50%">

**💼 Negocio**
- [Reglas de Negocio](#-reglas-de-negocio)
- [Requisitos Funcionales](#-requisitos-funcionales)
- [Requisitos No Funcionales](#-requisitos-no-funcionales)

**📐 Diseño**
- [Modelo de Datos](#️-modelo-de-datos)
- [Flujos del Sistema](#-flujos-del-sistema)

**🔐 Seguridad & Operación**
- [Seguridad](#-seguridad)
- [Instalación & Ejecución](#-instalación--ejecución)
- [Pruebas Automatizadas](#-pruebas-automatizadas)
- [Métricas & Monitoreo](#-métricas--monitoreo)
- [Limitaciones Conocidas](#️-limitaciones-conocidas)

</td>
</tr>
</table>

---

</details>

## 🌟 Visión General

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

Esta sección resume el propósito y los flujos del proyecto. Consulte también las descripciones de módulos existentes en este README.

</details>


---

<div align="center">

---

### SwissKnifeJS

*Herramientas DevOps & productividad — 16 paquetes TypeScript, un workspace.*

[![TypeScript](https://img.shields.io/badge/Escrito%20en-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/Runtime-Node%2020%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Vitest](https://img.shields.io/badge/Probado%20con-Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)

<br/>

```
"Herramientas pequeñas, almacenamiento local, sin infra externa — del terminal a la IDE."
```

</div>
## 🏗️ Arquitectura del Sistema

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

### Estructura del Monorepo

```mermaid
flowchart TB
    subgraph WS["📦  WORKSPACES npm (packages/*)"]
        CORE["core (compartido)"]
        CLI["cli (entrada)"]
        TOOLS["14 paquetes de herramientas"]
    end
    ROOT["🏠  Raíz: tsconfig / vitest / eslint / scripts"]
    WS --> ROOT
    ROOT --> BUILD["build tsc"]
    ROOT --> TEST["vitest"]
    style WS fill:#1e3a5f,color:#fff,stroke:#4a90d9
    style ROOT fill:#7B2CBF,color:#fff
    style BUILD fill:#1a3a1a,color:#fff,stroke:#4caf50
    style TEST fill:#1a3a1a,color:#fff,stroke:#4caf50
```

### Categorías de Herramientas

```mermaid
flowchart LR
    subgraph apps["Apps/Bots"]
        A1[uptime-ssl] A2[faq-bot] A3[log-aggregator]
    end
    subgraph cloud["Cloud/K8s"]
        B1[multicloud-cli] B2[k8s-portal]
    end
    subgraph api["API/Pruebas"]
        C1[openapi-mock] C2[openapi-docgen] C3[contract-tester]
    end
    subgraph dev["Experiencia Dev"]
        D1[e2e-flakiness] D2[visual-regression] D3[snippet-manager]
    end
    CORE[core] --> CLI[cli]
```

---

</details>

## 🛠️ Stack Tecnológico

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

| Capa | Tecnología | Versión | Propósito |
|------|-----------|---------|-----------|
| **🧠 Lenguaje** | TypeScript | 5.8 | Todos los paquetes |
| **🖥️ Runtime** | Node.js | 20+ | Ejecución |
| **📦 Build** | `tsc` + npm workspaces | — | Build del monorepo |
| **🧪 Pruebas** | Vitest | 3.x | Pruebas unitarias/integración |
| **🗄️ Config** | JSON + variables de entorno | — | Configuración de las herramientas |
| **🧰 Almacenamiento** | Archivos locales | — | Store local transparente |
| **🛠️ Extras** | Playwright, Electron, ws, yaml, pngjs, faker | — | Deps específicas |

---

</details>

## 🎨 Patrones de Diseño Aplicados

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

| Patrón | Dónde | Justificación |
|--------|-------|---------------|
| 📦 **Monorepo / workspace** | npm workspaces | Compartir herramientas & deps entre paquetes |
| 🧩 **Componentes biblioteca** | `core` + paquetes | Módulos pequeños importables |
| ⚙️ **Cierre ordenado** | Servidores/bots | Ciclo de vida limpio |
| ✅ **Validación de entrada** | Todas las CLIs/APIs | Proteger contra entrada inválida |
| 🔌 **Adapter (cloud)** | `multicloud-cli` | Interfaz unificada AWS/Azure/GCP |
| 🛡️ **Almacenamiento transparente** | JSON/archivos locales | Sin dependencia de infra externa |

---

</details>

## 📁 Estructura del Proyecto

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

```
SwissKnifeJS/
│
├── 📄 package.json               # workspaces + scripts
├── 📄 tsconfig.json / vitest.config.ts / eslint.config.js
├── 📂 packages/
│   ├── 📂 core/                  # helpers compartidos
│   ├── 📂 cli/                   # entrada CLI unificada
│   ├── 📂 uptime-ssl/            # monitoreo HTTP + TLS
│   ├── 📂 faq-bot/               # bot FAQ Slack/Teams
│   ├── 📂 vscode-productivity/   # extensión VS Code
│   ├── 📂 snippet-manager/       # gestor de snippets Electron
│   ├── 📂 network-test/          # pruebas de red distribuidas
│   ├── 📂 multicloud-cli/        # CLI AWS/Azure/GCP
│   ├── 📂 k8s-portal/            # API self-service Kubernetes
│   ├── 📂 openapi-mock/          # mock server OpenAPI
│   ├── 📂 openapi-docgen/        # validador/docs OpenAPI
│   ├── 📂 contract-tester/       # pruebas de contrato HTTP
│   ├── 📂 e2e-flakiness/         # Playwright + flakiness
│   ├── 📂 visual-regression/     # diff de capturas PNG
│   ├── 📂 sprint-retro/          # retro Jira/Azure
│   └── 📂 log-aggregator/        # ingesta + búsqueda de logs
├── 📂 tests/                     # 32 archivos de prueba Vitest
├── 📂 docs/ / examples/ / deploy/ / coverage/
│
├── 📄 README.md                  # 🇺🇸 Inglés (principal)
├── 📄 README_PT.md               # 🇧🇷 Portugués
└── 📄 README_ES.md               # 🇪🇸 Español
```

---

</details>

## 📦 Módulos del Sistema

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

### 📊 Monitoreo & Bots

`uptime-ssl` monitorea HTTP, latencia y validez de certificado TLS; `faq-bot` hace triaje de FAQ vía webhooks Slack/Teams.

### 🖥️ IDEs, Cloud & Kubernetes

`vscode-productivity` añade foco/notas/estado a VS Code; `snippet-manager` es un gestor de snippets en Electron; `multicloud-cli` unifica AWS/Azure/GCP; `k8s-portal` es una API self-service de Kubernetes.

### 📚 OpenAPI & Pruebas

`openapi-mock`, `openapi-docgen` y `contract-tester` cubren mock, validación/renderizado de docs y pruebas de contrato HTTP a partir de documentos OpenAPI; `e2e-flakiness` y `visual-regression` añaden historial de Playwright y diff de capturas PNG.

### 📉 Retro & Observabilidad

`sprint-retro` produce retrospectivas automáticas de Jira/Azure DevOps; `log-aggregator` ingiere y busca logs vía una API HTTP ligera.

---

</details>

## 💼 Reglas de Negocio

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

| # | Regla | Aplicación |
|---|-------|------------|
| RN-01 | Toda CLI valida su entrada | Guards de entrada por paquete |
| RN-02 | El almacenamiento es local y transparente | JSON/archivos, sin infra externa |
| RN-03 | La configuración es JSON + variables de entorno | Manejo de config uniforme |
| RN-04 | Los servidores se cierran ordenadamente | Manejo de señales en bots/servidores |
| RN-05 | Los componentes son importables como biblioteca | `core` modular + exports por paquete |
| RN-06 | Multi-cloud tiene una interfaz común | Adapters del `multicloud-cli` |

---

</details>

## ✅ Requisitos Funcionales

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

| ID | Requisito | Prioridad | Estado |
|----|-----------|-----------|--------|
| **RF-01** | Monitoreo de uptime + latencia + TLS | 🔴 Alta | ✅ Implementado |
| **RF-02** | Bot de FAQ Slack/Teams | 🟡 Media | ✅ Implementado |
| **RF-03** | Herramientas VS Code + Electron | 🟡 Media | ✅ Implementado |
| **RF-04** | CLI multi-cloud unificada | 🟡 Media | ✅ Implementado |
| **RF-05** | Portal self-service Kubernetes | 🟡 Media | ✅ Implementado |
| **RF-06** | OpenAPI mock / docgen / pruebas de contrato | 🔴 Alta | ✅ Implementado |
| **RF-07** | Flakiness e2e + regresión visual | 🟢 Baja | ✅ Implementado |
| **RF-08** | Agregación de logs + retro de sprint | 🟢 Baja | ✅ Implementado |

---

</details>

## ⚡ Requisitos No Funcionales

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

| ID | Categoría | Requisito | Meta |
|----|-----------|-----------|------|
| **RNF-01** | 🧰 Portabilidad | Node 20+, corre en cualquier lugar | Sin infra externa |
| **RNF-02** | ✅ Corrección | Cobertura de pruebas unitarias + integración | 32 archivos de prueba Vitest |
| **RNF-03** | 🧩 Modularidad | Paquetes pequeños importables | 16 paquetes de workspace |
| **RNF-04** | 🔒 Robustez | Validación de entrada + cierre ordenado | Guards + señales |
| **RNF-05** | 🔧 Tooling | Lint y typecheck limpios | ESLint + `tsc --noEmit` |

---

</details>

## 🗄️ Modelo de Datos

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

> [!NOTE]
> Cada herramienta mantiene su propio almacenamiento local ligero (JSON/archivos); no se requiere ninguna base de datos central.

| Entidad | Atributos |
|---------|-----------|
| 📡 UptimeCheck | url, latencia, estado, certExpiry |
| 💬 FAQEntry | pregunta, respuesta, tags |
| 🧾 Snippet | id, nombre, contenido, lenguaje |
| 📜 OpenAPI | spec, endpoints, schemas |
| 📈 RetroReport | sprint, equipo, temas, acciones |
| 📝 LogEntry | nivel, mensaje, timestamp, fuente |

---

</details>

## 🔄 Flujos del Sistema

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

### Flujo de Monitoreo de Uptime

```mermaid
flowchart LR
    A([Targets]) --> B[Verificación HTTP]
    B --> C{¿Alcanzable?}
    C -- No --> D[Alerta]
    C -- Sí --> E[Medir latencia]
    E --> F{¿TLS válido?}
    F -- No --> G[Avisar expiración]
    F -- Sí --> H[Almacenar resultado]
    style C fill:#1565C0,color:#fff
    style F fill:#1565C0,color:#fff
```

### Flujo del Bot de FAQ

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuario
    participant WB as Webhook (Slack/Teams)
    participant B as faq-bot
    U->>WB: mensaje
    WB->>B: POST webhook
    B->>B: casar FAQ / triaje
    B-->>WB: respuesta
    WB-->>U: respuesta
```

---

</details>

## 🔐 Seguridad

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

### Controles Implementados

| Control | Implementación | Efecto |
|---------|---------------|--------|
| ✅ **Validación de entrada** | Guards por paquete | Bloquear entrada inválida |
| 🔒 **Local primero** | Almacenamiento local transparente | Sin exposición externa |
| 🔏 **Secretos vía env** | Credenciales cloud/API por env | Sin secretos hardcoded |
| 🧹 **Cierre ordenado** | Manejo de señales | Terminación limpia |

### Notas de Seguridad Conocidas

> [!WARNING]
> La suite favorece la transparencia local sobre el hardening de servidores; las implantaciones de producción deben seguir la documentación de env/secretos de cada herramienta.

| Limitación | Riesgo | Camino de mitigación |
|------------|--------|----------------------|
| 🌐 **Cobertura del SDK cloud** | Los adapters multi-cloud varían | Seguir docs por cloud |
| 📡 **Confianza en el webhook** | Los bots aceptan entrada de webhook | Validar + rate-limit |
| 🧠 **Almacenamiento local** | No es seguro distribuido | Añadir redundancia si es necesario |

---

</details>

## 🚀 Instalación & Ejecución

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

### Prerrequisitos

```bash
node --version    # Node 20+
npm --version
```

### Instalar, Build & Probar

```bash
npm install
npm run build          # build tsc de todo
npm test               # vitest run tests
npm run typecheck      # tsc --noEmit
npm run lint           # eslint
```

### Usar las herramientas

```bash
npm run swissknife -- ...            # CLI unificada
npm run uptime -- ...                # uptime-ssl
npm run faq-bot                      # iniciar bot FAQ
npm run k8s-portal                   # iniciar portal K8s
npm run openapi-mock -- <spec>       # mock server
```

> Consulte `docs/quickstart.md` y el README de cada paquete para detalles.

---

</details>

## 🧪 Pruebas Automatizadas

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

### Archivos de Prueba (32 en `tests/`)

Las pruebas están escritas con **Vitest** (`vitest run tests`, `--coverage` para cobertura). Los informes de cobertura van a `coverage/`.

| Área | Cubre |
|------|-------|
| Monitoreo | comprobaciones del uptime-ssl |
| Bots | matching del faq-bot |
| OpenAPI | mock, docgen, contrato |
| Cloud/K8s | multicloud, k8s-portal |
| Herramientas de prueba | flakiness, regresión visual |
| Observabilidad | log-aggregator |

```bash
npm test
npm run coverage
```

---

</details>

## 📊 Métricas & Monitorización

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

| Métrica | Valor |
|---------|-------|
| Paquetes | 16 |
| Archivos TypeScript (packages) | 111 |
| Archivos de prueba Vitest | 32 |
| Runtime | Node 20+ |
| Runner de pruebas | Vitest 3 |
| Linter | ESLint 9 |

### Tooling

```bash
npm run typecheck
npm run lint
```

---

</details>

## ⚠️ Limitaciones Conocidas

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

> [!IMPORTANT]
> Un campo de juego amplio de ingeniería — cada herramienta es autocontenida; la profundidad varía por paquete.

| Categoría | Problema | Estado |
|-----------|----------|--------|
| 🌐 **Cobertura cloud** | Los adapters pueden no cubrir todo servicio | ⚠️ Abierto — profundidad por servicio |
| 🧠 **Almacenamiento local** | No es clusterizado/duradero por defecto | ⚠️ Abierto — base de datos opcional |
| 📡 **Capacidad del bot** | El matching de FAQ es de nivel triaje | ⚠️ Abierto — ampliar con NLP |
| 🧪 **Distribución de cobertura** | 32 archivos de prueba en muchos paquetes | ⚠️ Abierto — profundizar por herramienta |

</details>

### 🌟 Resumen

<details>
<summary>▶️ <strong>Haga clic para expandir / contraer esta sección</strong></summary>

**SwissKnifeJS** es un **monorepo npm-workspaces** de **16 paquetes TypeScript/Node.js** que cubre DevOps y productividad: monitoreo de uptime & TLS (`uptime-ssl`), bots de FAQ Slack/Teams (`faq-bot`), extensión de VS Code (`vscode-productivity`), un gestor de snippets Electron (`snippet-manager`), pruebas de red distribuidas (`network-test`), una CLI multi-cloud para AWS/Azure/GCP (`multicloud-cli`), un portal self-service de Kubernetes (`k8s-portal`), mock/documentación OpenAPI (`openapi-mock`, `openapi-docgen`), pruebas de contrato (`contract-tester`), historial de flakiness de Playwright (`e2e-flakiness`), regresión visual de PNG (`visual-regression`), retros de sprint de Jira/Azure DevOps (`sprint-retro`) y un agregador de logs ligero (`log-aggregator`).

La raíz del workspace añade `core` (helpers compartidos) y `cli` (punto de entrada unificado).

> 🧰 **Principio central:** almacenamiento local y transparente; configuración por JSON + env; APIs HTTP sin infraestructura externa; validación de entrada y cierre ordenado; componentes pequeños importables como biblioteca.

### 🎯 Objetivos del Sistema

| Objetivo | Descripción |
|----------|-------------|
| 📊 **Monitorear** | Uptime, latencia, expiración de certificado TLS |
| 🤖 **Automatizar** | Bots de triaje FAQ vía webhooks Slack/Teams |
| ☁️ **Cloud** | Interfaz unificada AWS / Azure / GCP |
| 📚 **OpenAPI** | Mock, validar y documentar APIs |
| ✅ **Probar** | Pruebas de contrato + e2e + regresión visual |
| 📉 **Observabilidad** | Agregación y búsqueda de logs |

---

</details>
