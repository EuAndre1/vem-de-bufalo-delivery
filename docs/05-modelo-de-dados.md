---
project: Vem de Búfalo
type: delivery-marketplace
region: Soure e Salvaterra, Ilha do Marajó, Pará, Brasil
status: fonte-oficial-do-projeto
language: pt-BR
---

# 05 — Modelo de Dados

## Objetivo

Definir uma base relacional consistente para marketplace local de delivery multicidade, multiloja e multipapel.

## Entidades principais

### User

Representa qualquer pessoa no sistema.

Campos sugeridos:

```txt
id
name
email
phone
passwordHash
role
document
birthDate
isPhoneVerified
createdAt
updatedAt
```

Enum `UserRole`:

```txt
CUSTOMER
MERCHANT_OWNER
MERCHANT_STAFF
COURIER
ADMIN
```

### City

```txt
id
name
state
isActive
createdAt
updatedAt
```

Seed inicial:

- Soure
- Salvaterra

### Neighborhood

```txt
id
cityId
name
deliveryBaseFee
isActive
createdAt
updatedAt
```

### Address

```txt
id
userId
cityId
neighborhoodId
label
street
number
complement
reference
latitude
longitude
createdAt
updatedAt
```

### Store

```txt
id
ownerId
cityId
categoryId
name
slug
description
phone
whatsapp
document
logoUrl
coverUrl
status
isOpen
serviceMode
deliveryMode
minOrderValue
avgPrepTimeMinutes
commissionRate
acceptsCash
acceptsPixManual
acceptsCardOnDelivery
acceptsOnlinePayment
pixKey
createdAt
updatedAt
```

Enum `StoreStatus`:

```txt
PENDING
ACTIVE
SUSPENDED
```

Enum `ServiceMode`:

```txt
DELIVERY
PICKUP
DELIVERY_AND_PICKUP
```

Enum `DeliveryMode`:

```txt
OWN_DELIVERY
PLATFORM_DELIVERY
BOTH
PICKUP_ONLY
```

### StoreMember

Permite vincular colaboradores a lojas.

```txt
id
storeId
userId
role
createdAt
```

Enum `StoreMemberRole`:

```txt
OWNER
MANAGER
STAFF
```

### StoreSchedule

```txt
id
storeId
weekday
openTime
closeTime
isClosed
createdAt
updatedAt
```

### GlobalCategory

Categorias globais de lojas.

```txt
id
name
slug
icon
sortOrder
isActive
```

### ProductCategory

Categorias internas da loja.

```txt
id
storeId
name
sortOrder
isActive
createdAt
updatedAt
```

### Product

```txt
id
storeId
categoryId
name
description
price
promoPrice
imageUrl
isAvailable
ageRestricted
sortOrder
createdAt
updatedAt
```

### AddonGroup

```txt
id
productId
name
required
minSelect
maxSelect
sortOrder
createdAt
updatedAt
```

### AddonOption

```txt
id
addonGroupId
name
price
isAvailable
sortOrder
createdAt
updatedAt
```

### Cart

```txt
id
userId
storeId
createdAt
updatedAt
```

### CartItem

```txt
id
cartId
productId
quantity
notes
createdAt
updatedAt
```

### CartItemAddon

```txt
id
cartItemId
addonOptionId
quantity
```

### Order

```txt
id
publicCode
customerId
storeId
courierId
cityId
addressId
type
status
paymentMethod
paymentStatus
subtotal
deliveryFee
serviceFee
discount
total
changeFor
customerNote
storeNote
rejectionReason
cancellationReason
estimatedDeliveryAt
acceptedAt
preparingAt
readyAt
dispatchedAt
deliveredAt
canceledAt
ageCheckRequired
ageCheckConfirmedAt
createdAt
updatedAt
```

Enum `OrderType`:

```txt
DELIVERY
PICKUP
```

Enum `OrderStatus`:

```txt
CREATED
WAITING_PAYMENT
PAID
SENT_TO_STORE
ACCEPTED
PREPARING
READY
DISPATCHED
DELIVERED
CANCELED
REJECTED
REFUNDED
```

Enum `PaymentMethod`:

```txt
PIX_MANUAL
PIX_ONLINE
CASH
CARD_ON_DELIVERY
CARD_ONLINE
```

Enum `PaymentStatus`:

```txt
PENDING
PAID
FAILED
REFUNDED
```

### OrderItem

Salvar snapshot para histórico.

```txt
id
orderId
productId
nameSnapshot
descriptionSnapshot
unitPrice
quantity
notes
total
```

### OrderItemAddon

```txt
id
orderItemId
addonOptionId
addonGroupNameSnapshot
optionNameSnapshot
price
quantity
```

### Coupon

```txt
id
code
type
value
maxDiscount
minOrderValue
startsAt
endsAt
usageLimit
usedCount
storeId
isActive
createdAt
updatedAt
```

Enum `CouponType`:

```txt
PERCENT
FIXED
FREE_DELIVERY
```

### Review

```txt
id
orderId
customerId
storeId
rating
comment
createdAt
updatedAt
```

### Courier

```txt
id
userId
cityId
status
vehicleType
phone
createdAt
updatedAt
```

Enum `CourierStatus`:

```txt
PENDING
ACTIVE
SUSPENDED
OFFLINE
```

### Banner

```txt
id
title
subtitle
imageUrl
linkUrl
cityId
storeId
startsAt
endsAt
sortOrder
isActive
createdAt
updatedAt
```

### Payout

```txt
id
storeId
periodStart
periodEnd
grossAmount
commissionAmount
deliveryAmount
discountAmount
netAmount
status
createdAt
updatedAt
```

Enum `PayoutStatus`:

```txt
PENDING
PROCESSING
PAID
CANCELED
```

### AuditLog

```txt
id
actorId
action
entity
entityId
metadata
createdAt
```

### PlatformSetting

```txt
id
key
value
createdAt
updatedAt
```

## Índices recomendados

```txt
User.email unique
User.phone unique
Store.slug unique
Order.publicCode unique
Store.cityId index
Store.status index
Product.storeId index
Product.categoryId index
Order.customerId index
Order.storeId index
Order.courierId index
Order.status index
Order.createdAt index
```

## Regras de persistência

1. Pedido deve salvar snapshot de preço e nome.
2. Alterar produto depois do pedido não deve alterar histórico.
3. Mudança de status deve atualizar timestamps correspondentes.
4. Mudança importante deve gerar audit log.
5. Dinheiro deve ser salvo em centavos ou Decimal com precisão adequada.
6. Evitar `float` para valores financeiros.

## Seed obrigatório

Criar seed com:

- Usuário admin.
- Cidade Soure.
- Cidade Salvaterra.
- Bairros iniciais genéricos.
- Categorias globais.
- Lojas exemplo:
  1. Pizzaria Marajoara
  2. Lanche do Porto
  3. Conveniência Central
  4. Depósito Gelada Marajó
- Produtos de exemplo.
- Horários de funcionamento.
- Cupom de teste.
