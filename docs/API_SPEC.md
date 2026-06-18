---
project: Vem de Búfalo
type: delivery-marketplace
region: Soure e Salvaterra, Ilha do Marajó, Pará, Brasil
status: fonte-oficial-do-projeto
language: pt-BR
---

# API_SPEC — Especificação Inicial de Ações e Endpoints

## Objetivo

Este documento define as ações/endpoints esperados. A implementação pode usar Server Actions, Route Handlers ou combinação dos dois, desde que respeite validação, autenticação e autorização.

## Convenções

Toda mutation deve:

1. Validar input com Zod.
2. Validar sessão.
3. Validar permissão.
4. Validar estado atual da entidade.
5. Executar operação em transação quando necessário.
6. Retornar erro amigável.
7. Registrar audit log quando relevante.

## Auth

```txt
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/session
```

## Cliente

```txt
GET  /api/cities
GET  /api/stores?cityId=&categoryId=&q=
GET  /api/stores/[slug]
GET  /api/products/[id]
POST /api/cart/items
PATCH /api/cart/items/[id]
DELETE /api/cart/items/[id]
POST /api/orders
GET  /api/orders/[publicCode]
GET  /api/me/orders
POST /api/me/addresses
PATCH /api/me/addresses/[id]
DELETE /api/me/addresses/[id]
POST /api/orders/[id]/review
```

## Lojista

```txt
GET   /api/merchant/stores
PATCH /api/merchant/stores/[id]
PATCH /api/merchant/stores/[id]/open-status
GET   /api/merchant/stores/[id]/orders
POST  /api/merchant/orders/[id]/accept
POST  /api/merchant/orders/[id]/reject
POST  /api/merchant/orders/[id]/status
GET   /api/merchant/stores/[id]/products
POST  /api/merchant/stores/[id]/products
PATCH /api/merchant/products/[id]
DELETE /api/merchant/products/[id]
POST  /api/merchant/products/[id]/addons
```

## Admin

```txt
GET   /api/admin/dashboard
GET   /api/admin/users
GET   /api/admin/stores
POST  /api/admin/stores
PATCH /api/admin/stores/[id]
POST  /api/admin/stores/[id]/approve
POST  /api/admin/stores/[id]/suspend
GET   /api/admin/orders
PATCH /api/admin/orders/[id]
GET   /api/admin/cities
POST  /api/admin/cities
GET   /api/admin/neighborhoods
POST  /api/admin/neighborhoods
GET   /api/admin/coupons
POST  /api/admin/coupons
PATCH /api/admin/coupons/[id]
GET   /api/admin/banners
POST  /api/admin/banners
PATCH /api/admin/banners/[id]
GET   /api/admin/audit-logs
```

## Entregador

```txt
GET  /api/courier/deliveries
GET  /api/courier/deliveries/[id]
POST /api/courier/deliveries/[id]/accept
POST /api/courier/deliveries/[id]/picked-up
POST /api/courier/deliveries/[id]/on-route
POST /api/courier/deliveries/[id]/delivered
```

## Server Actions Implementadas Na Fase 1.4

```txt
assignCourierToOrderAction(formData)
transitionDeliveryStatusAction(formData)
```

Regras:

- `assignCourierToOrderAction` exige `ADMIN`, entregador `ACTIVE`, pedido `DELIVERY`, pedido nao terminal e ausencia de entrega ativa duplicada.
- `transitionDeliveryStatusAction` exige `COURIER` atribuido ou `ADMIN`.
- Status de entrega usa `ASSIGNED -> ACCEPTED -> PICKED_UP -> ON_ROUTE -> DELIVERED`.
- `ON_ROUTE` atualiza o pedido para `DISPATCHED`.
- `DELIVERED` atualiza o pedido para `DELIVERED`.
- Toda atribuicao e mudanca de entrega cria `DeliveryStatusEvent` e `AuditLog`.

## Server Actions Implementadas Na Fase 1.5

```txt
registerPixReceiptAction(formData)
confirmOrderPaymentAction(formData)
```

Regras:

- `registerPixReceiptAction` exige usuario `CUSTOMER`, pedido proprio, metodo `PIX_MANUAL` e referencia de comprovante.
- `registerPixReceiptAction` cria `PaymentReceipt`, `PaymentEvent` e `AuditLog`.
- `confirmOrderPaymentAction` exige lojista com acesso a `storeId` do pedido ou `ADMIN`.
- Admin deve informar observacao para confirmar pagamento.
- Cliente nao pode confirmar pagamento.
- Pedido cancelado, rejeitado, reembolsado ou ja pago nao pode ser confirmado novamente.
- Confirmacao define `paymentStatus = PAID`, `paidAt` e `paymentConfirmedById`.
- Confirmacao aprova comprovantes pendentes e cria `PaymentEvent` e `AuditLog`.
- Nao existe endpoint de Pix online, cartao online, webhook ou split automatico nesta fase.

## Rotas De Tela Implementadas Na Fase 1.5

```txt
GET /lojista/financeiro
GET /admin/financeiro
```

Regras:

- `/lojista/financeiro` exige usuario lojista e isola dados por loja vinculada.
- `/admin/financeiro` exige `ADMIN` e exibe visao global.
- Ambos usam pedidos e eventos financeiros persistidos.

## Server Actions Implementadas Na Fase 1.6

```txt
updateMerchantStoreSettingsAction(formData)
toggleStoreOpenAction(formData)
upsertStoreScheduleAction(formData)
createProductCategoryAction(formData)
updateProductCategoryAction(formData)
createProductAction(formData)
updateProductAction(formData)
createAddonGroupAction(formData)
updateAddonGroupAction(formData)
createAddonOptionAction(formData)
updateAddonOptionAction(formData)
adminUpdateStoreAction(formData)
```

Regras:

- Todas exigem sessao.
- Mutations lojista exigem `MERCHANT_OWNER` ou `MERCHANT_STAFF` vinculado a `storeId`.
- Mutations admin exigem `ADMIN`.
- Toda mudanca relevante cria `AuditLog`.
- Preco, pedido minimo e adicional nao aceitam valor negativo.
- `commissionRate` so e alterado por admin.
- Pagamento online nao pode ser ativado pelo lojista.
- Produto, categoria, grupo e opcao precisam pertencer a loja autorizada.

## Rotas De Tela Implementadas Na Fase 1.6

```txt
GET /lojista/configuracoes
GET /lojista/horarios
GET /lojista/categorias
GET /lojista/produtos
GET /lojista/produtos/novo
GET /lojista/produtos/[id]
GET /admin/lojas
```

## Server Actions Implementadas Na Fase 1.7

```txt
adminCreateStoreAction(formData)
adminUpdateStoreDetailsAction(formData)
deleteStoreScheduleAction(formData)
```

Regras:

- `adminCreateStoreAction` exige `ADMIN`.
- `adminUpdateStoreDetailsAction` exige `ADMIN`.
- Admin pode selecionar dono existente ou criar usuario dono basico.
- Loja `ACTIVE` exige dono vinculado.
- Slug precisa ser unico.
- Cidade e categoria sao obrigatorias.
- Comissao precisa ficar entre 0 e 100%.
- URL de imagem precisa ser `http` ou `https` e apontar para formato de imagem aceito.
- Alteracao de logo/capa/produto com imagem cria `MediaAsset`.
- Criacao/edicao de loja, vinculo de dono, midia e horarios criam `AuditLog`.
- `deleteStoreScheduleAction` exige lojista vinculado ou admin.
- `upsertStoreScheduleAction` agora aceita multiplos intervalos por dia e rejeita sobreposicoes.

## Rotas De Tela Implementadas Na Fase 1.7

```txt
GET /admin/lojas/nova
GET /admin/lojas/[storeId]
```

## Server Actions Implementadas Na Fase 1.8

```txt
adminCreateUserAction(formData)
adminUpdateUserAction(formData)
adminUpsertStoreMemberAction(formData)
adminUpsertCourierAction(formData)
adminUpsertCityAction(formData)
adminUpsertNeighborhoodAction(formData)
adminUpsertGlobalCategoryAction(formData)
adminUpsertPlatformSettingAction(formData)
```

Regras:

- Todas exigem `ADMIN`.
- Usuario inativo nao autentica.
- Ultimo admin ativo nao pode ser desativado nem perder papel `ADMIN`.
- Email e telefone de usuario sao unicos.
- Senha temporaria pode ser redefinida, mas nao aparece em `AuditLog`.
- Vinculo de loja exige usuario e loja existentes.
- Vinculo de entregador exige usuario e cidade existentes.
- Cidade inativa nao pode manter loja ativa.
- Bairro ativo exige cidade ativa.
- Taxa de entrega e acrescimo de pedido minimo nao aceitam valor negativo.
- Categoria global exige slug unico.
- Configuracoes financeiras/Pix passam por validacao de dominio.
- Mutations criam `AuditLog`.

## Rotas De Tela Implementadas Na Fase 1.8

```txt
GET /admin/usuarios
GET /admin/usuarios/novo
GET /admin/usuarios/[userId]
GET /admin/cidades
GET /admin/bairros
GET /admin/categorias
GET /admin/configuracoes
```

## Serviços internos obrigatórios

Criar funções ou serviços equivalentes:

```txt
getCurrentUser()
requireAuth()
requireAdmin()
requireStoreAccess(storeId)
calculateOrderTotals(input)
validateStoreCanReceiveOrder(storeId)
validateCartBeforeCheckout(cartId)
createOrderFromCart(cartId, checkoutInput)
transitionOrderStatus(orderId, nextStatus, actor)
createAuditLog(actorId, action, entity, entityId, metadata)
registerPixReceipt(orderId, actorId, referenceText)
confirmOrderPayment(orderId, actor, notes)
```

## Erros padronizados

Exemplos:

```txt
UNAUTHORIZED
FORBIDDEN
VALIDATION_ERROR
NOT_FOUND
STORE_CLOSED
PRODUCT_UNAVAILABLE
MIN_ORDER_NOT_REACHED
INVALID_ORDER_STATUS_TRANSITION
AGE_CONFIRMATION_REQUIRED
PAYMENT_FAILED
```

## Observação

Esta especificação é inicial. Qualquer alteração relevante deve ser documentada neste arquivo antes ou junto da implementação.
