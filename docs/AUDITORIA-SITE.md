# Mapeamento do site com Playwright

Complemento: [auditoria autenticada do painel administrativo](AUDITORIA-ADMIN.md), concluída após o fornecimento de acesso, com quatro problemas adicionais confirmados.

Auditoria de 27/10/2026, por volta das 15h06–15h11 (America/Sao_Paulo).

Código local: `main`, commit `22e11f9`, atualizado do GitHub antes da instalação. Site publicado: `https://mymentor-dashboard.lovable.app`, que redirecionou para `https://www.crescimentodeverdade.com.br`. A versão exata do deploy não foi exposta; os resultados publicados foram medidos separadamente.

## Resultado

| Ambiente | Casos configurados | Passaram | Falharam | Pulados |
| --- | ---: | ---: | ---: | ---: |
| Local | 40 | 33 | 6 | 1 |
| Publicado | 40 | 33 | 6 | 1 |
| Total | 80 | 66 | 12 | 2 |

As 12 falhas representam **3 problemas distintos**, reproduzidos em desktop e celular nos dois ambientes. O caso pulado em cada ambiente é o menu móvel no projeto desktop. Não houve casos intermitentes nesta execução. As falhas foram mantidas como verificações reproduzíveis, sem alterar o comportamento do produto.

Navegador: Chromium, com desktop de 1440 × 900 e emulação Pixel 7 de 412 × 839 pixels CSS. A emulação não substitui um aparelho físico ou testes em Safari e Firefox.

## Problemas confirmados

### BUG-001 — Recuperação de senha indica um caminho que não contém a ação necessária

- Prioridade: média. Categoria: navegação e recuperação de acesso.
- Página: `/reset-password`, aberta sem sessão ou token válido.
- Reprodução: abrir a página, ler a orientação para voltar à página inicial e usar “Esqueci minha senha”, clicar em “Voltar para o início”.
- Encontrado: o destino é `/`, a landing page, onde não há “Esqueci minha senha”. O usuário precisa descobrir e abrir “Acessar sistema” para chegar ao formulário.
- Esperado: oferecer um caminho direto para `/acesso`, onde a recuperação está disponível, e ajustar a orientação para esse destino.
- Origem: `src/routes/reset-password.tsx`, bloco `linkValido === false`.
- Evidência publicada: [captura após clicar no retorno](auditoria-2026-10-27/publicado/falha-desktop-linha-84.png).
- Teste: `recuperação inválida oferece caminho direto para solicitar novo link`.

### BUG-002 — “Conheça o método” leva à seção Soluções

- Prioridade: baixa. Categoria: coerência entre chamada e destino.
- Página: `/`, chamada na área principal.
- Reprodução: localizar “Conheça o método” e verificar/seguir seu destino.
- Encontrado: `href="#solucoes"`, embora exista uma seção específica `id="metodo"` e o item “Método” do menu aponte para ela.
- Esperado: a chamada apontar para `#metodo`, ou ter um texto compatível com Soluções se esse for o destino desejado.
- Origem: `src/components/PublicLanding.tsx`, linha 70.
- Evidência: inventário de links em [paginas.json](auditoria-2026-10-27/publicado/paginas.json) e [captura publicada](auditoria-2026-10-27/publicado/falha-desktop-linha-79.png).
- Teste: `CTA Conheça o método aponta para a seção Método`.

### BUG-003 — Página 404 em inglês em um site em português

- Prioridade: baixa. Categoria: idioma e experiência de erro.
- Página: `/pagina-inexistente-auditoria` (qualquer endereço inexistente).
- Reprodução: abrir uma rota inexistente.
- Encontrado: “Page not found”, “The page you're looking for doesn't exist or has been moved.” e “Go home”, com o documento marcado `pt-BR`.
- Esperado: mensagem e ação de retorno em português.
- O status HTTP 404 está correto; o problema confirmado é de idioma.
- Origem: `src/routes/__root.tsx`, `NotFoundComponent`.
- Evidência publicada: [captura da página 404](auditoria-2026-10-27/publicado/falha-desktop-linha-91.png).
- Teste: `404 apresenta mensagem em português`.

## Mapa de cobertura

| Página/fluxo | O que foi verificado | Resultado |
| --- | --- | --- |
| `/` | Renderização, imagens, âncoras, largura, links e chamada do método | Carrega; BUG-002 |
| Menu móvel | Abrir, navegar até Método e fechar após o clique | Passou |
| `/acesso` | Renderização, campos obrigatórios, mostrar/ocultar senha, alternar cadastro/login, recuperação sem e-mail | Passou |
| `/reset-password` | Estado sem sessão/token e caminho para pedir novo link | Estado inválido funciona; BUG-001 |
| `/teste-disc/token-invalido-auditoria` | Rejeição de token com formato inválido | Mensagem de link inválido |
| `/plano-disc/token-invalido-auditoria` | Rejeição de token com formato inválido | Mensagem de acesso indisponível |
| Rota inexistente | Estado de erro e status HTTP | 404 correto; BUG-003 |
| `/painel` | Acesso anônimo | Redireciona para `/` |
| `/agenda` | Acesso anônimo | Redireciona para `/` |
| `/clientes` | Acesso anônimo | Redireciona para `/` |
| `/crm` | Acesso anônimo | Redireciona para `/` |
| `/disc` | Acesso anônimo | Redireciona para `/` |
| `/metodo` | Acesso anônimo | Redireciona para `/` |
| `/relatorios` | Acesso anônimo | Redireciona para `/` |
| `/propostas` | Acesso anônimo | Redireciona para `/` |
| `/dados` | Acesso anônimo | Redireciona para `/` |

Nas 12 capturas de páginas públicas de cada ambiente, não foram encontrados erros JavaScript não tratados, imagens quebradas, âncoras inexistentes, controles sem nome pela verificação básica implementada ou rolagem horizontal nas larguras testadas. Não houve requisições de rede malsucedidas; as únicas respostas HTTP de erro registradas foram os 404 solicitados intencionalmente. Isso não equivale a uma auditoria completa de acessibilidade, segurança ou disponibilidade dos serviços externos.

## Cobertura pendente

Esta primeira etapa verificou o acesso anônimo. Depois, o [complemento autenticado](AUDITORIA-ADMIN.md) cobriu o carregamento das nove telas internas, formulários sem gravação, busca, agenda, dados e consultas DISC. O redirecionamento de uma página não prova autorização das APIs ou isolamento de dados entre contas.

Ficaram fora da primeira execução: login com credenciais válidas, OAuth, entrega de e-mails, cadastro real, recuperação real de senha, tokens DISC válidos/expirados/revogados, respostas ao questionário, IA, compartilhamento de planos, persistência e comparação de números entre relatórios. O login válido foi concluído posteriormente no complemento; os limites dos testes internos estão documentados lá. Aqui foram usados apenas tokens de formato inválido. Não foram criadas contas, enviados e-mails ou alterados dados de clientes.

Os links externos de WhatsApp, Instagram e Maps foram inventariados; não foram acionados para contatar terceiros. A comparação visual entre versões depende da aprovação de screenshots de referência e não foi configurada como regressão automática nesta primeira execução.

## Executar novamente

```powershell
npm install
npx playwright install chromium
npm run test:e2e
npm run test:e2e:report
```

O servidor local é iniciado automaticamente na porta 4173. Para o site publicado:

```powershell
$env:PLAYWRIGHT_BASE_URL = 'https://mymentor-dashboard.lovable.app'
$env:PLAYWRIGHT_AUDIT_LABEL = 'publicado'
npm run test:e2e
npx playwright show-report playwright-report-publicado
Remove-Item Env:PLAYWRIGHT_BASE_URL, Env:PLAYWRIGHT_AUDIT_LABEL
```

Relatórios HTML e traces ficam em pastas ignoradas pelo Git: `playwright-report`, `test-results` e suas variantes com sufixo. Os testes retornam código de saída 1 enquanto os três problemas acima permanecerem; não se trata de falha na instalação.

Para preservar o inventário JSON e as capturas de falhas de uma nova execução:

```powershell
node scripts/exportar-auditoria.mjs test-results/results.json docs/auditoria-NOVA-DATA/local
node scripts/exportar-auditoria.mjs test-results-publicado/results.json docs/auditoria-NOVA-DATA/publicado
```

Evidências desta execução: [resumo local](auditoria-2026-10-27/local/resumo.json), [resumo publicado](auditoria-2026-10-27/publicado/resumo.json), [mapa local](auditoria-2026-10-27/local/paginas.json) e [mapa publicado](auditoria-2026-10-27/publicado/paginas.json).

Instalação: `@playwright/test` 1.64.1 em `devDependencies`, com Chromium disponível. `npm run typecheck` passou após a instalação. Os arquivos do produto não foram corrigidos nesta auditoria; a atualização inicial veio do GitHub e a instrumentação de testes permanece local, sem push.
