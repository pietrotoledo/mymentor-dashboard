# Gestão: navegação e clientes

Direção: facilitar as tarefas diárias do mentor com navegação previsível, leitura confortável e ações descritas em palavras. A idade próxima de 50 anos orienta conforto visual sem presumir dificuldade com tecnologia.

Tokens: azul profundo #0F2538 na navegação; azul #17344D nas ações; vinho #702A36 para detalhes da marca; dourado #C4A45F para o estado ativo; papel frio #F5F7F9 no conteúdo; tinta #17191C no texto. Preservar a logo original. Manrope no corpo e Sora em títulos curtos da gestão.

Layout alinhado à esquerda: barra fixa com nomes completos das seções; conteúdo com cabeçalho claro, pesquisa e ações da página. No celular, um botão Menu abre a navegação pelo lado esquerdo. Remover a barra inferior com nove alvos pequenos.

```text
logo / nome       pesquisa de clientes           conta
Início            título                         ação
Clientes          pesquisa + filtros
Agenda            resultado / fichas legíveis
Funil de contatos detalhes / editar / DISC
...               mensagens após salvar
```

Revisão do plano: manter a marca no menu e privilegiar tarefas, evitando gráficos e decoração no espaço da pesquisa. Texto de contato de 14–16 px, alvos de pelo menos 44 px e rótulos visíveis. Busca por múltiplos campos, sem depender de acentos; filtros com limpeza e estados vazios orientadores. Edição preserva o contexto da lista; concluir o acompanhamento preserva o cadastro e o histórico. Nenhuma mudança nas permissões administrativas do servidor.

Implementação: sidebar com menu móvel acessível, busca no cabeçalho e atalhos no início; clientes com filtros, edição, detalhes e conclusão de acompanhamento sem apagar registros. DISC recebe o cliente pela URL e recupera o rascunho desse cliente. Valores monetários exibem centavos. Busca e validação numérica possuem cinco testes; TypeScript e build verificam a integração. A inspeção visual e o teste interativo no navegador ficam pendentes, pois não há navegador conectado nesta sessão.
