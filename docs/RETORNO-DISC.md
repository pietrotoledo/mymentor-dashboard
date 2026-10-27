# Retorno dos testes DISC ao painel

Alteração de 27/10/2026. Implementada e validada com o painel local e o fluxo público existente. Após a sincronização da `main`, a publicação do site deve ser conferida no Lovable.

## Problema corrigido

O envio público já finalizava a linha de `disc_convites` na nuvem com as 24 respostas, os perfis e a data. O painel consultava apenas o cliente selecionado, uma vez ao abrir, sem atualizar automaticamente nem exibir falhas de consulta. Depois copiava o resultado para o localStorage. Isso deixava o retorno difícil de perceber e dependente do navegador/seleção usada.

## Comportamento novo

- A tela DISC mostra **Testes DISC enviados e recebidos**, com nome, data e estado de cada teste.
- Sem cliente selecionado, aparece a lista do profissional autenticado. A seleção filtra os testes daquele cliente.
- A lista é consultada a cada 10 segundos com a aba ativa, ao recuperar o foco/conexão e pelo botão **Atualizar respostas**.
- O resultado respondido entra diretamente no histórico a partir da nuvem, sem precisar importá-lo para o navegador. **Ver resultado** abre o cliente e a avaliação escolhida; **Ver todo o histórico** retorna à lista completa daquele cliente.
- Um convite continua acessível quando o cliente não existe na cópia local do cadastro: o nome e o vínculo são recuperados do próprio convite.
- Pendências e registros com dados incompletos não são apresentados como resultados completos. Falhas de consulta exibem mensagem e possibilidade de tentar novamente.
- Novos convites são criados no servidor com token aleatório de 64 caracteres hexadecimais. Criação e consulta exigem autenticação, papel de administrador verificado no servidor e escopo do `owner_id`.
- O cálculo DISC, as tabelas de pontuação e a finalização pública das respostas permaneceram os existentes. As respostas/perfis da nuvem prevalecem sobre cópias locais; anotações locais são preservadas, sem duplicar o histórico.

Não houve alteração de schema ou migração. A implementação usa a tabela `disc_convites` que já recebe os testes públicos. Anotações e outras operações manuais que já usavam localStorage continuam seguindo esse comportamento; esta correção trata especificamente do recebimento dos testes por link.

## Validação

1. `npm run typecheck`.
2. `npm run build`.
3. `npm run test:disc-retorno`: quatro testes de vínculo, validação de resultado, ausência de duplicação, preservação das anotações e reconstrução em navegador sem histórico.
4. Playwright: abertura da tela DISC em desktop e Pixel 7 emulado, sem erro JavaScript, erro HTTP, imagem quebrada ou rolagem horizontal nas larguras verificadas.
5. Teste integrado com um convite sintético temporário: criação pela interface local corrigida, resposta dos 24 grupos pelo site público existente, recebimento automático no painel aberto e consulta em outro contexto sem cadastro/histórico local. O cliente selecionado e o perfil `I/C` foram conferidos. O convite temporário foi excluído ao final e sua ausência no banco foi confirmada.

O teste integrado foi repetido após fortalecer a verificação de seleção do cliente, com sucesso e limpeza confirmada em ambas as execuções. Nenhum cadastro real foi editado. Não foram enviados e-mails ou mensagens.

Evidência sem credenciais: [resultado integrado](disc-retorno/resultado.json) e [captura do resultado recebido](disc-retorno/resultado-recebido.png). O painel mostrado é a versão local; o formulário público usa a versão já publicada, cujo envio não precisou ser alterado.

## Repetição do teste integrado

O script `scripts/testar-retorno-disc.mjs` cria e remove um convite sintético na nuvem, usando uma sessão de administrador em `.cache/admin-audit/state.json`. Exige a opção explícita `DISC_LIVE_TEST=1`. Não deve ser executado como teste automático comum de CI. O servidor local precisa estar em execução. A senha não está no script, e tokens não são incluídos no resultado exportado.

Para disponibilizar a correção aos usuários, é necessário enviar os arquivos ao repositório conectado e publicar/sincronizar a versão no Lovable. Não basta atualizar somente a página do navegador do site atual.
