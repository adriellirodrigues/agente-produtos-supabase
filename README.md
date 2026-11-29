<div align="center">

# Agente de Produtos com IA

**Chat em linguagem natural para cadastrar, consultar, atualizar e excluir produtos no Supabase, orquestrado com n8n.**

![n8n](https://img.shields.io/badge/n8n-AI%20Agent-EA4B71?logo=n8n&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white)
![OpenAI](https://img.shields.io/badge/LLM-OpenAI-412991?logo=openai&logoColor=white)
![Status](https://img.shields.io/badge/status-publicado-success)

</div>

---

## Sobre o projeto

Este projeto mostra como construir um **agente de IA com ferramentas (tool-calling)** no [n8n](https://n8n.io) para operar um CRUD real em um banco PostgreSQL (Supabase), apenas por conversa.

O usuário escreve algo como:

> *"Cadastre Guaraná Zero, EAN 1993828293, R$ 4,99, 30 unidades em estoque."*

e o agente decide quais ferramentas chamar, valida duplicidades e responde em português.

O foco do projeto é o que costuma dar errado em agentes que escrevem em banco de dados: **evitar alterações ambíguas ou destrutivas sem confirmação**.

## Principais funcionalidades

| Funcionalidade | Descrição |
|---|---|
| Cadastro de produtos | Cria registros com EAN, nome, preço e estoque a partir de texto livre |
| Consulta | Busca por nome (parcial, sem diferenciar maiúsculas) ou por EAN exato |
| Atualização | Altera EAN, nome, preço e estoque de um registro, identificado pelo `id` |
| Exclusão | Remove um registro pelo `id`, **sempre com confirmação explícita** |
| Verificação de duplicidade | Busca por nome e/ou EAN antes de criar, atualizar ou excluir |
| Desambiguação | Com 2 ou mais resultados, lista os registros e pergunta qual alterar (ou se deve aplicar a todos) |
| Memória de conversa | Mantém o contexto das últimas 20 mensagens, permitindo respostas como "o segundo" ou "todos" |
| Chat público | Interface de chat do n8n e página HTML com o chat embutido |

## Arquitetura

```mermaid
flowchart LR
    U([Usuário]) --> T[Chat Trigger]
    T --> A{{AI Agent}}
    M[(Memória\njanela de 20 msgs)] -. contexto .-> A
    L[Modelo OpenAI] -. raciocínio .-> A
    A --> F1[buscar_por_nome]
    A --> F2[buscar_por_ean]
    A --> F3[criar_produto]
    A --> F4[atualizar_produto_por_id]
    A --> F5[deletar_produto_por_id]
    F1 & F2 & F3 & F4 & F5 --> DB[(Supabase\ntabela produtos)]
```

### Nós do workflow

| Nó | Tipo | Função |
|---|---|---|
| Mensagem do usuário | Chat Trigger | Recebe as mensagens e devolve a resposta do agente |
| Agente de produtos | AI Agent | Interpreta o pedido, aplica as regras do prompt e escolhe as ferramentas |
| Modelo OpenAI | Chat Model | Modelo de linguagem do agente |
| Memória da conversa | Window Buffer Memory | Contexto das últimas 20 mensagens |
| `buscar_por_nome` | Supabase Tool | `getAll` com filtro `produto ILIKE` |
| `buscar_por_ean` | Supabase Tool | `getAll` com filtro `ean =` |
| `criar_produto` | Supabase Tool | `create` em `produtos` |
| `atualizar_produto_por_id` | Supabase Tool | `update` filtrando por `id` |
| `deletar_produto_por_id` | Supabase Tool | `delete` filtrando por `id` |

## Regras de negócio do agente

As regras estão no *system prompt* do agente:

1. **Antes de atualizar ou excluir**, o agente busca por nome e/ou EAN.
2. **1 resultado:** confirma o que vai mudar e executa.
3. **2 ou mais resultados:** não executa nada. Lista `id`, `ean`, `produto`, `preco`, `estoque` e `created_at`, e pergunta qual registro alterar ou se deve aplicar a todos.
4. **Nenhum resultado:** informa que não encontrou e não executa a ação.
5. **Exclusão:** pede um "sim" explícito, mesmo com um único registro.
6. **Criação:** busca duplicidade antes; se já existir, pergunta se deve criar mesmo assim, atualizar o existente ou cancelar.
7. **Nunca inventa** ids, EANs, preços ou quantidades de estoque. Se faltar dado, pergunta.

## Modelo de dados

Tabela `produtos` no Supabase:

| Coluna | Tipo | Observação |
|---|---|---|
| `id` | `bigint` | Chave primária, gerada automaticamente |
| `created_at` | `timestamptz` | Padrão `now()` |
| `ean` | `bigint` | Código de barras |
| `produto` | `varchar` | Nome do produto, obrigatório |
| `preco` | `numeric(12,2)` | Preço |
| `estoque` | `integer` | Quantidade em estoque |

```sql
create table public.produtos (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  ean bigint,
  produto varchar not null,
  preco numeric(12,2),
  estoque integer
);
```

> Se a tabela já existir sem o campo de estoque: `alter table public.produtos add column estoque integer;`

## Como executar

### Pré-requisitos
- Uma instância do n8n (cloud ou self-hosted) com nós de IA disponíveis
- Um projeto no Supabase com a tabela `produtos` criada
- Credenciais de um provedor de LLM (OpenAI ou créditos do gateway do n8n)

### Passo a passo
1. Crie a tabela `produtos` no **SQL Editor** do Supabase (script acima).
2. No n8n, crie a credencial **Supabase OAuth2** e conecte ao seu projeto.
3. Recrie o workflow a partir de `workflow/produtos-supabase.workflow.ts` (formato do SDK de workflows do n8n) e ajuste:
   - o `projectRef` do Supabase;
   - as credenciais do Supabase e do modelo de linguagem.
4. Confirme que o role usado pela credencial tem permissão na tabela (`select`, `insert`, `update`, `delete`) e que as políticas de RLS permitem a operação. Sem isso, o Supabase responde `403 permission denied for table produtos`.
5. Teste pelo painel de chat do n8n e, depois, publique o workflow.
6. (Opcional) Ative o chat público no gatilho e aponte o `index.html` para a URL do webhook do seu chat.

## Estrutura do repositório

```
.
├── README.md
├── index.html                              # Página com o chat embutido (@n8n/chat)
└── workflow/
    └── produtos-supabase.workflow.ts       # Workflow do n8n (SDK)
```

## Decisões técnicas

- **Duas ferramentas de busca em vez de uma.** A primeira versão usava um único filtro `nome OU ean`. Quando o usuário informava só o EAN, o agente enviava `%` no nome, e o filtro OR devolvia produtos sem relação com a busca. Separar em `buscar_por_nome` e `buscar_por_ean` deixou cada ferramenta com um único critério e resultados previsíveis.
- **Atualizar e excluir apenas por `id`.** O agente primeiro identifica o registro pela busca e só então altera pelo `id`. Isso evita que uma operação atinja várias linhas por engano.
- **Regras no prompt, não no código.** A política de confirmação e desambiguação vive no *system prompt*. É simples de ajustar, mas não é uma garantia rígida como seria uma validação em código.
- **Tipos explícitos nos parâmetros das ferramentas.** EAN, preço e estoque são declarados como `number`, com descrição própria para o modelo.

## Segurança e limitações

- O gatilho de chat é **público e sem autenticação**. Quem tiver o link pode criar, alterar e excluir produtos, e cada mensagem consome créditos do modelo. Para uso real, ative autenticação (por exemplo, Basic Auth) no gatilho.
- As credenciais **não** estão neste repositório. O código só referencia os nomes das credenciais configuradas no n8n.
- O projeto não tem testes automatizados. Os testes feitos foram execuções manuais pelo chat.
- Os comportamentos de desambiguação e de confirmação dependem do modelo seguir o prompt.

## Próximos passos

- [ ] Autenticação no chat público
- [ ] Validação em código para impedir exclusões em massa
- [ ] Registro de auditoria das alterações (quem mudou o quê e quando)
- [ ] Importação de produtos em lote por planilha
- [ ] Casos de teste documentados para as regras de duplicidade

## Tecnologias

`n8n` · `AI Agent` · `Tool calling` · `Window Buffer Memory` · `Supabase` · `PostgreSQL` · `OpenAI` · `@n8n/chat`

## Autora

**Adrielli Rodrigues**: [github.com/adriellirodrigues](https://github.com/adriellirodrigues)
