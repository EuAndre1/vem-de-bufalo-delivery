---
project: Vem de Búfalo
type: delivery-marketplace
region: Soure e Salvaterra, Ilha do Marajó, Pará, Brasil
status: fonte-oficial-do-projeto
language: pt-BR
---

# 06 — Referências de Plataformas e Fontes Oficiais

## Objetivo deste documento

Este documento serve como referência fixa para o Codex entender padrões de marketplace, delivery, pagamentos, segurança, legislação e contexto local. As fontes abaixo não devem ser copiadas em marca, design, código ou texto. Devem ser usadas apenas como referência conceitual e técnica.

## Marketplace e delivery

### iFood Developer — Operações da loja

Uso: entender delivery, retirada, horários, catálogos e regras por operação.

URL:

```txt
https://developer.ifood.com.br/pt-BR/docs/guides/modules/merchant/operations
```

### iFood Developer — Fluxo de pedido

Uso: modelar ciclo de vida do pedido.

URL:

```txt
https://developer.ifood.com.br/pt-BR/docs/guides/modules/order/workflow
```

### iFood Developer — Homologação de pedidos

Uso: evitar falhas em eventos duplicados, sincronização de status, observações e status de entrega/retirada.

URL:

```txt
https://developer.ifood.com.br/pt-BR/docs/guides/modules/order/homologation
```

### iFood Developer — Detalhes do pedido

Uso: campos de pedido, responsável pela entrega, observações, código de coleta e data/hora de entrega.

URL:

```txt
https://developer.ifood.com.br/en-US/docs/guides/modules/order/details
```

### Rappi Developer Portal

Uso: referência de marketplace com lojas, menus, itens, pedidos e disponibilidade.

URL:

```txt
https://dev-portal.rappi.com/
```

### Rappi API — Conteúdo

Uso: referência para produtos, menus, disponibilidade de produto e programação de menu.

URL:

```txt
https://dev-portal.rappi.com/pt/api-reference/content/
```

### aiqfome — Lojistas

Uso: referência comercial para cidades menores, entrega própria, taxa de plataforma e mensalidade.

URL:

```txt
https://aiqfome.com/lojistas
```

### aiqfome — Marketplace Delivery de Tudo

Uso: referência para categorias além de restaurante, como bebidas e outros segmentos.

URL:

```txt
https://www.parceiros.aiqfome.com/marketplace
```

## Tecnologia

### Next.js App Router — Mutating Data / Server Functions

Uso: Server Actions, Server Functions, validação, autenticação e autorização.

URL:

```txt
https://nextjs.org/docs/app/getting-started/mutating-data
```

### Next.js Learn — Authentication

Uso: autenticação com NextAuth/Auth.js.

URL:

```txt
https://nextjs.org/learn/dashboard-app/adding-authentication
```

### Prisma Migrate

Uso: migrações, versionamento de banco, schema Prisma.

URL:

```txt
https://www.prisma.io/docs/orm/prisma-migrate
```

### Prisma ORM com PostgreSQL

Uso: configuração inicial de Prisma + PostgreSQL.

URL:

```txt
https://www.prisma.io/docs/prisma-orm/quickstart/postgresql
```

### Supabase Row Level Security

Uso: segurança granular no banco se for usado Supabase/Postgres com RLS.

URL:

```txt
https://supabase.com/docs/guides/database/postgres/row-level-security
```

### Firebase Cloud Messaging

Uso: notificações push.

URL:

```txt
https://firebase.google.com/docs/cloud-messaging
```

### Vercel + Next.js

Uso: deploy de aplicação Next.js full stack.

URL:

```txt
https://vercel.com/docs/frameworks/full-stack/nextjs
```

### Expo EAS Build

Uso: futura versão Android/iOS com Expo/React Native.

URL:

```txt
https://docs.expo.dev/build/introduction/
```

## Pagamentos

### Stripe Pix

Uso: Pix online, QR Code e Pix copia-e-cola.

URL:

```txt
https://docs.stripe.com/payments/pix
```

### Mercado Pago Checkout Transparente

Uso: checkout online dentro da própria aplicação.

URL:

```txt
https://www.mercadopago.com.br/developers/en/docs/checkout-api-orders/overview
```

### Mercado Pago Pix

Uso: Pix com QR Code ou link de pagamento.

URL:

```txt
https://www.mercadopago.com.br/developers/en/docs/checkout-api-orders/payment-integration/pix
```

## Legal e segurança

### LGPD — Lei Geral de Proteção de Dados

Uso: tratamento de dados pessoais, privacidade, consentimento, segurança e exclusão de conta.

URL:

```txt
https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
```

### Lei nº 13.106/2015 — Bebidas alcoólicas

Uso: regras para venda e entrega de bebida alcoólica. O app deve bloquear venda para menores e exigir verificação de idade.

URL:

```txt
https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/L13106.htm
```

### Anvisa RDC 216/2004 — Boas práticas para alimentação

Uso: referência para lojistas de alimentos. A plataforma deve deixar claro que cada estabelecimento é responsável pela manipulação, preparo e condições sanitárias.

URL:

```txt
https://bvsms.saude.gov.br/bvs/saudelegis/anvisa/2004/res0216_15_09_2004.html
```

### OWASP ASVS

Uso: segurança técnica, autenticação, autorização, validação, sessão, logs e controle de acesso.

URL:

```txt
https://owasp.org/www-project-application-security-verification-standard/
```

## Contexto local

### IBGE — Soure/PA

Uso: contexto local do mercado inicial.

URL:

```txt
https://www.ibge.gov.br/cidades-e-estados/pa/soure.html
```

### IBGE — Salvaterra/PA

Uso: contexto local do mercado inicial.

URL:

```txt
https://www.ibge.gov.br/cidades-e-estados/pa/salvaterra.html
```

## Regra de uso das referências

1. Não copiar código proprietário.
2. Não copiar identidade visual.
3. Não copiar texto comercial.
4. Usar apenas padrões conceituais e boas práticas.
5. Em caso de dúvida, priorizar simplicidade, segurança e aderência ao contexto local.
