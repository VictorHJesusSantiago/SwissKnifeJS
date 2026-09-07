<div align="center">

**🌐 Choose Language / Selecione o Idioma / Elija el Idioma**

[![🇺🇸 English](https://img.shields.io/badge/🇺🇸%20English-README.md-005CA5?style=for-the-badge)](README.md)&nbsp;&nbsp;&nbsp;[![🇧🇷 Português](https://img.shields.io/badge/🇧🇷%20Português-Atual-009C3B?style=for-the-badge)](README_PT.md)&nbsp;&nbsp;&nbsp;[![🇪🇸 Español](https://img.shields.io/badge/🇪🇸%20Español-README__ES.md-C60B1E?style=for-the-badge)](README_ES.md)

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
      JS — Kit de ferramentas DevOps & produtividade (TypeScript / Node.js)
```

---

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/Node-20%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Vitest](https://img.shields.io/badge/Testes-Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Monorepo](https://img.shields.io/badge/Monorepo-npm%20Workspaces-7B2CBF?style=for-the-badge)]()
[![Licença](https://img.shields.io/badge/Licença-Educacional-8B5CF6?style=for-the-badge)]()
[![Status](https://img.shields.io/badge/Status-Produção--Ready-10B981?style=for-the-badge&logo=checkmarx&logoColor=white)]()

<br/>

> **Um monorepo de ferramentas DevOps & produtividade escritas em TypeScript/Node.js** —
> monitoramento de uptime & TLS, bots, extensões de IDE, CLI multi-cloud, Kubernetes,
> OpenAPI, testes e observabilidade.

<br/>

![Pacotes](https://img.shields.io/badge/Pacotes-16-10B981?style=flat-square)
![Arquivos TS](https://img.shields.io/badge/Arquivos%20TS-111-3178C6?style=flat-square)
![Testes](https://img.shields.io/badge/Arquivos%20de%20Teste-32-6E9F18?style=flat-square)
![Runtime](https://img.shields.io/badge/Runtime-Node%2020%2B-339933?style=flat-square)

</div>

---

## 📑 Índice

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

<table>
<tr>
<td valign="top" width="50%">

**🏗️ Sistema**
- [Visão Geral](#-visão-geral)
- [Arquitetura do Sistema](#️-arquitetura-do-sistema)
- [Stack Tecnológica](#️-stack-tecnológica)
- [Padrões de Projeto](#-padrões-de-projeto-aplicados)
- [Estrutura do Projeto](#-estrutura-do-projeto)

**📦 Módulos**
- [Monitoramento & Bots](#-monitoramento--bots)
- [IDEs, Cloud & Kubernetes](#-ides-cloud--kubernetes)
- [OpenAPI & Testes](#-openapi--testes)
- [Retro & Observabilidade](#-retro--observabilidade)

</td>
<td valign="top" width="50%">

**💼 Negócio**
- [Regras de Negócio](#-regras-de-negócio)
- [Requisitos Funcionais](#-requisitos-funcionais)
- [Requisitos Não Funcionais](#-requisitos-não-funcionais)

**📐 Design**
- [Modelo de Dados](#️-modelo-de-dados)
- [Fluxos do Sistema](#-fluxos-do-sistema)

**🔐 Segurança & Operação**
- [Segurança](#-segurança)
- [Instalação & Execução](#-instalação--execução)
- [Testes Automatizados](#-testes-automatizados)
- [Métricas & Monitoramento](#-métricas--monitoramento)
- [Limitações Conhecidas](#️-limitações-conhecidas)

</td>
</tr>
</table>

---

</details>

## 🌟 Visão Geral

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

**SwissKnifeJS** é um **monorepo npm-workspaces** de **16 pacotes TypeScript/Node.js** cobrindo DevOps e produtividade: monitoramento de uptime & TLS (`uptime-ssl`), bots de FAQ Slack/Teams (`faq-bot`), extensão VS Code (`vscode-productivity`), um gerenciador de snippets Electron (`snippet-manager`), testes de rede distribuídos (`network-test`), uma CLI multi-cloud para AWS/Azure/GCP (`multicloud-cli`), um portal de self-service Kubernetes (`k8s-portal`), mock/documentação OpenAPI (`openapi-mock`, `openapi-docgen`), testes de contrato (`contract-tester`), histórico de flakiness Playwright (`e2e-flakiness`), regressão visual de PNG (`visual-regression`), retros de sprint Jira/Azure DevOps (`sprint-retro`) e um agregador de logs leve (`log-aggregator`).

A raiz do workspace adiciona `core` (helpers compartilhados) e `cli` (ponto de entrada unificado).

> 🧰 **Princípio central:** armazenamento local e transparente; config por JSON + env; APIs HTTP sem infraestrutura externa; validação de entrada e encerramento gracioso; componentes pequenos importáveis como biblioteca.

### 🎯 Objetivos do Sistema

| Objetivo | Descrição |
|----------|-----------|
| 📊 **Monitorar** | Uptime, latência, expiração de certificado TLS |
| 🤖 **Automatizar** | Bots de triagem FAQ via webhooks Slack/Teams |
| ☁️ **Cloud** | Interface unificada AWS / Azure / GCP |
| 📚 **OpenAPI** | Mock, validar e documentar APIs |
| ✅ **Testar** | Testes de contrato + e2e + regressão visual |
| 📉 **Observabilidade** | Agregação e busca de logs |

---

</details>

## 🏗️ Arquitetura do Sistema

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

### Estrutura do Monorepo

```mermaid
flowchart TB
    subgraph WS["📦  WORKSPACES npm (packages/*)"]
        CORE["core (compartilhado)"]
        CLI["cli (entrada)"]
        TOOLS["14 pacotes de ferramentas"]
    end
    ROOT["🏠  Raiz: tsconfig / vitest / eslint / scripts"]
    WS --> ROOT
    ROOT --> BUILD["build tsc"]
    ROOT --> TEST["vitest"]
    style WS fill:#1e3a5f,color:#fff,stroke:#4a90d9
    style ROOT fill:#7B2CBF,color:#fff
    style BUILD fill:#1a3a1a,color:#fff,stroke:#4caf50
    style TEST fill:#1a3a1a,color:#fff,stroke:#4caf50
```

### Categorias de Ferramentas

```mermaid
flowchart LR
    subgraph apps["Apps/Bots"]
        A1[uptime-ssl] A2[faq-bot] A3[log-aggregator]
    end
    subgraph cloud["Cloud/K8s"]
        B1[multicloud-cli] B2[k8s-portal]
    end
    subgraph api["API/Testes"]
        C1[openapi-mock] C2[openapi-docgen] C3[contract-tester]
    end
    subgraph dev["Experiência Dev"]
        D1[e2e-flakiness] D2[visual-regression] D3[snippet-manager]
    end
    CORE[core] --> CLI[cli]
```

---

</details>

## 🛠️ Stack Tecnológica

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

| Camada | Tecnologia | Versão | Finalidade |
|--------|-----------|--------|------------|
| **🧠 Linguagem** | TypeScript | 5.8 | Todos os pacotes |
| **🖥️ Runtime** | Node.js | 20+ | Execução |
| **📦 Build** | `tsc` + npm workspaces | — | Build do monorepo |
| **🧪 Testes** | Vitest | 3.x | Testes unitários/integração |
| **🗄️ Config** | JSON + variáveis de ambiente | — | Configuração das ferramentas |
| **🧰 Armazenamento** | Arquivos locais | — | Store local transparente |
| **🛠️ Extras** | Playwright, Electron, ws, yaml, pngjs, faker | — | Deps específicas |

---

</details>

## 🎨 Padrões de Projeto Aplicados

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

| Padrão | Onde | Justificativa |
|--------|------|----------------|
| 📦 **Monorepo / workspace** | npm workspaces | Compartilhar ferramentas & deps entre pacotes |
| 🧩 **Componentes biblioteca** | `core` + pacotes | Módulos pequenos importáveis |
| ⚙️ **Encerramento gracioso** | Servidores/bots | Ciclo de vida limpo |
| ✅ **Validação de entrada** | Todas as CLIs/APIs | Proteger contra entrada inválida |
| 🔌 **Adapter (cloud)** | `multicloud-cli` | Interface unificada AWS/Azure/GCP |
| 🛡️ **Armazenamento transparente** | JSON/arquivos locais | Sem dependência de infra externa |

---

</details>

## 📁 Estrutura do Projeto

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

```
SwissKnifeJS/
│
├── 📄 package.json               # workspaces + scripts
├── 📄 tsconfig.json / vitest.config.ts / eslint.config.js
├── 📂 packages/
│   ├── 📂 core/                  # helpers compartilhados
│   ├── 📂 cli/                   # entrada CLI unificada
│   ├── 📂 uptime-ssl/            # monitoramento HTTP + TLS
│   ├── 📂 faq-bot/               # bot FAQ Slack/Teams
│   ├── 📂 vscode-productivity/   # extensão VS Code
│   ├── 📂 snippet-manager/       # gerenciador de snippets Electron
│   ├── 📂 network-test/          # testes de rede distribuídos
│   ├── 📂 multicloud-cli/        # CLI AWS/Azure/GCP
│   ├── 📂 k8s-portal/            # API self-service Kubernetes
│   ├── 📂 openapi-mock/          # mock server OpenAPI
│   ├── 📂 openapi-docgen/        # validador/docs OpenAPI
│   ├── 📂 contract-tester/       # testes de contrato HTTP
│   ├── 📂 e2e-flakiness/         # Playwright + flakiness
│   ├── 📂 visual-regression/     # diff de screenshots PNG
│   ├── 📂 sprint-retro/          # retro Jira/Azure
│   └── 📂 log-aggregator/        # ingestão + busca de logs
├── 📂 tests/                     # 32 arquivos de teste Vitest
├── 📂 docs/ / examples/ / deploy/ / coverage/
│
├── 📄 README.md                  # 🇺🇸 Inglês (principal)
├── 📄 README_PT.md               # 🇧🇷 Português
└── 📄 README_ES.md               # 🇪🇸 Espanhol
```

---

</details>

## 📦 Módulos do Sistema

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

### 📊 Monitoramento & Bots

`uptime-ssl` monitora HTTP, latência e validade de certificado TLS; `faq-bot` faz triagem de FAQ via webhooks Slack/Teams.

### 🖥️ IDEs, Cloud & Kubernetes

`vscode-productivity` adiciona foco/notas/status ao VS Code; `snippet-manager` é um gerenciador de snippets Electron; `multicloud-cli` unifica AWS/Azure/GCP; `k8s-portal` é uma API self-service Kubernetes.

### 📚 OpenAPI & Testes

`openapi-mock`, `openapi-docgen` e `contract-tester` cobrem mock, validação/renderização de docs e testes de contrato HTTP a partir de documentos OpenAPI; `e2e-flakiness` e `visual-regression` adicionam histórico Playwright e diff de screenshots PNG.

### 📉 Retro & Observabilidade

`sprint-retro` produz retrospectivas automáticas de Jira/Azure DevOps; `log-aggregator` ingere e busca logs via uma API HTTP leve.

---

</details>

## 💼 Regras de Negócio

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

| # | Regra | Aplicação |
|---|-------|-----------|
| RN-01 | Toda CLI valida sua entrada | Guards de entrada por pacote |
| RN-02 | O armazenamento é local e transparente | JSON/arquivos, sem infra externa |
| RN-03 | A config é JSON + variáveis de ambiente | Manuseio de config uniforme |
| RN-04 | Os servidores encerram graciosamente | Tratamento de signals nos bots/servidores |
| RN-05 | Os componentes são importáveis como biblioteca | `core` modular + exports por pacote |
| RN-06 | Multi-cloud tem uma interface comum | Adapters do `multicloud-cli` |

---

</details>

## ✅ Requisitos Funcionais

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

| ID | Requisito | Prioridade | Status |
|----|-----------|------------|--------|
| **RF-01** | Monitoramento de uptime + latência + TLS | 🔴 Alta | ✅ Implementado |
| **RF-02** | Bot de FAQ Slack/Teams | 🟡 Média | ✅ Implementado |
| **RF-03** | Ferramentas VS Code + Electron | 🟡 Média | ✅ Implementado |
| **RF-04** | CLI multi-cloud unificada | 🟡 Média | ✅ Implementado |
| **RF-05** | Portal self-service Kubernetes | 🟡 Média | ✅ Implementado |
| **RF-06** | OpenAPI mock / docgen / testes de contrato | 🔴 Alta | ✅ Implementado |
| **RF-07** | Flakiness e2e + regressão visual | 🟢 Baixa | ✅ Implementado |
| **RF-08** | Agregação de logs + retro de sprint | 🟢 Baixa | ✅ Implementado |

---

</details>

## ⚡ Requisitos Não Funcionais

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

| ID | Categoria | Requisito | Meta |
|----|-----------|-----------|------|
| **RNF-01** | 🧰 Portabilidade | Node 20+, roda em qualquer lugar | Sem infra externa |
| **RNF-02** | ✅ Correção | Cobertura de testes unitários + integração | 32 arquivos de teste Vitest |
| **RNF-03** | 🧩 Modularidade | Pacotes pequenos importáveis | 16 pacotes de workspace |
| **RNF-04** | 🔒 Robustez | Validação de entrada + encerramento gracioso | Guards + signals |
| **RNF-05** | 🔧 Tooling | Lint e typecheck limpos | ESLint + `tsc --noEmit` |

---

</details>

## 🗄️ Modelo de Dados

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

> [!NOTE]
> Cada ferramenta mantém seu próprio armazenamento local leve (JSON/arquivos); nenhum banco central é necessário.

| Entidade | Atributos |
|----------|-----------|
| 📡 UptimeCheck | url, latência, status, certExpiry |
| 💬 FAQEntry | pergunta, resposta, tags |
| 🧾 Snippet | id, nome, conteúdo, linguagem |
| 📜 OpenAPI | spec, endpoints, schemas |
| 📈 RetroReport | sprint, time, temas, ações |
| 📝 LogEntry | nível, mensagem, timestamp, fonte |

---

</details>

## 🔄 Fluxos do Sistema

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

### Fluxo de Monitoramento de Uptime

```mermaid
flowchart LR
    A([Targets]) --> B[Verificação HTTP]
    B --> C{Alcançável?}
    C -- Não --> D[Alerta]
    C -- Sim --> E[Medir latência]
    E --> F{TLS válido?}
    F -- Não --> G[Avisar expiração]
    F -- Sim --> H[Armazenar resultado]
    style C fill:#1565C0,color:#fff
    style F fill:#1565C0,color:#fff
```

### Fluxo do Bot de FAQ

```mermaid
sequenceDiagram
    autonumber
    participant U as 👤 Usuário
    participant WB as Webhook (Slack/Teams)
    participant B as faq-bot
    U->>WB: mensagem
    WB->>B: POST webhook
    B->>B: casar FAQ / triagem
    B-->>WB: resposta
    WB-->>U: resposta
```

---

</details>

## 🔐 Segurança

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

### Controles Implementados

| Controle | Implementação | Efeito |
|----------|---------------|--------|
| ✅ **Validação de entrada** | Guards por pacote | Bloquear entrada inválida |
| 🔒 **Local primeiro** | Armazenamento local transparente | Sem exposição externa |
| 🔏 **Segredos via env** | Credenciais cloud/API por env | Sem segredos hardcoded |
| 🧹 **Encerramento gracioso** | Tratamento de signals | Terminação limpa |

### Notas de Segurança Conhecidas

> [!WARNING]
> A suíte favorece transparência local em vez de hardening de servidor; implantações de produção devem seguir a documentação de env/segredos de cada ferramenta.

| Limitação | Risco | Caminho de mitigação |
|-----------|-------|----------------------|
| 🌐 **Abrangência do SDK cloud** | Adapters multi-cloud variam | Seguir docs por cloud |
| 📡 **Confiança no webhook** | Bots aceitam entrada de webhook | Validar + rate-limit |
| 🧠 **Armazenamento local** | Não é seguro distribuído | Adicionar redundância se necessário |

---

</details>

## 🚀 Instalação & Execução

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

### Pré-requisitos

```bash
node --version    # Node 20+
npm --version
```

### Instalar, Build & Testar

```bash
npm install
npm run build          # build tsc de tudo
npm test               # vitest run tests
npm run typecheck      # tsc --noEmit
npm run lint           # eslint
```

### Usar as ferramentas

```bash
npm run swissknife -- ...            # CLI unificada
npm run uptime -- ...                # uptime-ssl
npm run faq-bot                      # iniciar bot FAQ
npm run k8s-portal                   # iniciar portal K8s
npm run openapi-mock -- <spec>       # mock server
```

> Consulte `docs/quickstart.md` e o README de cada pacote para detalhes.

---

</details>

## 🧪 Testes Automatizados

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

### Arquivos de Teste (32 em `tests/`)

Os testes são escritos com **Vitest** (`vitest run tests`, `--coverage` para cobertura). Relatórios de cobertura vão para `coverage/`.

| Área | Cobre |
|------|-------|
| Monitoramento | checagens do uptime-ssl |
| Bots | matching do faq-bot |
| OpenAPI | mock, docgen, contrato |
| Cloud/K8s | multicloud, k8s-portal |
| Ferramentas de teste | flakiness, regressão visual |
| Observabilidade | log-aggregator |

```bash
npm test
npm run coverage
```

---

</details>

## 📊 Métricas & Monitoramento

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

| Métrica | Valor |
|---------|-------|
| Pacotes | 16 |
| Arquivos TypeScript (packages) | 111 |
| Arquivos de teste Vitest | 32 |
| Runtime | Node 20+ |
| Runner de testes | Vitest 3 |
| Linter | ESLint 9 |

### Tooling

```bash
npm run typecheck
npm run lint
```

---

</details>

## ⚠️ Limitações Conhecidas

<details>
<summary>▶️ <strong>Clique para expandir / recolher esta seção</strong></summary>

> [!IMPORTANT]
> Um playground amplo de engenharia — cada ferramenta é autocontida; a profundidade varia por pacote.

| Categoria | Problema | Status |
|-----------|----------|--------|
| 🌐 **Abrangência cloud** | Adapters podem não cobrir todo serviço | ⚠️ Aberto — profundidade por serviço |
| 🧠 **Armazenamento local** | Não é clusterizado/durável por padrão | ⚠️ Aberto — banco opcional |
| 📡 **Capacidade do bot** | O matching de FAQ é nível triagem | ⚠️ Aberto — expandir com NLP |
| 🧪 **Distribuição de cobertura** | 32 arquivos de teste em muitos pacotes | ⚠️ Aberto — aprofundar por ferramenta |

</details>

---

<div align="center">

---

### SwissKnifeJS

*Ferramentas DevOps & produtividade — 16 pacotes TypeScript, um workspace.*

[![TypeScript](https://img.shields.io/badge/Escrito%20em-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/Runtime-Node%2020%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Vitest](https://img.shields.io/badge/Testado%20com-Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)

<br/>

```
"Ferramentas pequenas, armazenamento local, sem infra externa — do terminal à IDE."
```

</div>
