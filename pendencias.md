# Pendências — Crescimento de Verdade

Atualizado em 13/10/2026. Base: duas reuniões novas, referências anteriores e estado atual do código. Plano detalhado: [docs/PLANO-DO-PROJETO.md](docs/PLANO-DO-PROJETO.md).

## Decisão confirmada

Destino corrigido pela captura do Lovable: `pietrotoledo/mymentor-dashboard/main`. Integração portada seletivamente sobre o código existente; backend, autenticação e domínio preservados. A exclusão do repositório anterior `crm-crescimento-de-verdade` foi autorizada após backup. Referências anteriores a esse repositório são históricas.

Repositório de destino informado e conexão declarada pelo usuário: `pietrotoledo/crm-crescimento-de-verdade`. Branch de integração: `codex/integracao-landing-crm`; origem estava vazia. Conferência de sincronização no editor ainda pendente. Veja [INTEGRACAO-GITHUB.md](docs/INTEGRACAO-GITHUB.md).

- [x] Priorizar **Lovable Cloud** para banco, login e arquivos do projeto existente. Não exigir uma conta Supabase separada.
- [x] Domínio já adquirido pelo usuário; verificar sua conexão ao projeto.

Atualização de direção: as referências abaixo a acesso Supabase remoto significam conferir o backend já conectado ao Lovable. Uma integração Supabase separada é opcional. Antes de qualquer migração, confirmar o banco Cloud existente e preservar seus dados.

- [x] Hospedagem da landing e do sistema no **Lovable**, conforme definição do usuário. A escolha da hospedagem não está mais pendente.

## P0 — Base para continuar o desenvolvimento

Execução em sequência: etapa 1 (marca e preparação local Lovable) implementada e verificada. Projeto de destino informado: [Lovable](https://lovable.dev/projects/c09fbe28-a3f1-4046-b26f-431857269198). Vínculo remoto ainda não confirmado. Evidências em [PREPARACAO-LOVABLE.md](docs/PREPARACAO-LOVABLE.md).

- [x] Aplicar a logo original da landing à gestão, ao acesso e ao ícone do site.
- [x] Registrar o projeto Lovable de destino na configuração local.
- [x] Criar verificação de ambiente local e cópia da aplicação com manifesto, sem credenciais.
- [x] Verificar TypeScript e build local da aplicação após a integração da marca.
- [x] Implementar `/dados` para inventário local, conferência de vínculos e classificação manual da cópia.
- [x] Preservar cópias ilegíveis e permitir recuperação da gestão em memória quando a gravação falha.
- [x] Validar a conferência com seis testes, TypeScript, build e revisão do agente.

Etapa 2 implementada; exportação e classificação dos registros reais ainda dependem do navegador do responsável. Evidências em [CONFERENCIA-DADOS.md](docs/CONFERENCIA-DADOS.md).

- [x] Preparar migração aditiva com nove tabelas, preservação de IDs e dados privados separados.
- [x] Testar as políticas de acesso no PostgreSQL local com administradores e clientes fictícios (oito testes).

Etapa 3 preparada e testada localmente; aplicação no Supabase remoto pendente. Evidências em [BASE-BANCO.md](docs/BASE-BANCO.md). Próxima etapa: conferir schema remoto e cópia real, aplicar migração e implementar importação/persistência. Lovable e Supabase estão disponíveis para instalação, mas ainda não foram confirmados como conectados nesta sessão.

- [ ] Identificar o projeto Lovable de destino e confirmar o repositório/branch conectado para receber a aplicação integrada.
- [ ] Validar a configuração de build e execução do projeto atual no Lovable.
- [ ] Confirmar o banco Cloud do projeto Lovable e reconciliar a referência local `yjhtmodhnaeqgktlafxg`, preservando a conexão existente.
- [ ] Exportar os dados locais e identificar quais registros são reais e quais são demonstração antes da migração.
- [ ] Criar o esquema do banco para clientes, avaliações DISC, encontros, ações, propostas e contratos.
- [ ] Migrar os registros do navegador para o banco, preservando IDs, vínculos e histórico.
- [ ] Implementar políticas de acesso por usuário e validar com administrador e duas contas de clientes.
- [ ] Construir o portal individual: avaliações, agenda, plano, documentos liberados e trajetória do próprio cliente.
- [ ] Persistir no banco o registro manual DISC e as propostas já implementados localmente.

## Definições e materiais do cliente

- [ ] Confirmar quantidade, frequência e duração dos encontros. O áudio menciona quinzenal, seis semanas, quatro visitas semanais e duas mensais; não há calendário definitivo.
- [ ] Confirmar a oferta comercial. R$ 500 por consulta e R$ 3.000 por seis encontros são valores aproximados citados, ainda sem validação final.
- [ ] Definir parcelamento, vencimentos, serviços inclusos e regras de reagendamento/cancelamento.
- [ ] Fornecer o modelo de contrato aprovado, dados da empresa e responsáveis pela assinatura.
- [ ] Confirmar fornecedor DISC, escala dos resultados, autorização de uso e fornecer laudo de exemplo anonimizado.
- [ ] Decidir se o sistema apenas registrará laudos externos ou também aplicará o teste DISC. Para aplicar o teste, fornecer a base original de perguntas, pesos e conversão.
- [ ] Apresentar a referência do sistema “Max” citada pelo cliente para alinhar o portal.
- [ ] Confirmar e-mail de contato, arrobas, telefones, endereços e paleta oficial.
- [ ] Fornecer depoimentos reais e autorização para uso na apresentação.

## P1 — Mentoria, IA e financeiro

- [ ] Implementar acompanhamento do pacote de encontros e regras de agenda após a definição comercial.
- [ ] Definir ações por cliente, com responsável, prazo, status, evidência e revisão pelo mentor.
- [ ] Escolher provedor/modelo de IA, orçamento e dados necessários à análise.
- [ ] Definir onde o serviço OmniRoute será executado e como o backend hospedado no Lovable o acessará com autenticação. O endereço local `127.0.0.1:20128` não é o endereço do computador do usuário para uma aplicação remota.
- [ ] Implementar a integração de IA no servidor, mantendo as chaves fora do navegador.
- [ ] Gerar análises e planos como rascunhos revisáveis; o mentor aprova antes de liberar ao cliente. Preservar a pontuação do laudo.
- [ ] Evoluir os rascunhos de propostas para contratos a partir do modelo aprovado.
- [ ] Escolher e integrar o fornecedor de assinatura.
- [ ] Escolher provedor de boleto/cartão e validar cobranças, parcelamento, confirmação e conciliação em ambiente de teste.

## P2 — Homologação e publicação no Lovable

- [ ] Conferir a landing e as telas internas em desktop e celular, incluindo menu, foco de teclado e formulários.
- [ ] Testar login, recuperação de senha, acesso administrativo e portal com contas reais de homologação.
- [ ] Testar registro e histórico DISC, leitura do mentor, propostas e exportação dos dados.
- [ ] Testar o fluxo completo: apresentação → contato → cadastro → proposta → contrato → avaliação → encontros → acompanhamento.
- [ ] Confirmar domínio principal e uso de `.com`/`.com.br`; planejar redirecionamentos e conexão dos domínios ao Lovable.
- [ ] Configurar URLs autorizadas de autenticação e recuperação de senha para o endereço final.
- [ ] Publicar no projeto Lovable definido e verificar o funcionamento no endereço publicado.

## Já preparado

- [x] Navegação lateral esquerda com logo, nomes das seções e menu móvel.
- [x] Pesquisa de clientes por nome, empresa, e-mail, telefone e objetivo; filtros e ordenação.
- [x] Detalhes e edição de cadastro, status/fase rotulados e conclusão sem exclusão de histórico.
- [x] Busca no cabeçalho, atalhos no painel e abertura de DISC com o cliente selecionado.

- [x] Landing incorporada ao sistema, com acesso em `/acesso` e identidade visual preservada.
- [x] Público inicial ajustado para pequenos negócios e primeiro empreendimento.
- [x] Registro manual e histórico local DISC.
- [x] Rascunhos locais de propostas comerciais.
- [x] Exportação de cópia dos dados locais.
- [x] OmniRoute instalado e inicialização local verificada; provedor de IA ainda não conectado.
- [x] Transcrições e plano registrados; compilação e TypeScript verificados na preparação anterior.

Os recursos locais ainda precisam de persistência no banco e homologação. Nenhuma publicação no Lovable foi feita nesta etapa.
