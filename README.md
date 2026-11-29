# Agente de Produtos - Supabase

Agente de IA no n8n que busca, cadastra, atualiza e exclui produtos na tabela `produtos` do Supabase (colunas: id, created_at, ean, produto, preco, estoque). Antes de atualizar ou excluir, ele busca por nome e/ou EAN e, se houver 2 ou mais registros, lista e pergunta qual alterar.

## Arquivos
- `workflow/produtos-supabase.workflow.ts`: workflow do n8n (formato do SDK de workflows). Credenciais (Supabase e OpenAI) nao estao no codigo; configure as suas no n8n.
- `index.html`: pagina com o chat embutido (`@n8n/chat`), apontando para o webhook publico do chat.

## Atencao
O chat do n8n esta publico e sem autenticacao: quem tiver o link da pagina ou do webhook pode alterar e apagar produtos. Mantenha o repositorio privado ou adicione autenticacao no gatilho de chat antes de divulgar.
