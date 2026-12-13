# Auditoria de seguranca — SwissKnifeJS

Data: 08/12/2026. Revisao estatica do monorepo TypeScript/Node.js. O indice em `docs/AUDIT_FILE_COVERAGE.tsv` registra os arquivos fora de `.git` e `node_modules`, incluindo saidas em `dist/` e `coverage/` com metadados e hash.

## Resultado

Os achados HIGH conhecidos foram corrigidos nesta passagem. Nao ha CRITICAL/HIGH conhecido em aberto apos as correcoes. Typecheck, lint e build passaram; 254 testes Vitest passaram com o config loader runner. O comando `npm test` padrao nao conseguiu carregar a configuracao porque o esbuild tentou ler `../../..`, bloqueado pelo sandbox.

| Severidade | Achado | Correcao |
|---|---|---|
| HIGH | CLI usava `spawn(npx, ..., shell: true)` no Windows; argumentos podiam ser interpretados pelo shell. | Chama o executavel local do `tsx` via `process.execPath`, com `shell: false`. |
| HIGH | Limitador confiava em `X-Forwarded-For` fornecido pelo cliente, permitindo trocar o IP e evitar limites. | Usa o endereco do socket; atras de proxy, clientes compartilham o IP do proxy ate haver uma politica de proxy confiavel. |
| HIGH | Metodos HTTP arbitrarios criavam labels ilimitadas em counters/histogramas e podiam crescer memoria continuamente. | Normaliza metodos desconhecidos para `OTHER`. |
| HIGH | Caminhos de contratos OpenAPI podiam sair da origem configurada; redirects podiam iniciar requisicoes adicionais. | Valida protocolo/credenciais/origem e recusa redirects em verificacao de contrato. |
| HIGH | Nome e timestamp de teste eram inseridos em Markdown/SVG sem escape no relatorio de flakiness. | Escapa texto HTML/SVG e neutraliza separadores/novas linhas de Markdown. |
| HIGH | CSV neutralizava formula iniciada por certos caracteres, mas nao formula precedida de espacos/BOM. | Detecta whitespace/BOM antes de `= + - @` e continua neutralizando tab/CR/LF iniciais. |
| HIGH | Servicos autenticados podiam iniciar em bind publico sem segredo forte; leituras de namespaces/logs ficavam expostas. | Binds publicos do portal, FAQ, agregador e proxy gravador exigem tokens de 32 bytes; leituras sensiveis usam Bearer token. Compose exige token de ingestao e publica portas apenas em loopback do host. |
| HIGH | Proxy gravador OpenAPI podia encaminhar requisicoes sem autenticacao quando exposto fora de loopback. | Em bind publico exige `OPENAPI_PROXY_TOKEN` de 32 bytes e rejeita redirects do backend. |
| HIGH | Imagem Docker usava Node 20, fora de suporte desde 24/03/2026. | Todas as etapas Docker e a documentacao foram alinhadas a Node 22, que permanece LTS na data da auditoria ([status oficial de releases do Node.js](https://nodejs.org/en/about/previous-releases)). |
| MEDIUM | Monitor HTTP seguia redirects mantendo headers da configuracao. | Agora usa redirect manual; registra o status do destino sem seguir para outro host. |

## Mudancas de contrato e migracao

No modo loopback, os exemplos locais seguem funcionando sem tokens. Em bind publico, clientes do portal e de busca de logs precisam enviar o Bearer admin nas leituras; ingestao de logs/parse usa Bearer ingestao; o proxy gravador usa Bearer proxy. Gere tokens unicos com pelo menos 32 bytes, distribua aos clientes e armazene-os em um secret manager antes de subir a nova versao. Compose agora exige `LOGS_INGEST_TOKEN`. Termine TLS no proxy de borda e mantenha o bind do host publicado em loopback quando o acesso remoto nao for necessario.

## Riscos restantes

1. O agente de network-test e o mock OpenAPI comum sao ferramentas de desenvolvimento sem autenticacao propria. Mantenha-os em loopback/rede privada; o agente limita cada transferencia, mas nao limita concorrencia total.
2. O endpoint publico do FAQ nao valida assinatura Slack/Teams. Rate limit e limite de corpo reduzem abuso, mas solicitacoes falsas ainda podem poluir perguntas sem resposta e metricas.
3. O proxy gravador mascara headers sensiveis, mas preserva corpos de requisicao/resposta; gravacoes podem conter dados pessoais ou segredos.
4. Alertas por webhook validam allowlist textual, sem fixar o endereco DNS; a validacao de caminho de arquivo e lexical e nao bloqueia symlink preexistente dentro da raiz.
5. Persistencia JSON/NDJSON, historico de snippets e arquivos de cache nao sao cifrados em repouso; a protecao depende das permissoes e do disco do usuario/host.
6. `withCrossProcessLock` pode remover lock com mais de 30 s sem confirmar que o processo dono morreu; operacao longa pode permitir escrita concorrente.
7. `/logs` ainda varre arquivo crescente em buscas; a protecao de recurso usa paginacao/limites por requisicao, nao quota total de armazenamento.
8. Rate limiting usa o peer do socket. Em reverse proxy, aplicar limite no proxy ou implementar lista explicita de proxies confiaveis antes de depender de IP individual.
9. `npm audit` e CI hospedado nao foram executados; vulnerabilidades transitivas continuam sem verificacao. A invocacao Vitest padrao permanece limitada pelo acesso negado do sandbox ao diretorio pai, embora a suite tenha passado com o config loader runner.

## Cobertura por arquivo

O indice `docs/AUDIT_FILE_COVERAGE.tsv` registra 893 caminhos, incluindo a linha autoexcluida do proprio indice: 66 leitura completa (65 arquivos preexistentes e este relatorio), 164 varreduras de padrao sem leitura integral, 662 metadados (661 arquivos ignorados/gerados e 1 imagem) e 1 linha de autoexclusao. Cada caminho possui hash SHA-256, tamanho, estado Git, tipo e profundidade de revisao.

## Arquitetura

Monorepo npm com 16 pacotes TypeScript/Node.js. CI executa typecheck, lint, Vitest e `npm audit --audit-level=high`. Typecheck, lint e build passaram localmente; 254 testes passaram com `--configLoader runner`. O comando Vitest padrao encontrou restricao de leitura do sandbox antes de carregar a configuracao; `npm audit` e CI hospedado nao foram executados.

## Recomendacoes

- Executar `npm audit --audit-level=high` e CI hospedado; repetir `npm test` padrao em runner com acesso ao workspace, pois o esbuild tenta ler um diretorio pai bloqueado pelo sandbox local.
- Implementar verificacao de assinatura nos webhooks de chat e controle de acesso no agente/mock quando precisarem de bind externo.
- Definir politicas de retencao, backup, permissoes e cifragem para dados locais.
- Corrigir lock cross-process para verificar vida do PID ou renovar uma lease atomica.
