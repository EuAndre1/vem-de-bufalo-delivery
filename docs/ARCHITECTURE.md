---
project: Vem de Búfalo
type: delivery-marketplace
region: Soure e Salvaterra, Ilha do Marajó, Pará, Brasil
status: fonte-oficial-do-projeto
language: pt-BR
---

# 03 — Arquitetura Técnica

## Objetivo técnico

Construir uma plataforma web full stack, mobile-first, escalável e segura, com base sólida para evoluir de PWA para app nativo futuramente.

## Stack recomendada

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- PostgreSQL
- Prisma ORM
- Zod
- React Hook Form
- Autenticação com sessão segura
- Server Actions ou API Routes
- Upload de imagens preparado para provider externo
- PWA
- Deploy na Vercel

## Princípios arquiteturais

1. Separar domínio, interface, persistência e validação.
2. Evitar lógica crítica apenas no frontend.
3. Tratar pedidos como máquina de estados.
4. Projetar desde o início para multicidade e multiloja.
5. Garantir autorização por papel e por ownership.
6. Criar componentes reutilizáveis.
7. Centralizar enums e constantes.
8. Centralizar validações com Zod.
9. Usar Prisma como camada de persistência tipada.
10. Manter banco versionado via migrations.

## Estrutura de pastas sugerida

```txt
/src
  /app
    /(public)
    /(auth)
    /(customer)
    /(merchant)
    /(admin)
    /api
  /components
    /ui
    /layout
    /store
    /product
    /cart
    /order
    /forms
    /dashboard
  /lib
    /auth
    /db
    /permissions
    /validations
    /money
    /orders
    /payments
    /notifications
    /storage
  /server
    /actions
    /services
    /repositories
  /types
  /constants
  /styles
/prisma
  schema.prisma
  seed.ts
/docs
  CODEX_INSTRUCTIONS.md
  PROJECT_BRIEF.md
  BUSINESS_RULES.md
  ARCHITECTURE.md
  DESIGN_SYSTEM.md
  DATABASE_SCHEMA.md
  API_SPEC.md
  ROADMAP.md
```

## Camadas

### Interface

Responsável por:

- páginas
- componentes
- formulários
- estados visuais
- feedbacks
- responsividade

Não deve conter regra crítica de negócio sem validação no servidor.

### Validação

Responsável por:

- schemas Zod
- normalização de input
- mensagens de erro
- validação de formulários
- validação de mutations

### Serviço de domínio

Responsável por:

- regras de negócio
- transições de pedido
- cálculo de totais
- verificação de permissão
- regras de loja aberta/fechada
- regras de idade

### Repositório/persistência

Responsável por:

- consultas Prisma
- queries reutilizáveis
- acesso ao banco
- transações

### Autorização

Responsável por:

- sessão atual
- papel do usuário
- vínculo com loja
- ownership
- permissões admin

## Autenticação

Requisitos:

1. Sessão segura.
2. Senha com hash forte.
3. Papéis definidos.
4. Redirecionamento por papel.
5. Proteção de rotas de admin e lojista.
6. Proteção server-side em mutations.

## Autorização

Toda ação sensível deve validar:

1. Usuário autenticado.
2. Papel do usuário.
3. Vínculo com entidade.
4. Estado atual da entidade.
5. Input recebido.

Exemplo:

```txt
Para lojista aceitar pedido:
- usuário precisa estar logado
- usuário precisa ser MERCHANT_OWNER ou MERCHANT_STAFF
- usuário precisa estar vinculado à loja do pedido
- pedido precisa estar em SENT_TO_STORE
- loja precisa estar ativa
```

## Máquina de estados do pedido

Criar serviço central como:

```txt
canTransitionOrderStatus(currentStatus, nextStatus, actorRole)
transitionOrderStatus(orderId, nextStatus, actor)
```

Não espalhar alteração de status diretamente em várias telas.

## Cálculo financeiro

Criar função central:

```txt
calculateOrderTotals({ items, addons, deliveryFee, serviceFee, coupon })
```

O total deve sempre ser recalculado no servidor antes da criação do pedido.

## Upload de imagens

MVP pode começar com campo `imageUrl`, mas a arquitetura deve permitir integração com:

- Vercel Blob
- Cloudflare R2
- Supabase Storage
- S3 compatível

### Decisao Fase 1.7

A fase 1.7 implementa URL validada + `MediaAsset`.

- `src/lib/media/media.ts` centraliza validacao e fallback de imagens.
- `MediaAsset` registra ator, loja/produto, tipo, URL, filename, mimeType e data.
- Nao ha upload local de arquivo nesta fase para evitar incompatibilidade com deploy serverless.
- Storage futuro deve implementar provider externo e manter `MediaAsset` como historico/auditoria.
- UI deve usar `SafeImage` ou fallback equivalente, nunca confiar em URL arbitraria sem validacao server-side.

## Notificações

MVP:

- feedback dentro do painel
- polling ou refresh simples
- fallback para WhatsApp

Fase futura:

- push notification
- Firebase Cloud Messaging
- WebSocket ou realtime

## PWA

A aplicação deve ser instalável no celular com:

- manifest
- ícones
- tema
- tela inicial
- cache básico quando apropriado

## Deploy

Preparar para Vercel:

- `.env.example`
- build sem erro
- migrations documentadas
- seed documentado
- README com setup

## Variáveis de ambiente esperadas

```env
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
APP_URL=
STORAGE_PROVIDER=
STORAGE_TOKEN=
PIX_PLATFORM_KEY=
WHATSAPP_SUPPORT_NUMBER=
```

## Qualidade

Obrigatório:

- TypeScript sem erros.
- Lint sem erros críticos.
- Validação server-side.
- Tratamento de erro.
- Estados de loading.
- Empty states.
- README.
- Teste manual documentado quando teste automatizado não existir.

## Decisões pendentes aceitáveis

Caso algo ainda não esteja definido, registrar como `ASSUMIDO TEMPORARIAMENTE`:

- Provider de pagamento online.
- Provider de upload.
- Provider de push.
- Estratégia de entregadores parceiros.
- Taxas comerciais finais.
