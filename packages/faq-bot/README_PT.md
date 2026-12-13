<div align="center">

[English](README.md) · [Português](README_PT.md) · [Español](README_ES.md)

# Bot de FAQ SwissKnife

![Stack](https://img.shields.io/badge/Stack-Node.js-005CA5?style=for-the-badge)

*Webhook local de FAQ compatível com comandos Slack e mensagens JSON do Teams. Usa busca fuzzy local, encaminha perguntas incertas para triagem humana e oferece importação, exportação e métricas.*

</div>

---

## 📑 Índice

<details>
<summary>Clique para expandir / recolher esta seção</summary>

- [Visão Geral](#visao-geral)
- [Arquitetura do Sistema](#arquitetura-do-sistema)
- [Stack Tecnológica](#stack-tecnologica)
- [Padrões de Projeto Aplicados](#padroes-de-projeto-aplicados)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Módulos do Sistema](#modulos-do-sistema)
- [Regras de Negócio](#regras-de-negocio)
- [Requisitos Funcionais](#requisitos-funcionais)
- [Requisitos Não Funcionais](#requisitos-nao-funcionais)
- [Modelo de Dados](#modelo-de-dados)
- [Fluxos do Sistema](#fluxos-do-sistema)
- [Segurança](#seguranca)
- [Instalação & Execução](#instalacao-execucao)
- [Testes Automatizados](#testes-automatizados)
- [Métricas & Monitoramento](#metricas-monitoramento)
- [Limitações Conhecidas](#limitacoes-conhecidas)

</details>

## 🌟 Visão Geral

<details>
<summary>Clique para expandir / recolher esta seção</summary>

Webhook local de FAQ compatível com comandos Slack e mensagens JSON do Teams. Usa busca fuzzy local, encaminha perguntas incertas para triagem humana e oferece importação, exportação e métricas.

### 🎯 Objetivos do Componente

| Objetivo | Descrição |
|---|---|
| Escopo do componente | Webhook local de FAQ compatível com comandos Slack e mensagens JSON do Teams. Usa busca fuzzy local, encaminha perguntas incertas para triagem humana e oferece importação, exportação e métricas. |
| Integração | Utiliza os contratos e dependências documentados pelo pacote. |

</details>

## 🏗️ Arquitetura do Sistema

<details>
<summary>Clique para expandir / recolher esta seção</summary>

O componente segue o limite definido pelo próprio pacote e se integra ao repositório pai por suas dependências e contratos documentados.

### Module Diagram

```mermaid
flowchart TB
  USER["User or caller"] --> APP["Bot de FAQ SwissKnife"]
  APP --> CORE["Webhook routes"]
  APP --> EXT["Documented dependencies"]
```

### Architecture Layers

```mermaid
flowchart LR
  UI[Interface] --> APP[Application] --> MOD[Component modules] --> EXT[Dependencies]
```

</details>

## 🛠️ Stack Tecnológica

<details>
<summary>Clique para expandir / recolher esta seção</summary>

<table>
<tr><th>Camada</th><th>Tecnologia</th><th>Versão</th><th>Finalidade</th></tr>
<tr><td>Aplicação</td><td>Node.js, JavaScript, HTTP webhook</td><td>Conforme manifesto</td><td>Executar este componente</td></tr>
</table>

Consulte o manifesto do pacote e as notas de build para versões exatas.

</details>

## 🎨 Padrões de Projeto Aplicados

<details>
<summary>Clique para expandir / recolher esta seção</summary>

| Padrão | Aplicação | Justificativa |
|---|---|---|
| Separação de responsabilidades | Módulos listados neste README | Mantém o escopo do pacote identificável. |
| Validação na fronteira | Entradas e contratos, quando aplicável | Evita processar dados inválidos. |

A separação entre componente, interface e dependências segue a estrutura existente do pacote; não são presumidos padrões adicionais.

</details>

## 📁 Estrutura do Projeto

<details>
<summary>Clique para expandir / recolher esta seção</summary>

```text
SwissKnifeJS/packages/faq-bot/
├── source code and project manifest
├── configuration and tests, when present
├── README.md
├── README_PT.md
└── README_ES.md
```

O diretório contém este componente e seu manifesto. Consulte o repositório pai para os módulos compartilhados.

</details>

## 📦 Módulos do Sistema

<details>
<summary>Clique para expandir / recolher esta seção</summary>

| Módulo | Responsabilidade |
|---|---|
| `Webhook routes` | Webhook local de FAQ compatível com comandos Slack e mensagens JSON do Teams. Usa busca fuzzy local, encaminha perguntas incertas para triagem humana e oferece importação, exportação e métricas. |
| `fuzzy local search` | Webhook local de FAQ compatível com comandos Slack e mensagens JSON do Teams. Usa busca fuzzy local, encaminha perguntas incertas para triagem humana e oferece importação, exportação e métricas. |
| `unanswered-question triage` | Webhook local de FAQ compatível com comandos Slack e mensagens JSON do Teams. Usa busca fuzzy local, encaminha perguntas incertas para triagem humana e oferece importação, exportação e métricas. |
| `FAQ import/export` | Webhook local de FAQ compatível com comandos Slack e mensagens JSON do Teams. Usa busca fuzzy local, encaminha perguntas incertas para triagem humana e oferece importação, exportação e métricas. |
| `metrics` | Webhook local de FAQ compatível com comandos Slack e mensagens JSON do Teams. Usa busca fuzzy local, encaminha perguntas incertas para triagem humana e oferece importação, exportação e métricas. |

</details>

## 💼 Regras de Negócio

<details>
<summary>Clique para expandir / recolher esta seção</summary>

Regras de domínio específicas estão descritas nos recursos e contratos listados abaixo.

| ID | Regra | Aplicação |
|---|---|---|
| RN-01 | Validar as entradas conforme o contrato do componente. | Validador ou rotina de entrada. |
| RN-02 | Usar apenas integrações e configurações documentadas. | Limite do pacote. |

</details>

## ✅ Requisitos Funcionais

<details>
<summary>Clique para expandir / recolher esta seção</summary>

Requisitos funcionais resumidos conforme o README de origem.

| ID | Requisito | Prioridade | Estado |
|---|---|---|---|
| RF-01 | Executar a função principal descrita neste README. | Alta | Documentado |
| RF-02 | Integrar-se aos contratos listados para o componente. | Alta | Conforme implementação |

</details>

## ⚡ Requisitos Não Funcionais

<details>
<summary>Clique para expandir / recolher esta seção</summary>

Use versões de runtime suportadas pelo manifesto. Configure credenciais e endpoints por ambiente quando aplicável.

| ID | Categoria | Requisito | Referência |
|---|---|---|---|
| RNF-01 | Compatibilidade | Usar versões indicadas no manifesto. | Manifesto do pacote |
| RNF-02 | Segurança | Manter credenciais fora do código-fonte. | Configuração de ambiente |

</details>

## 🗄️ Modelo de Dados

<details>
<summary>Clique para expandir / recolher esta seção</summary>

Este componente pode consumir dados ou serviços do projeto pai. O modelo autoritativo está nos contratos e fontes do pacote.

### Diagrama Entidade-Relacionamento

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

## 🔄 Fluxos do Sistema

<details>
<summary>Clique para expandir / recolher esta seção</summary>

O fluxo abaixo representa uma interação geral deste tipo de componente; os detalhes estão descritos nas rotas e operações do pacote.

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

## 🔐 Segurança

<details>
<summary>Clique para expandir / recolher esta seção</summary>

Use somente endpoints e credenciais confiáveis. Não publique segredos em arquivos versionados.

### Controles Implementados

| Controle | Implementação | Efeito |
|---|---|---|
| Validação | Conforme os contratos do módulo | Reduz entradas malformadas. |
| Segredos | Configuração externa, quando aplicável | Evita credenciais no código. |

### Limitações de Segurança Conhecidas

> [!WARNING]
> Revise endpoints, credenciais e permissões antes de expor este componente.

</details>

## 🚀 Instalação & Execução

<details>
<summary>Clique para expandir / recolher esta seção</summary>

### Pré-requisitos

Node.js, JavaScript, HTTP webhook

### Compilação

```sh
See this package's package.json scripts
```

### Execução

```sh
See this package's package.json scripts
```

Execute os comandos a partir deste diretório, exceto quando indicado que o workspace pai deve ser usado.

</details>

## 🧪 Testes Automatizados

<details>
<summary>Clique para expandir / recolher esta seção</summary>

Use os comandos de teste existentes neste pacote ou no workspace pai. A presença de comandos documentados não significa que foram executados nesta atualização.

### Arquitetura dos Testes

Consulte os diretórios de teste e os scripts indicados pelo pacote ou repositório pai.

</details>

## 📊 Métricas & Monitoramento

<details>
<summary>Clique para expandir / recolher esta seção</summary>

Use logs e relatórios produzidos pelo próprio componente. Não são afirmados números de desempenho não verificados.

| Sinal | Fonte |
|---|---|
| Execução | Saída do processo e logs locais |
| Testes | Relatórios do comando de teste, quando disponível |

</details>

## ⚠️ Limitações Conhecidas

<details>
<summary>Clique para expandir / recolher esta seção</summary>

> [!IMPORTANT]
> Este README resume o componente. Consulte o README do repositório pai para configuração e limitações compartilhadas.

| Categoria | Limitação | Estado |
|---|---|---|
| Integração | Dependências externas podem exigir configuração adicional. | Consulte o manifesto |
| Escopo | Este documento cobre o componente, não todo o repositório pai. | Intencional |

</details>

---

<div align="center">

### Bot de FAQ SwissKnife

*Documentação do componente e de seus limites.*

</div>
