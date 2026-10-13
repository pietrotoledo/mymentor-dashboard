# Etapa 3 — base do banco e acesso por cliente

Migração neste repositório: `supabase/migrations/20261013190000_cv_base.sql`.

Estado: preparada e executada em PostgreSQL local de teste com PGlite 0.5.9. Não aplicada ao Supabase remoto e ainda não utilizada pelas telas da aplicação.

## Estrutura

Direção atual: usar o banco do **Lovable Cloud** do projeto existente. A estrutura local segue os contratos Supabase do código; confirmar esses contratos e a referência do banco no Cloud antes de aplicar. Não criar banco separado nem trocar a conexão automaticamente. As menções ao Supabase neste documento não impõem uma conta externa.

| Tabela | Finalidade | Acesso do cliente |
| --- | --- | --- |
| cv_clientes | Cadastro mínimo e vínculo com conta autenticada | Somente seu cadastro vinculado |
| cv_cliente_detalhes | Objetivo, condições da mentoria e snapshot legado completo | Sem acesso direto |
| cv_leads | CRM e observações internas | Sem acesso direto |
| cv_sessoes | Encontros e notas do mentor | Sem acesso direto |
| cv_disc_avaliacoes | Laudo original, perfis e interpretação separada | Sem acesso direto |
| cv_acoes | Ações, prazos, evidências e revisão | Sem acesso direto nesta base |
| cv_propostas | Escopo e condições comerciais | Sem acesso direto |
| cv_contratos | Rascunhos e dados de assinatura | Sem acesso direto |
| cv_portal_documentos | Conteúdo revisado para o portal | Somente documentos próprios publicados |

Dados internos não são expostos ao cliente apenas por existir um vínculo. O mentor terá de liberar uma cópia específica em `cv_portal_documentos`. Essa separação evita entregar notas privadas junto com uma ficha ou laudo. A tela do portal e o processo de publicação ainda serão implementados.

Os IDs locais são preservados como texto. Chaves e referências incluem `owner_id`, impedindo ligar uma proposta ou sessão ao cliente de outro dono. Nenhuma conta recebe papel administrativo pela migração. Escrita exige dono autenticado e papel `admin` existente em `public.user_roles`.

A migração cria apenas tabelas e funções novas. Pré-condições: `auth.users`, `auth.uid()`, `public.user_roles` e roles de acesso do Supabase existentes. Conferir essas estruturas no ambiente de destino antes de aplicar; não executar o arquivo novamente depois de registrado no histórico de migrações.

## Testes

```powershell
npm install --prefix .cache/db-validation @electric-sql/pglite@0.5.9 --cache .cache/npm --no-audit --no-fund
npm run test:db
```

O teste usa banco efêmero, contas fictícias e uma simulação das estruturas de autenticação do Supabase. Oito verificações passaram: RLS em todas as tabelas; funções privilegiadas privadas; isolamento de administradores; leitura do próprio cliente; bloqueio de alterações do cliente; bloqueio de usuário sem vínculo e visitante; integridade de referências/JSON/publicação; perda de permissão após remoção do papel administrativo.

Referências usadas para as políticas: [RLS do Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security) e [funções de segurança fora dos schemas expostos](https://supabase.com/docs/guides/troubleshooting/do-i-need-to-expose-security-definer-functions-in-row-level-security-policies-iI0uOw). Ambiente de teste: [API PGlite](https://pglite.dev/docs/api).

## Próxima etapa conectada

1. Confirmar acesso ao projeto Lovable informado e ao Supabase `yjhtmodhnaeqgktlafxg`, incluindo schema remoto e vínculo Git.
2. Obter a cópia completa e o inventário revisado dos registros reais da etapa 2.
3. Aplicar a migração pelo fluxo autorizado do projeto e regenerar os tipos do banco.
4. Implementar importação validada e transacional, com comparação de IDs e contagens antes/depois, preservando o original local.
5. Substituir a persistência local nas telas e então construir o portal individual.

Lovable e Supabase foram encontrados como integrações disponíveis, mas a instalação e a conexão ainda não foram confirmadas nesta sessão. Não há alteração no banco remoto nem teste de login real do cliente nesta etapa.
