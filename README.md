# Crescimento de Verdade - Mentoria e Consultoria

Auditoria com Playwright: [mapa de páginas, problemas e evidências](docs/AUDITORIA-SITE.md). Executar: `npm run test:e2e`; abrir relatório: `npm run test:e2e:report`.

Complemento: [auditoria do painel administrativo](docs/AUDITORIA-ADMIN.md). Os testes administrativos exigem uma sessão privada e são pulados sem ela.

tenho um negocio de mentoria, monta pra mim um SISTEMA que me ajuda a a atender, gerenciar e entregar para os meus clientes, monta pra mim o frontend, esse sistema é pra gerenciar minha agenda, cadastrar meus clientes, gerar relatórios.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://mymentor-dashboard.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c09fbe28-a3f1-4046-b26f-431857269198).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Atualização de integração: landing com fotos e logo original, acesso em `/acesso`, propostas e conferência de dados em `/dados`. As telas ainda usam armazenamento local. A migração aditiva em `supabase/migrations` foi testada localmente e não foi executada no banco remoto nesta entrega.

Verificações: `npm run typecheck`, `npm run test:backup` e `npm run build`. Para os testes de banco: instale `@electric-sql/pglite@0.5.9` em `.cache/db-validation` e execute `npm run test:db`.

O backend Cloud, suas integrações de autenticação, o arquivo de ambiente existente e o histórico deste repositório foram preservados. Não foram enviados áudios, transcrições brutas, dados reais ou runtime OmniRoute.

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
