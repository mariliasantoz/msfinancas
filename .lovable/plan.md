# Recuperar a exibição dos dados financeiros

## Diagnóstico confirmado

- Os dados continuam no Lovable Cloud: 2.919 lançamentos, 9 cartões, 10 categorias, 5 categorias de receita e 4 registros de histórico de adiamento.
- As chamadas da tela estão sendo recusadas por falta de permissão para acesso sem login.
- A proteção atual permite acesso aos usuários conectados. Entretanto, o código atual não contém a tela de entrada nem o controle de sessão que existiam na alteração de segurança.
- As consultas tratam os dados ausentes como listas vazias quando ocorre erro, fazendo o bloqueio parecer perda de histórico.

## Correção

1. Restabelecer a entrada e o controle de sessão, aproveitando a implementação anterior e conferindo os métodos de entrada disponíveis antes de exibir seus botões. Não abrir os dados financeiros ao público.
2. Aguardar a confirmação da sessão antes de carregar as páginas financeiras. Atualizar os dados após entrar e limpar os dados em memória ao sair.
3. Mostrar um aviso claro e opção de tentar novamente quando uma consulta falhar, em vez de apresentar totais zerados ou mensagens de ausência de registros. Aplicar aos caminhos afetados: Visão Geral, Receitas, Contas, Compras / Cartões, Relatórios e Configurações.
4. Preservar todos os lançamentos, parcelas, históricos, fórmulas e seleção global de mês. Não restaurar backup, excluir, recriar ou duplicar dados.
5. Validar o acesso sem sessão, a entrada com uma conta autorizada disponível, a exibição dos dados por mês e o histórico de adiamentos. Se não houver uma sessão autorizada disponível para teste, informar essa limitação e pedir a conferência após a entrada do usuário.

## Detalhes técnicos

- Reutilizar o cliente existente do Lovable Cloud e observar mudanças de sessão.
- Manter as permissões atuais de acesso autenticado; não conceder leitura financeira ao papel anônimo.
- Propagar os erros das consultas compartilhadas para as telas, distinguindo falha de carregamento de resultado realmente vazio.
- Inspecionar a consistência do histórico de migrações após a reversão de código antes de propor qualquer reparo; não reaplicar mudanças de segurança às cegas.
- Adicionar testes pequenos para o bloqueio sem sessão e a distinção entre erro e lista vazia. Conferir as páginas na aplicação em execução e os erros de compilação.

## Resultado esperado

Após entrar, o usuário volta a visualizar os registros já existentes no mês escolhido, sem mudanças nos valores ou no histórico. Falhas de acesso deixam de aparecer como se os dados tivessem sido apagados.
