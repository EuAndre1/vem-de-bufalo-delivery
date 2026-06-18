# CURRENT_STATUS - Quality Gate 0.1

Data da auditoria: 2026-06-16.

## Pronto

- Projeto Next.js App Router com TypeScript strict, Tailwind e PWA manifest.
- Docker Compose com PostgreSQL 16 local rodando e saudavel.
- `.env` criado a partir de `.env.example` e ignorado pelo Git.
- Schema Prisma aplicado em PostgreSQL real via migration inicial.
- Seed idempotente executado em banco real.
- Auth real por e-mail/senha com hash `scrypt`, tabela `Session` e cookie HttpOnly.
- Rotas `/admin`, `/lojista`, `/entregador`, `/checkout` e `/pedido/[publicCode]` protegidas server-side.
- `/delivery`, `/lojas/demo-bufalo-burguer`, `/admin`, `/lojista`, `/entregador` e `/pedido/[publicCode]` leem Prisma.
- Checkout cria `Order`, `OrderItem`, `OrderItemAddon`, snapshots e `publicCode` via Server Action.
- Contratos de dominio existem para checkout, calculo financeiro, cupom, maioridade, loja/produto, status de pedido e permissoes.
- Testes unitarios cobrem calculo, checkout, status, permissao de lojista e maioridade.
- Smoke e2e por Playwright cobre rotas publicas, bloqueios anonimos, login admin/lojista, pedido seedado `VDB-1024` e checkout persistente.

## Apenas Demo

- `src/constants/demo-data.ts` ainda existe como dado auxiliar/legado, mas deixou de ser fonte principal das telas criticas.
- A home `/` ainda e institucional estatica.
- Botoes operacionais de aceitar/recusar/coletar ainda nao executam mutations reais.

## Persistido No Banco

- Cidades: Soure e Salvaterra.
- Bairros seedados para as duas cidades.
- Usuarios demo: admin, cliente, lojista e entregador.
- Lojas ativas, incluindo `demo-bufalo-burguer`.
- Produtos, adicional, cupom `MARAJO10`, banner, configuracao de plataforma e courier.
- Pedido demo `VDB-1024` com item, adicional, snapshots e entrega.
- Pedidos criados pelo checkout e2e com codigo `VDB-*`.

## Mockado

- Nao ha fallback mock para banco nas telas criticas.
- Fluxos operacionais de status ainda nao possuem mutations de painel; a regra de status existe e esta testada, mas a UI ainda nao aciona essas transicoes.

## Corrigido Neste Gate

- Migration SQL inicial regravada como UTF-8 sem BOM para o Prisma aplicar no shadow database.
- Handler de login corrigido para redirecionar no mesmo host da requisicao e evitar quebra de cookie entre `127.0.0.1` e `localhost`.
- Seed real alinhado ao contrato de rota `/pedido/VDB-1024`.
- Gerador de `publicCode` do checkout passou a procurar o proximo codigo livre para evitar colisao com pedidos seedados ou execucoes repetidas de e2e.
- E2E ampliado para `/entregador` bloqueado anonimo e pedido seedado `VDB-1024`.
- Docker/PostgreSQL, Prisma migrate, seed, build, lint, unit tests e Playwright passaram no ambiente local.

## Bloqueios Para Avancar

- Nenhum bloqueio tecnico restante para iniciar a proxima fase planejada.

## Riscos Restantes

- `npm audit` ainda reporta 2 vulnerabilidades moderadas em `next/postcss`; o fix automatico exige downgrade quebrador para Next 9 e nao foi aplicado.
- Ambiente local usa Node `20.18.3`; o projeto recomenda Node 24 LTS em `.nvmrc` e `package.json#engines`.
- Mutations reais de painel de lojista/admin/entregador ainda precisam ser implementadas na proxima fase com permissao server-side e AuditLog.

## Recomendacao

BASE APROVADA PARA FASE 1.2.
