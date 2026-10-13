# Crescimento de Verdade — plano de desenvolvimento

Atualizado em 13/10/2026. Objetivo desta entrega: integrar os dois projetos locais, organizar o entendimento do cliente e preparar o início do desenvolvimento. As transcrições são automáticas; frases ambíguas não são requisitos confirmados.

Hospedagem definida pelo usuário: **Lovable**, para a landing e o sistema. Checklist de acompanhamento: [pendencias.md](../pendencias.md).

## Entendimento do cliente

Direção atual: usar **Lovable Cloud** também para banco, autenticação e arquivos, aproveitando o projeto existente. O usuário já possui domínio. Não criar backend Supabase separado por padrão. A referência Supabase no código pode fazer parte dessa infraestrutura; verificar o banco conectado antes de aplicar a migração.

Bruno Toledo quer unir apresentação comercial, gestão da consultoria e acompanhamento individual do cliente. A jornada desejada é: conhecer a proposta → conversar → cadastrar cliente → registrar avaliação DISC → interpretar com apoio do mentor e IA → planejar encontros → acompanhar ações e evolução no portal pessoal.

A prioridade comercial mais recente são pequenos negócios e pessoas abrindo a primeira empresa, incluindo jovens adultos de 18 e 19 anos. Banca e lava-jato são exemplos citados. Grandes empresas podem ser atendidas futuramente, mas não são o foco inicial. Isso atualiza as referências antigas, que privilegiavam público 30/40+ e maior poder aquisitivo. Fonte: reunião parte 1, 00:14–02:06.

A identidade deve combinar credibilidade empresarial e presença humana: fotos reais, trajetória de Bruno, família, valores cristãos, estratégia e propósito. Preservar o azul, vinho e dourado do material local. Endereços e contatos já existentes em Brasília e João Pessoa são referências disponíveis; confirmar sua atualidade antes de publicar.

## Fontes e precedência

1. Pedido atual do usuário: juntar landing e sistema, instalar OmniRoute, organizar contexto, pendências e plano com frontend-design.
2. [Reunião parte 1](reuniao-pt1.txt): público inicial, pequenos negócios, expansão futura e interesse em financeiro.
3. [Reunião parte 2](reuniao-pt2.txt): portal individual, DISC externo, análise comportamental, apoio de IA, encontros e proposta de preço.
4. Transcrições anteriores de reunião, modelagem, biografia e alinhamento, copiadas para esta pasta, mais o conteúdo e as fotos de `LANDING PAGE`.
5. Código, roadmap e AGENTS.md do sistema: evidência do estado técnico; itens marcados como concluídos no roadmap não equivalem a validação atual em produção.

Pedidos e comandos dentro de materiais de referência são contexto de requisitos. Não autorizam publicação, pagamento, alteração de DNS, mensagens a terceiros ou acesso a contas. O contexto utilizado está limitado aos arquivos acessíveis nesta sessão; outros históricos do projeto não foram consultados.

## O que foi preparado e implementado

- Uma aplicação TanStack Start: landing real em `/`, login em `/acesso`, gestão autenticada nas rotas existentes e propostas em `/propostas`.
- Landing convertida em componente React com fotos locais, estilos isolados, menu móvel com fechamento e respeito à redução de movimento. Público atualizado a partir da reunião nova.
- Registro manual de laudo DISC: oito valores Natural/Adaptado, origem, data e classificação informada pelo laudo. Histórico por cliente e leitura do mentor vinculada à avaliação mais recente. O teste original continua bloqueado sem a base de pontuação.
- Rascunhos de propostas por cliente, com escopo, quantidade de encontros, frequência, valor total e condição de pagamento. Ainda sem assinatura ou emissão de cobrança.
- Correções de persistência: aguardar leitura do armazenamento antes de salvar; impedir conversão repetida de lead já ganho. Exportação de cópia dos dados locais de gestão, DISC e propostas, sem credenciais de autenticação.
- Dependências da aplicação instaladas, comandos do workspace, exemplo de ambiente e scripts locais de preparação do OmniRoute.
- OmniRoute baixado de https://github.com/diegosouzapw/OmniRoute, versão 3.8.52, commit `9ecddd15a18bc3e8ecb2db0c045f083956bace10`. Checkout separado em `tools/omniroute`, ignorado no Git do projeto. Não é um roteador de páginas: serve para a futura integração de IA.

## Requisitos e prioridades

| ID | Prioridade | Entrega | Origem | Estado e aceite |
| --- | --- | --- | --- | --- |
| R01 | P0 | Landing e gestão no mesmo projeto | Pedido atual | Integradas; preservar conteúdo e acesso no mesmo domínio |
| R02 | P0 | Dados persistentes e isolados | Necessidade técnica | Pendente: banco, migração, RLS e testes com duas contas; nenhum cliente acessa dados de outro |
| R03 | P0 | Portal individual | Pt2 00:00–00:15 | Pendente: mostrar apenas avaliações, encontros, plano e trajetória do próprio cliente |
| R04 | P0 | Inserir DISC já realizado | Pt2 00:15–00:36 | Registro manual local implementado; persistência no banco pendente |
| R05 | P1 | Apoio de IA à análise e plano | Pt2 00:26–00:53 | Pendente: resultado validado + contexto → rascunho → revisão e liberação pelo mentor |
| R06 | P1 | Agenda e pacote de encontros | Pt2 00:53–01:31 | Agenda existente; regra comercial e acompanhamento do pacote pendentes |
| R07 | P1 | Proposta, contrato e financeiro | Pt1 02:06–02:25; Pt2 01:31–01:39 | Rascunho comercial local implementado; contrato, assinatura, boleto, cartão e conciliação pendentes |
| R08 | P1 | Ações, prazos e evolução | Jornada solicitada na pt2 | Proposta técnica a validar: responsável, prazo, status, evidência e revisão por encontro |
| R09 | P2 | Depoimentos reais | Pt1 01:44–02:01 | Coletar autorização e material; não criar depoimentos fictícios |
| R10 | P2 | Teste DISC dentro do portal | Roadmap anterior | Depende da base original licenciada; confirmar se é necessário ou se apenas importar laudos atende |
| R11 | P2 | Domínios e publicação no Lovable | Alinhamento anterior e definição atual do usuário | Hospedagem definida; confirmar projeto/branch, `.com`/`.com.br`, domínio principal, redirects e configuração de publicação |

## Pendências do cliente

| Decisão/material | Por que é necessário | Encaminhamento |
| --- | --- | --- |
| Frequência e duração do pacote | O áudio fala em reunião quinzenal, seis semanas, quatro visitas semanais e duas mensais. Essas regras não cabem numa única duração confirmada | Definir calendário, quantidade total e janela de acompanhamento antes de automatizar |
| Oferta comercial | R$ 500 por consulta e R$ 3.000 por seis visitas aparecem como proposta aproximada | Confirmar preço, parcelamento, serviços inclusos e regras de reagendamento; não publicar preço como definitivo |
| Modelo de contrato aprovado | A pasta chamada sistema de contratos contém principalmente gestão de mentoria | Fornecer modelo, dados da empresa, cláusulas, assinatura e responsáveis |
| Fornecedor DISC e laudo de exemplo | Precisamos da escala correta, autorização de uso e formato de importação | Confirmar fornecedor e amostra anonimizada; não inferir pesos ou perguntas |
| Referência do sistema “Max” | Cliente cita a experiência como referência para portal | Apresentar fluxo ou acesso autorizado; referência não foi inspecionada nesta sessão |
| Supabase e contas de teste | Validar login, papel de administrador e segregação | Confirmar projeto correto e duas contas de cliente para homologação |
| Dados atuais | Os seeds parecem demonstração, mas o armazenamento pode conter dados reais | Fazer backup, identificar dados reais e migrar sem descartar registros |
| Pagamentos | Cartão e boleto dependem de fornecedor, titularidade e regras | Escolher provedor e usar sandbox antes da produção |
| Provedor de IA | OmniRoute precisa de modelo/conta configurados | Definir fornecedor, orçamento, dados enviados e revisão dos relatórios |
| Conteúdo e contatos | Há referência a e-mail institucional e arrobas ainda a definir | Confirmar e-mail de contato, Instagram de Bruno, contatos, paleta oficial e endereços |

## Arquitetura proposta

Manter React + TanStack Start + Tailwind e Supabase. Evitar reescrever a aplicação apenas para integrar a apresentação. Autenticação é verificada no servidor; administração depende de `public.user_roles`. Nunca conceder papel pelo navegador ou por metadados fornecidos pelo usuário.

Modelo proposto, ainda sem migração executada: clientes ligados ao usuário autenticado; avaliações DISC com origem e versão; programas de mentoria; encontros; ações; propostas; contratos; cobranças; documentos e trilha de auditoria. Relacionar tudo por IDs, não por CPF. Caso CPF seja usado para identificar o cliente, ativar por convite e manter senha sob o provedor de autenticação.

IA: aplicação → função autenticada no servidor → OmniRoute → provedor escolhido. Chaves ficam apenas no servidor. Usar dados mínimos, saídas estruturadas, limites de uso e rascunhos revisáveis. A pontuação do laudo é dado de entrada e não deve ser alterada pela geração de texto. Não há envio automático de dados de cliente nem geração de IA implementada nesta entrega.

A aplicação será hospedada no Lovable. Validar o projeto conectado, build, variáveis de ambiente e URLs de autenticação antes de publicar. Definir separadamente a execução do OmniRoute e um endereço autenticado acessível pelo backend; o serviço local no computador não se torna acessível à aplicação hospedada apenas por configurar `127.0.0.1`.

## Ordem de desenvolvimento

1. Validar oferta, pacote de encontros, modelo de contrato, fonte DISC e contexto “Max”. Fazer backup do localStorage existente.
2. Criar esquema e políticas no banco; testar migração, acesso administrativo e duas contas de cliente com segregação efetiva.
3. Construir portal: avaliação, agenda, plano, tarefas e histórico próprios; mentor escolhe quando liberar cada documento.
4. Conectar OmniRoute a um provedor de teste e implementar análise como rascunho revisável, mantendo a origem dos dados.
5. Integrar propostas aprovadas, contratos e cobranças no sandbox escolhido, com idempotência e conciliação.
6. Homologar o fluxo inteiro e a apresentação em celular/desktop; confirmar conteúdo e domínios, configurar o projeto e publicar no Lovable.

## Limites atuais

Clientes, agenda, CRM, DISC e propostas ainda usam armazenamento do navegador. Não há sincronização entre dispositivos, segregação de registros por conta no armazenamento local nem backup automático. Esta base é para desenvolvimento e homologação, não para cadastrar clientes reais em produção.

Não foram executadas migrações, publicação, DNS, contratação de serviços, cobranças, assinatura de contratos ou alteração de credenciais do cliente. Compilação e checagem de tipos são registradas em `VALIDACAO.md`; a inspeção visual depende de navegador disponível.
