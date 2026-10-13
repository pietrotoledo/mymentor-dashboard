# Preparação para o Lovable

Projeto definido pelo usuário: https://lovable.dev/projects/c09fbe28-a3f1-4046-b26f-431857269198.

## Etapa 1 — identidade e configuração local

A logo original da landing está aplicada à gestão, ao acesso e ao ícone do site. O arquivo público tem o mesmo SHA-256 da referência original. A base branca da imagem foi preservada para leitura no cabeçalho azul.

O destino está registrado em `lovable.config.json`. A configuração local aponta para o Supabase `yjhtmodhnaeqgktlafxg`. `npm run lovable:check` verifica variáveis, referência do projeto, uso de chaves públicas e arquivos necessários sem imprimir credenciais. Isso não comprova a configuração do ambiente remoto.

A verificação considera `.env`, `.env.local`, `.env.production` e `.env.production.local`, com precedência do ambiente do processo. Para verificar desenvolvimento, execute `npm run lovable:check -- --development`. O resultado verifica presença, referência e tipo das chaves; não prova sua validade ou acesso remoto.

`npm run lovable:prepare` cria uma cópia nova da aplicação em `artifacts/lovable/<timestamp>`, com `package.json`, fontes, assets e configuração na raiz. O manifesto `ENTREGA.json` registra hashes dos arquivos. Não copia `.env`, Git, dependências instaladas, logs ou o serviço OmniRoute; o exemplo de ambiente sem credenciais é incluído. A operação não publica nem altera o repositório conectado.

## Evidência do repositório

O Git local está na pasta pai de `SITES`; origin é `pietrotoledo/crescimento-de-verdade` e a branch local é `main`. Ele rastreia a landing antiga em `CODIGO`, enquanto `SITES` ainda não está rastreado. Esses dados não confirmam o vínculo deste projeto Lovable com aquele repositório/branch. As exclusões existentes de `CODIGO` foram preservadas.

O link do editor não pôde ser acessado pela ferramenta de leitura web desta sessão. Confirmar o repositório conectado no editor antes de sincronizar a cópia preparada. Não alterar `.lovable/project.json` para inventar campos de vínculo; ele contém somente metadados do template.

## Verificação

- Check local do Lovable: sem erros; vínculo remoto e ambiente remoto ainda não verificados.
- TypeScript: passou após as alterações de marca.
- Build: código 0, registrado em `.logs/build.txt`.
- Entrega local inicial: 125 arquivos com manifesto; não publicada.

## Próxima etapa

Preparar o inventário dos dados locais antes de qualquer migração. A classificação entre reais e demonstração deve ser revisada pelo responsável pelos registros. Não inferir essa classificação pelo nome do cliente ou pelo preço.
