# Restaurar o acesso aberto, sem autenticação

## Diagnóstico confirmado

- Os dados continuam no Lovable Cloud: 2.919 lançamentos, 9 cartões, 10 categorias, 5 categorias de receita, 1 configuração e 4 históricos de adiamento.
- O site atual não possui tela de entrada nem controle de sessão.
- A alteração `0002_proteger_dados_financeiros_com_login` revogou o acesso anônimo e substituiu as políticas públicas por políticas exclusivas para usuários conectados. Por isso, as telas ficam vazias mesmo com os registros preservados.
- Essa alteração consta como aplicada no banco, mas seus arquivos foram removidos do histórico local de migrações; essa inconsistência precisa ser regularizada antes da nova mudança.

## Alterações

1. Regularizar o histórico de migrações, restaurando somente os arquivos da alteração de segurança já aplicada, sem executá-la novamente e sem mudar dados ou estrutura.
2. Criar uma nova migração que reverta apenas o bloqueio de acesso:
   - devolver leitura, criação, edição e exclusão ao acesso anônimo em `transacoes`, `cartoes`, `categorias`, `categorias_receita` e `configuracoes`;
   - devolver leitura anônima de `receita_adiamentos`;
   - substituir as políticas exclusivas para usuários conectados pelas políticas públicas utilizadas anteriormente;
   - permitir novamente a execução anônima da função `adiar_recebimento`, sem alterar sua lógica.
3. Manter as permissões administrativas existentes e a proteção por RLS ativa, agora com políticas públicas.
4. Não adicionar login, não modificar páginas ou cálculos e não inserir, restaurar, duplicar ou excluir nenhum lançamento existente.

## Aviso de segurança

Esta mudança deixará todos os dados financeiros acessíveis sem autenticação. Qualquer pessoa que alcançar o endereço do site poderá consultar, criar, alterar e excluir informações. Essa é a configuração explicitamente solicitada até que outro método de proteção seja escolhido.

## Validação

- Confirmar as permissões e políticas de acesso anônimo após a migração.
- Testar leitura e operações de escrita com registros temporários isolados, removendo-os ao final.
- Abrir o site sem sessão e conferir a exibição dos dados existentes na Visão Geral, Receitas, Contas, Compras / Cartões, Relatórios e Configurações.
- Conferir os históricos de adiamento e verificar que nenhum registro existente foi alterado.

## Resultado esperado

O site voltará a abrir diretamente, sem login, exibindo os dados e funcionalidades existentes como antes do bloqueio.
