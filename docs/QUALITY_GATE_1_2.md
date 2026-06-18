# QUALITY_GATE_1_2 - Fluxo Real De Pedido Ponta A Ponta

## Objetivo

Conectar cliente, loja, carrinho, checkout, pedido, lojista e admin com dados persistidos no PostgreSQL, sem depender de `demo-data` nas telas criticas.

## Decisao De Carrinho

O carrinho da Fase 1.2 e persistido em `Cart`, `CartItem` e `CartItemAddon`, vinculado ao usuario autenticado. A regra server-side e: uma loja por vez. Ao adicionar item de outra loja, o carrinho anterior e removido e um novo carrinho e iniciado.

## Implementado

- `/lojas/[slug]` dinamico, lendo loja real por slug.
- Produtos, categorias, adicionais, disponibilidade e selo 18+ vindos do Prisma.
- Carrinho funcional com produto, quantidade, adicionais e observacao.
- Checkout consumindo carrinho real.
- Validacao server-side de loja, produto, adicional, pedido minimo, endereco, cupom, idade e total.
- Criacao de `Order`, `OrderItem`, `OrderItemAddon`, snapshots e `publicCode` unico.
- `/pedido/[publicCode]` exibindo timeline, itens, adicionais, endereco, pagamento e resumo financeiro.
- `/lojista` listando pedidos reais da loja vinculada e executando transicoes validas.
- `/admin` listando pedidos globais e permitindo intervencao com motivo.
- `OrderStatusEvent` e `AuditLog` criados nas mudancas de status.

## Validado

- Cliente loga.
- Cliente acessa delivery.
- Cliente abre loja real.
- Cliente adiciona itens reais ao carrinho.
- Cliente conclui checkout e cria pedido real.
- Cliente acessa pagina do pedido.
- Lojista loga, ve pedido e aceita.
- Cliente ve status atualizado.
- Admin loga e ve pedido global.

## Veredito

FASE 1.2 APROVADA.
