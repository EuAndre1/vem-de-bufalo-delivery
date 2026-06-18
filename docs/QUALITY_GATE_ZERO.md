# QUALITY_GATE_ZERO

## Objetivo

Auditar e endurecer a fundacao antes de novas funcionalidades.

## Decisoes

- Manter PostgreSQL como banco obrigatorio.
- Nao esconder ausencia de banco: `db:seed` deve falhar se `DATABASE_URL` nao existir.
- Usar Node.js 24 LTS como linha recomendada.
- Usar testes unitarios com runner nativo Node + `tsx`, sem Vitest, para evitar Vite desnecessario.
- Usar Playwright para smoke e fluxo real de rotas principais.
- Manter paginas demo apenas como superficie visual temporaria, sem serem fonte de verdade das telas criticas.

## Arquitetura Atual

- `src/app`: rotas Next.
- `src/components/ui`: primitivos visuais.
- `src/components/layout`: casca de navegacao.
- `src/components/domain`: componentes do dominio de marketplace.
- `src/lib/auth`: contrato de sessao.
- `src/lib/permissions`: autorizacao por papel/ownership.
- `src/lib/checkout`: validacao server-side de checkout.
- `src/lib/orders`: calculo financeiro e maquina de status.
- `src/lib/stores`: disponibilidade de loja/produto/pagamento.
- `src/server/actions`: mutations server-side.
- `src/server/repositories`: consultas Prisma.
- `src/server/services`: servicos server-side sem acoplamento a UI.

## Resultado

Fundacao aprovada apos o Quality Gate 0.1. Banco PostgreSQL real, auth, seed, build, lint, unit tests e e2e foram validados em 2026-06-16.
