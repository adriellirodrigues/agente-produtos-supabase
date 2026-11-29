import { workflow, trigger, node, newCredential, languageModel, memory, tool, expr } from '@n8n/workflow-sdk';

const modelo_OpenAI = languageModel({ type: '@n8n/n8n-nodes-langchain.lmChatOpenAi', version: 1.3, config: { id: '48d1a1bc-d15c-416f-8e74-85001798bb11', name: 'Modelo OpenAI', parameters: { model: { __rl: true, mode: 'list', value: 'gpt-6.1-terra', cachedResultName: 'gpt-6.1-terra' }, builtInTools: {}, options: {} }, credentials: { openAiApi: newCredential('Gateway credits') } } });
const mem_ria_da_conversa = memory({ type: '@n8n/n8n-nodes-langchain.memoryBufferWindow', version: 1.4, config: { id: '9b15a773-6b53-4661-8665-2a7c739338ee', name: 'Memória da conversa', parameters: { contextWindowLength: 20 } } });
const buscar_por_nome = tool({ type: 'n8n-nodes-base.supabaseTool', version: 1, config: { id: '53f48f11-b447-4145-b3c5-d6c447bcf0ee', name: 'buscar_por_nome', parameters: { descriptionType: 'manual', toolDescription: 'Busca produtos pelo nome (parcial, sem diferenciar maiusculas). Retorna id, ean, produto, preco, estoque, created_at.', authentication: 'oAuth2', operation: 'getAll', projectRef: 'hlojhrmbgdgfmlpphubk', tableId: 'produtos', returnAll: true, filters: { conditions: [{ keyName: 'produto', condition: 'ilike', keyValue: expr('{{ /*n8n-auto-generated-fromAI-override*/ $fromAI(\'produto\', \'Nome (ou parte do nome) do produto, usando % nas pontas, ex: %batata frita%\') }}') }] } }, credentials: { supabaseOAuth2Api: newCredential('Supabase account 2', '9MRhTwSNmDHRGLmd') } } });
const buscar_por_ean = tool({ type: 'n8n-nodes-base.supabaseTool', version: 1, config: { id: '71152d30-04a8-4ace-959b-c89193d062c6', name: 'buscar_por_ean', parameters: { descriptionType: 'manual', toolDescription: 'Busca produtos pelo EAN exato. Retorna id, ean, produto, preco, estoque, created_at.', authentication: 'oAuth2', operation: 'getAll', projectRef: 'hlojhrmbgdgfmlpphubk', tableId: 'produtos', returnAll: true, filters: { conditions: [{ keyName: 'ean', condition: 'eq', keyValue: expr('{{ /*n8n-auto-generated-fromAI-override*/ $fromAI(\'ean\', \'EAN exato do produto (apenas numeros)\') }}') }] } }, credentials: { supabaseOAuth2Api: newCredential('Supabase account 2', '9MRhTwSNmDHRGLmd') } } });
const criar_produto = tool({ type: 'n8n-nodes-base.supabaseTool', version: 1, config: { id: '32896af1-7621-487d-b5e5-95f61108a101', name: 'criar_produto', parameters: { authentication: 'oAuth2', projectRef: 'hlojhrmbgdgfmlpphubk', tableId: 'produtos', fieldsUi: { fieldValues: [{ fieldId: 'ean', fieldValue: expr('{{ /*n8n-auto-generated-fromAI-override*/ $fromAI(\'ean\', \'EAN do produto (número)\', \'number\') }}') }, { fieldId: 'produto', fieldValue: expr('{{ /*n8n-auto-generated-fromAI-override*/ $fromAI(\'fieldValues1_Field_Value\', \'Nome do produto\') }}') }, { fieldId: 'preco', fieldValue: expr('{{ /*n8n-auto-generated-fromAI-override*/ $fromAI(\'fieldValues2_Field_Value\', \'Preço do produto (número)\', \'number\') }}') }, { fieldId: 'estoque', fieldValue: expr('{{ /*n8n-auto-generated-fromAI-override*/ $fromAI(\'estoque\', \'Quantidade em estoque (número inteiro)\', \'number\') }}') }] } }, credentials: { supabaseOAuth2Api: newCredential('Supabase account 2', '9MRhTwSNmDHRGLmd') } } });
const atualizar_produto_por_id = tool({ type: 'n8n-nodes-base.supabaseTool', version: 1, config: { id: 'f91727fe-97ed-4797-91ab-99d50fe804d9', name: 'atualizar_produto_por_id', parameters: { authentication: 'oAuth2', operation: 'update', projectRef: 'hlojhrmbgdgfmlpphubk', tableId: 'produtos', matchType: 'allFilters', filters: { conditions: [{ keyName: 'id', condition: 'eq', keyValue: expr('{{ /*n8n-auto-generated-fromAI-override*/ $fromAI(\'conditions0_Field_Value\', \'ID do registro a atualizar\') }}') }] }, fieldsUi: { fieldValues: [{ fieldId: 'ean', fieldValue: expr('{{ /*n8n-auto-generated-fromAI-override*/ $fromAI(\'fieldValues0_Field_Value\', \'Novo EAN (número)\', \'number\') }}') }, { fieldId: 'produto', fieldValue: expr('{{ /*n8n-auto-generated-fromAI-override*/ $fromAI(\'fieldValues1_Field_Value\', \'Novo nome do produto\') }}') }, { fieldId: 'preco', fieldValue: expr('{{ /*n8n-auto-generated-fromAI-override*/ $fromAI(\'fieldValues2_Field_Value\', \'Novo preço (número)\', \'number\') }}') }, { fieldId: 'estoque', fieldValue: expr('{{ /*n8n-auto-generated-fromAI-override*/ $fromAI(\'estoque\', \'Quantidade em estoque (número inteiro)\', \'number\') }}') }] } }, credentials: { supabaseOAuth2Api: newCredential('Supabase account 2', '9MRhTwSNmDHRGLmd') } } });
const deletar_produto_por_id = tool({ type: 'n8n-nodes-base.supabaseTool', version: 1, config: { id: '2dc929db-70ff-4e78-9c63-75dd78d31635', name: 'deletar_produto_por_id', parameters: { authentication: 'oAuth2', operation: 'delete', projectRef: 'hlojhrmbgdgfmlpphubk', tableId: 'produtos', matchType: 'allFilters', filters: { conditions: [{ keyName: 'id', condition: 'eq', keyValue: expr('{{ /*n8n-auto-generated-fromAI-override*/ $fromAI(\'id\', \'ID do registro a deletar\') }}') }] } }, credentials: { supabaseOAuth2Api: newCredential('Supabase account 2', '9MRhTwSNmDHRGLmd') } } });

const mensagem_do_usu_rio = trigger({
  type: '@n8n/n8n-nodes-langchain.chatTrigger',
  version: 1.5,
  config: { id: '7b6bf024-1dde-4dda-a56d-8b8e8c726f48', name: 'Mensagem do usuário', parameters: { public: true, authentication: 'none', initialMessages: 'Olá! Posso buscar, cadastrar, atualizar ou excluir produtos. Como posso ajudar?', options: { responseMode: 'lastNode' } }, webhookId: '60f1e3cb-1ef4-4269-83a4-91a70fdcc6d2' }
});

const agente_de_produtos = node({
  type: '@n8n/n8n-nodes-langchain.agent',
  version: 3.1,
  config: {
    id: 'dd53b790-4df7-4f40-9719-792035d105e4',
    name: 'Agente de produtos',
    parameters: {
      options: {
              systemMessage: `Você gerencia a tabela "produtos" do Supabase (colunas: id, created_at, ean [número], produto [texto], preco [número], estoque [número inteiro]) usando as ferramentas disponíveis. Responda sempre em português.

REGRAS OBRIGATÓRIAS PARA ATUALIZAR OU DELETAR:
1. Antes de qualquer atualização ou exclusão, use buscar_por_nome (nome do produto) e buscar_por_ean (EAN), sempre as duas quando o usuário informar nome e EAN.
2. Se a busca retornar exatamente 1 registro, confirme brevemente o que será alterado/removido e execute.
3. Se retornar 2 ou mais registros (mesmo nome de produto e/ou mesmo EAN), NÃO execute nada. Liste os registros encontrados (id, ean, produto, preco, estoque, created_at) e pergunte ao usuário qual deseja atualizar/deletar, ou se deseja aplicar a TODOS.
4. Aguarde a resposta. Se o usuário escolher um registro, aplique somente nele (por id). Se escolher todos, aplique a cada id encontrado, um por vez, e informe o resultado.
5. Se não retornar nada, informe que não encontrou e não execute a ação.
6. Para exclusões, peça confirmação explícita ("sim") antes de deletar, mesmo com um único registro.

CRIAÇÃO: antes de criar, busque por nome e EAN; se já existir registro igual, avise o usuário e pergunte se deseja criar mesmo assim, atualizar o existente ou cancelar.

Nunca invente ids, EANs, preços ou quantidades de estoque. Peça ao usuário os dados que faltarem.`
            }
    },
    subnodes: { model: modelo_OpenAI, memory: mem_ria_da_conversa, tools: [buscar_por_nome, buscar_por_ean, criar_produto, atualizar_produto_por_id, deletar_produto_por_id] }
  }
});

const wf = workflow('LhCkauE60FOsNYF5', 'Agente de Produtos - Supabase', { executionOrder: 'v1', binaryMode: 'separate' });

export default wf
  .add(mensagem_do_usu_rio)
  .to(agente_de_produtos)
