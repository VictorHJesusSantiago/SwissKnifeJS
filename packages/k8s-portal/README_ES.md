<div align="center">

[English](README.md) · [Português](README_PT.md) · [Español](README_ES.md)

# Portal Kubernetes SwissKnife

![Stack](https://img.shields.io/badge/Stack-Node.js-005CA5?style=for-the-badge)

*API para solicitar, aprobar y aplicar namespaces Kubernetes con ResourceQuota y NetworkPolicy. La aprobación administrativa usa bearer token; puede aplicar con kubectl o generar manifiestos para GitOps.*

</div>

---

## 📑 Tabla de Contenidos

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

- [Visión General](#vision-general)
- [Arquitectura del Sistema](#arquitectura-del-sistema)
- [Stack Tecnológico](#stack-tecnologico)
- [Patrones de Diseño Aplicados](#patrones-de-diseno-aplicados)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Módulos del Sistema](#modulos-del-sistema)
- [Reglas de Negocio](#reglas-de-negocio)
- [Requisitos Funcionales](#requisitos-funcionales)
- [Requisitos No Funcionales](#requisitos-no-funcionales)
- [Modelo de Datos](#modelo-de-datos)
- [Flujos del Sistema](#flujos-del-sistema)
- [Seguridad](#seguridad)
- [Instalación & Ejecución](#instalacion-ejecucion)
- [Pruebas Automatizadas](#pruebas-automatizadas)
- [Métricas & Monitorización](#metricas-monitorizacion)
- [Limitaciones Conocidas](#limitaciones-conocidas)

</details>

## 🌟 Visión General

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

API para solicitar, aprobar y aplicar namespaces Kubernetes con ResourceQuota y NetworkPolicy. La aprobación administrativa usa bearer token; puede aplicar con kubectl o generar manifiestos para GitOps.

### 🎯 Objetivos del Componente

| Objetivo | Descrição |
|---|---|
| Escopo do componente | API para solicitar, aprobar y aplicar namespaces Kubernetes con ResourceQuota y NetworkPolicy. La aprobación administrativa usa bearer token; puede aplicar con kubectl o generar manifiestos para GitOps. |
| Integração | Utiliza os contratos e dependências documentados pelo pacote. |

</details>

## 🏗️ Arquitectura del Sistema

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

El componente sigue los límites de su paquete y se integra con el repositorio principal mediante las dependencias y contratos documentados.

### Module Diagram

```mermaid
flowchart TB
  USER["User or caller"] --> APP["Portal Kubernetes SwissKnife"]
  APP --> CORE["Namespace templates"]
  APP --> EXT["Documented dependencies"]
```

### Architecture Layers

```mermaid
flowchart LR
  UI[Interface] --> APP[Application] --> MOD[Component modules] --> EXT[Dependencies]
```

</details>

## 🛠️ Stack Tecnológico

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

<table>
<tr><th>Camada</th><th>Tecnologia</th><th>Versão</th><th>Finalidade</th></tr>
<tr><td>Aplicação</td><td>Node.js, JavaScript, Kubernetes manifests, kubectl</td><td>Conforme manifesto</td><td>Executar este componente</td></tr>
</table>

Consulte el manifiesto del paquete y las notas de compilación para conocer las versiones exactas.

</details>

## 🎨 Patrones de Diseño Aplicados

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

| Padrão | Aplicação | Justificativa |
|---|---|---|
| Separação de responsabilidades | Módulos listados neste README | Mantém o escopo do pacote identificável. |
| Validação na fronteira | Entradas e contratos, quando aplicável | Evita processar dados inválidos. |

La separación entre componente, interfaz y dependencias sigue la estructura existente del paquete; no se presuponen patrones adicionales.

</details>

## 📁 Estructura del Proyecto

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

```text
SwissKnifeJS/packages/k8s-portal/
├── source code and project manifest
├── configuration and tests, when present
├── README.md
├── README_PT.md
└── README_ES.md
```

El directorio contiene este componente y su manifiesto. Consulte el repositorio principal para los módulos compartidos.

</details>

## 📦 Módulos del Sistema

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

| Módulo | Responsabilidade |
|---|---|
| `Namespace templates` | API para solicitar, aprobar y aplicar namespaces Kubernetes con ResourceQuota y NetworkPolicy. La aprobación administrativa usa bearer token; puede aplicar con kubectl o generar manifiestos para GitOps. |
| `approval flow` | API para solicitar, aprobar y aplicar namespaces Kubernetes con ResourceQuota y NetworkPolicy. La aprobación administrativa usa bearer token; puede aplicar con kubectl o generar manifiestos para GitOps. |
| `quota and policy manifest generation` | API para solicitar, aprobar y aplicar namespaces Kubernetes con ResourceQuota y NetworkPolicy. La aprobación administrativa usa bearer token; puede aplicar con kubectl o generar manifiestos para GitOps. |
| `optional kubectl apply` | API para solicitar, aprobar y aplicar namespaces Kubernetes con ResourceQuota y NetworkPolicy. La aprobación administrativa usa bearer token; puede aplicar con kubectl o generar manifiestos para GitOps. |

</details>

## 💼 Reglas de Negocio

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

Las reglas de dominio específicas se describen en las funciones y contratos enumerados a continuación.

| ID | Regra | Aplicação |
|---|---|---|
| RN-01 | Validar as entradas conforme o contrato do componente. | Validador ou rotina de entrada. |
| RN-02 | Usar apenas integrações e configurações documentadas. | Limite do pacote. |

</details>

## ✅ Requisitos Funcionales

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

Requisitos funcionales resumidos según el README de origen.

| ID | Requisito | Prioridade | Estado |
|---|---|---|---|
| RF-01 | Executar a função principal descrita neste README. | Alta | Documentado |
| RF-02 | Integrar-se aos contratos listados para o componente. | Alta | Conforme implementação |

</details>

## ⚡ Requisitos No Funcionales

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

Use versiones de runtime admitidas por el manifiesto. Configure credenciales y endpoints por entorno cuando corresponda.

| ID | Categoria | Requisito | Referência |
|---|---|---|---|
| RNF-01 | Compatibilidade | Usar versões indicadas no manifesto. | Manifesto do pacote |
| RNF-02 | Segurança | Manter credenciais fora do código-fonte. | Configuração de ambiente |

</details>

## 🗄️ Modelo de Datos

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

Este componente puede consumir datos o servicios del proyecto principal. El modelo autoritativo está en los contratos y el código del paquete.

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

## 🔄 Flujos del Sistema

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

El flujo siguiente representa una interacción general de este tipo de componente; los detalles están descritos en sus rutas y operaciones.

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

## 🔐 Seguridad

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

Use únicamente endpoints y credenciales confiables. No publique secretos en archivos versionados.

### Controles Implementados

| Controle | Implementação | Efeito |
|---|---|---|
| Validação | Conforme os contratos do módulo | Reduz entradas malformadas. |
| Segredos | Configuração externa, quando aplicável | Evita credenciais no código. |

### Limitações de Segurança Conhecidas

> [!WARNING]
> Revise endpoints, credenciais e permissões antes de expor este componente.

</details>

## 🚀 Instalación & Ejecución

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

### Pré-requisitos

Node.js, JavaScript, Kubernetes manifests, kubectl

### Compilação

```sh
See this package's package.json scripts
```

### Execução

```sh
See this package's package.json scripts
```

Ejecute los comandos desde este directorio, salvo que se indique que debe usar el workspace principal.

</details>

## 🧪 Pruebas Automatizadas

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

Use los comandos de prueba existentes en este paquete o en el workspace principal. Que haya comandos documentados no significa que se hayan ejecutado durante esta actualización.

### Arquitetura dos Testes

Consulte os diretórios de teste e os scripts indicados pelo pacote ou repositório pai.

</details>

## 📊 Métricas & Monitorización

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

Use los registros e informes generados por el componente. No se afirman cifras de rendimiento no verificadas.

| Sinal | Fonte |
|---|---|
| Execução | Saída do processo e logs locais |
| Testes | Relatórios do comando de teste, quando disponível |

</details>

## ⚠️ Limitaciones Conocidas

<details>
<summary>Haga clic para expandir o contraer esta sección</summary>

> [!IMPORTANT]
> Este README resume el componente. Consulte el README principal para la configuración y las limitaciones compartidas.

| Categoria | Limitação | Estado |
|---|---|---|
| Integração | Dependências externas podem exigir configuração adicional. | Consulte o manifesto |
| Escopo | Este documento cobre o componente, não todo o repositório pai. | Intencional |

</details>

---

<div align="center">

### Portal Kubernetes SwissKnife

*Documentação do componente e de seus limites.*

</div>
