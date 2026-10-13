# Integração com o repositório informado

Destino correto: https://github.com/pietrotoledo/mymentor-dashboard, branch `main`.

A captura do usuário mostrou que o projeto Lovable está conectado a `mymentor-dashboard/main`. A entrega foi portada seletivamente para este histórico existente, preservando autenticação, configurações, README e ambiente original. O repositório anterior `crm-crescimento-de-verdade` foi um destino incorreto e sua exclusão foi autorizada pelo usuário após backup. O texto abaixo registra o histórico dessa entrega anterior.

Em 13/10/2026, o repositório estava vazio, com `main` como nome padrão e sem commits ou refs. Por isso não foi possível comparar com o código publicado no Lovable. O usuário informou ter criado o repositório e conectado ao projeto Lovable existente.

A base inicial de `main` contém apenas documentação do repositório. A aplicação foi preparada na branch `codex/integracao-landing-crm`, para revisão antes de integração em `main`. Não houve reescrita de histórico, alteração de domínio ou execução de migração remota.

O código está na raiz, com scripts e testes adaptados a este layout. A configuração mantém o backend Lovable Cloud existente como prioridade. Credenciais, dados reais, áudios e runtime OmniRoute ficaram fora do repositório.

Verificações desta entrega: instalação pelo lockfile, TypeScript, build, seis testes de backup e oito testes de banco efêmero. Os testes de banco usam fixtures e não validam o schema remoto do Cloud.

Para validar a sincronização, conferir no editor Lovable se o projeto aponta exatamente para este repositório e qual branch está ativa. O PR em rascunho não modifica a aplicação na branch principal. A aplicação da migração dependerá da conferência do banco existente e dos dados reais.
