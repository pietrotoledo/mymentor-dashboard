# Auditoria do painel administrativo

Complemento autenticado de 27/10/2026, no site publicado `https://www.crescimentodeverdade.com.br`. A conta fornecida teve permissão de administrador confirmada na interface. Chromium em desktop 1440 × 900 e Pixel 7 emulado 412 × 839.

Foram consolidados **40 casos: 27 passaram, 12 falharam e 1 foi pulado**. As falhas correspondem aos quatro problemas abaixo, distribuídos entre páginas e dispositivos. O caso pulado é o menu móvel no desktop. O resultado consolidado considera a última execução de cada caso e projeto, sem somar repetições de diagnóstico.

## Problemas adicionais confirmados

### BUG-004 — Indicador mensal soma sessões de outros anos

- Prioridade: alta para confiabilidade dos indicadores.
- Página: `/painel`, cartão “Realizadas no mês”.
- Reprodução controlada: usar no navegador isolado uma sessão realizada no mês atual e outra no mesmo mês do ano anterior.
- Esperado: **1** sessão realizada no mês atual.
- Encontrado: **2**, em desktop e celular no site publicado.
- Causa identificada no código: `realizadasMes` compara `getMonth()`, mas não `getFullYear()`, em `src/routes/_authenticated.painel.tsx`. O cálculo da série de seis meses já compara mês e ano, criando possibilidade de divergência dentro do próprio painel.
- Correção sugerida: filtrar por mês e ano atuais, usando o mesmo intervalo de datas para indicadores e gráficos.
- Teste reproduzível: `admin indicador mensal exclui sessões de anos anteriores`.
- Os dois registros usados foram sintéticos, inseridos apenas no localStorage de um contexto temporário do Playwright. Nenhuma sessão foi cadastrada no banco ou alterada na base de uso do proprietário.

### BUG-005 — Dados de demonstração aparecem como operação real em sessão nova

- Prioridade: alta antes de usar os indicadores para decisões reais.
- Página: `/painel`, e base usada por clientes, agenda e CRM.
- Reprodução: abrir um contexto novo, preservar somente a autenticação e acessar o painel sem dados anteriores do aplicativo no navegador.
- Encontrado: o aplicativo inicializa clientes, sessões e leads de demonstração e apresenta indicadores de operação, sem aviso explícito de demonstração no painel. A identificação da amostra foi verificada pelos IDs e valores do seed do código.
- Esperado: uma área explicitamente marcada como demonstração, ou uma base vazia/real carregada conforme a configuração do produto.
- Causa: `MentoriaProvider` inicializa os estados com `CLIENTES_SEED`, `SESSOES_SEED` e `LEADS_SEED` e os grava em `mentoria-store-v2` quando não há cópia anterior. Fonte: `src/lib/mentoria-store.tsx`.
- O rodapé avisa que os dados estão neste navegador, mas isso não identifica que os registros iniciais são exemplos. Não foi assumido que a base do navegador usado pelo proprietário seja igual a essa sessão nova.
- Teste: `admin sessão nova identifica explicitamente dados de demonstração`.

### BUG-006 — Seletores de CRM e agendamento sem nome acessível

- Prioridade: média. Categoria: acessibilidade dos formulários.
- Páginas: `/crm`, formulário “Adicionar lead” e `/agenda`, formulário “Agendar sessão”.
- Encontrado: os seletores de etapa nos cartões do CRM, Origem/Etapa no novo lead e Cliente no agendamento não têm identificação programática associada. No snapshot de acessibilidade aparecem como `combobox` sem nome.
- Esperado: labels associados via `htmlFor`/`id`, ou `aria-label`/`aria-labelledby`, incluindo contexto do contato quando necessário.
- Fontes: `src/routes/_authenticated.crm.tsx` e `src/routes/_authenticated.agenda.tsx`.
- Testes: `admin mapear /crm`, `admin formulário /crm` e `admin formulário /agenda`.
- A checagem exclui campos ocultos auxiliares do Radix e conteúdo fora da árvore de acessibilidade. O formulário de clientes passou após esse ajuste da instrumentação; não há problema confirmado nele nesta execução.

### BUG-007 — Botões de exclusão do CRM não têm nome acessível

- Prioridade: média. Categoria: acessibilidade das ações.
- Página: `/crm`.
- Encontrado: **10 botões sem nome acessível** na base de demonstração, associados aos ícones de lixeira. A contagem foi feita por `getByRole('button', { name: '', exact: true })`.
- Esperado: nome como “Excluir contato”, com contexto suficiente para identificar o registro.
- Fonte: botão que chama `removeLead(l.id)` em `src/routes/_authenticated.crm.tsx`.
- Teste: `admin CRM oferece nome acessível para ações de cada lead`.
- Nenhum botão de exclusão foi acionado.

## Cobertura concluída

| Tela/fluxo | Verificação | Resultado |
| --- | --- | --- |
| Login e permissão | Entrada com a conta fornecida e acesso administrativo | Passou |
| Painel | Renderização, imagens, largura, erros JS/HTTP e indicador mensal controlado | Carrega; BUG-004 e BUG-005 |
| Clientes | Renderização e abertura/fechamento do cadastro | Passou |
| Busca global | Consulta sem resultados, parâmetro `q`, preenchimento e limpeza do filtro | Passou |
| Agenda | Renderização, filtros de status, próximo mês/Hoje e abertura/fechamento do formulário | Fluxos passaram; BUG-006 no campo Cliente |
| CRM | Renderização e abertura/fechamento do formulário | Carrega; BUG-006 e BUG-007 |
| Propostas | Renderização e identificação dos campos | Passou |
| DISC | Renderização, seleção de cliente, consultas acionadas pela seleção e troca de abas | Passou, sem erros HTTP/JS observados |
| Método | Renderização e identificação dos campos visíveis | Passou |
| Relatórios | Renderização, imagens e largura | Passou |
| Cópias dos dados | Leitura do inventário local e bloqueio da exportação antes de classificar | Passou |
| Menu móvel | Abrir, navegar até Agenda e fechar | Passou |

As nove telas abriram em ambos os dispositivos. Não houve erros JavaScript não tratados ou respostas HTTP de erro nos carregamentos cobertos. A consulta do DISC não criou convites nem executou IA. Isso não valida a geração de resultados, entrega de mensagens ou isolamento entre contas.

## Limites e persistência

Clientes, sessões e leads são mantidos no localStorage do navegador nesta implementação. A autenticação não torna esses registros automaticamente sincronizados com outros aparelhos. DISC tem consultas à nuvem; sua renderização não prova persistência de todas as operações. Essa limitação de armazenamento já está indicada no rodapé e deve ser considerada separadamente dos bugs acima.

Não foram executados: criação/edição/exclusão de cadastros, mudança de status de registros existentes, conversão de leads, salvamento de propostas, submissão de questionário, importação de laudos, geração por IA, geração/revogação de links, envio de e-mails/WhatsApp ou alteração de senha. Esses fluxos exigem uma base de teste apropriada para verificar gravação e leitura posterior sem atingir a operação.

## Evidências e repetição

- [Resultado consolidado dos 40 casos](auditoria-2026-10-27/admin-consolidado.json).
- [Mapeamento principal e metadados das páginas/formulários](auditoria-2026-10-27/admin-principal.json).
- [Consultas DISC e botões do CRM](auditoria-2026-10-27/admin-disc.json).
- [Confirmação dos filtros e navegação da agenda](auditoria-2026-10-27/admin-agenda.json).

Os relatórios HTML completos e screenshots privados estão nas pastas ignoradas `playwright-report-admin-final`, `playwright-report-admin-disc` e `playwright-report-admin-agenda`. Abrir, por exemplo, com `npx playwright show-report playwright-report-admin-final`. O relatório principal mantém duas falhas da primeira versão do teste da agenda, causadas pela diferença de capitalização/whitespace entre `innerText` e `textContent`; a confirmação separada passou nos dois dispositivos e substitui essas duas ocorrências no consolidado. Não foram contadas como bugs do site.

A senha não foi escrita no código, nos testes ou nos relatórios. O login foi feito sem trace. Os testes autenticados também desativam traces para evitar registrar cabeçalhos de sessão. A sessão temporária foi mantida em `.cache`, ignorada pelo Git, e seu arquivo foi removido ao concluir. Screenshots e snapshots privados podem conter a identidade exibida pela aplicação e os dados visíveis; não foram copiados para os artefatos versionáveis deste relatório.

Para repetir, forneça `AUDIT_LOGIN_EMAIL` e `AUDIT_LOGIN_PASSWORD` apenas no ambiente do processo e execute `node scripts/preparar-auditoria-admin.mjs`. Depois:

```powershell
$env:PLAYWRIGHT_BASE_URL = 'https://www.crescimentodeverdade.com.br'
$env:PLAYWRIGHT_ADMIN_STATE = '.cache/admin-audit/state.json'
$env:PLAYWRIGHT_AUDIT_LABEL = 'admin'
npx playwright test admin-
```

Remova as variáveis de credenciais imediatamente após o login e o arquivo temporário de sessão após a execução. Sem `PLAYWRIGHT_ADMIN_STATE`, os testes administrativos são pulados. As falhas conhecidas permanecem reproduzíveis; nenhuma correção do produto ou push foi feito nesta etapa.
