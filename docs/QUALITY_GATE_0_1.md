# QUALITY_GATE_0_1 - Banco Real, Autenticacao E Persistencia Inicial

## Objetivo

Eliminar bloqueios restantes do Quality Gate Zero: banco real, sessao, permissoes runtime, telas criticas lendo Prisma e checkout persistindo pedido.

## Resultado

Aprovado em 2026-06-16 no ambiente local Windows com Docker Desktop, PostgreSQL 16 e Playwright Chromium.

## Implementado E Validado

- `docker-compose.yml` com PostgreSQL local:
  - banco: `vem_de_bufalo`
  - usuario: `vem_de_bufalo`
  - senha local: `vem_de_bufalo_dev_password`
  - porta: `5432`
- `.env` criado a partir de `.env.example` e ignorado pelo Git.
- Schema Prisma com `Session`.
- Migration SQL inicial aplicada em PostgreSQL real.
- Seed idempotente executado com dados minimos do marketplace.
- Auth por e-mail/senha com hash `scrypt`.
- Sessao persistida em banco e cookie HttpOnly `vdb_session`.
- Login/logout em `/api/auth/login` e `/api/auth/logout`.
- Pagina `/login`.
- Protecao server-side em `/checkout`, `/pedido/[publicCode]`, `/lojista`, `/admin` e `/entregador`.
- Repositorios Prisma para leitura publica, admin, lojista, entregador e pedido.
- Checkout persistente inicial via Server Action.
- Pedido seedado `VDB-1024` acessivel por cliente autenticado.

## Correcoes Durante A Validacao

- Removido BOM da migration SQL, que causava erro `P3006` no shadow database.
- Corrigido redirect do login para preservar o host da requisicao e manter cookie valido.
- Seed alterado de `VDB-1001` para `VDB-1024`, conforme contrato de rotas minimas.
- Gerador de `publicCode` ajustado para buscar o proximo codigo livre.
- E2E ampliado para validar `/entregador` e `/pedido/VDB-1024`.

## Evidencias

- `docker compose ps`: container `vem-de-bufalo-postgres` saudavel.
- `npm run db:migrate`: migration aplicada e depois reportada como em sync.
- `npm run db:seed`: executado sem erro.
- Consulta Prisma confirmou usuarios por papel, Soure/Salvaterra, bairros, lojas, produtos, adicional, cupom, banner, setting, courier, pedido `VDB-1024` e entrega.
- `npm run test:e2e`: 11 testes Playwright passaram.

## Veredito

BASE APROVADA PARA FASE 1.2.
