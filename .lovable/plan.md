# Histórico DISC e recomendações personalizadas

## Objetivo
Transformar o DISC em um histórico útil dentro de cada cliente, permitindo registrar resultados validados e gerar orientações de mentoria personalizadas.

## Entregas
- Adicionar um formulário para o mentor registrar a data, os percentuais D/I/S/C dos perfis Natural e Adaptado e observações do resultado validado.
- Salvar cada avaliação no histórico do cliente, sem depender da tabela pendente do teste automático.
- Exibir no cadastro de cada cliente a quantidade de avaliações e acesso direto aos relatórios anteriores.
- Criar uma visualização detalhada de cada relatório com pontuações, predominância, observações e recomendações já geradas.
- Integrar o Lovable AI para produzir recomendações práticas de mentoria a partir do perfil validado, objetivo, empresa e fase do cliente.
- Manter a IA separada do cálculo: ela interpreta apenas os valores que o mentor confirmou e nunca altera a pontuação DISC.

## Detalhes técnicos
- Manter os registros DISC no armazenamento atual do navegador, alinhado aos demais dados simulados do sistema.
- Executar a geração de recomendações somente no servidor, com autenticação e a chave do Lovable AI protegida.
- Validar entradas e mostrar erros de limite, créditos ou configuração de forma clara.
- Verificar o fluxo completo em desktop e celular.
