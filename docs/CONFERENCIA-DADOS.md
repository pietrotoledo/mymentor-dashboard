# Etapa 2 — conferência antes da migração

A tela `/dados`, disponível à gestão autenticada, permite conferir registros deste navegador ou selecionar uma cópia JSON exportada. Tudo ocorre localmente: não envia o arquivo ao servidor nem executa migração.

O inventário conta clientes, sessões, leads, avaliações DISC, propostas e rascunhos. Compara IDs sem normalizar seu conteúdo e informa duplicidades ou referências a clientes ausentes. Valida o envelope e a estrutura mínima necessária à conferência; não substitui a validação completa de cada registro na importação para o banco.

A classificação entre dados reais, demonstração ou mistura é feita pelo responsável pelos registros. O relatório revisado pode ser exportado sem o conteúdo completo das fichas. Guarde separadamente a cópia original.

## Preservação e recuperação

- Uma leitura inválida da gestão impede que o sistema sobrescreva a cópia existente com os exemplos iniciais.
- `Exportar dados salvos` preserva a cópia armazenada. Erros de acesso aparecem na interface.
- Quando a gravação falha, `Exportar alterações da sessão` recupera clientes, sessões e leads do estado atual em memória. As demais coleções são lidas do armazenamento quando possível; o arquivo registra avisos se estiverem indisponíveis.
- A exportação da sessão não modifica a cópia salva original. A classificação e a conferência também não alteram registros.

## Verificação

Seis testes locais passaram: envelope válido; duplicidades/vínculos; corrupção; chaves inesperadas/tamanho; IDs com espaços; recuperação com armazenamento bloqueado. TypeScript e build passaram, e o agente revisor conferiu as correções de preservação e exportação.

Pendente com dados reais: abrir a tela no navegador em que a gestão foi utilizada, exportar a cópia, revisar sua classificação e guardar o inventário. Não há navegador conectado disponível nesta sessão para realizar essa conferência sobre os registros do usuário.
