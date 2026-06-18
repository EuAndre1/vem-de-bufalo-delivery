# QUALITY_GATE_2_0 - Pre-piloto real e staging

Data: 2026-06-17.

## Entregas

- Contrato testavel de variaveis de staging/producao.
- Documentacao de staging, backup e rollback.
- Documento de prontidao de producao.
- Template seguro de onboarding real.
- Criterios de aceite do pre-piloto.
- QA Android ampliado.
- Seed minimal mantido como unico seed permitido em ambiente real.
- E2E de loja inexistente com 404 controlado.
- Script E2E reseeda dados locais antes da suite.

## Limitacao

A aprovacao automatizada prepara o sistema. O inicio efetivo do piloto depende de QA em Android fisico e criterios de campo preenchidos.

## Pendencias

- Node local 20.18.3; ambiente real deve usar Node 24 LTS.
- Staging externo nao foi provisionado sem credenciais.
- QA em aparelho fisico deve ser executado pela operacao.
- Vulnerabilidade moderada conhecida em PostCSS via Next continua documentada.

## Decisao

FASE 2.0 APROVADA PARA PRE-PILOTO REAL.

Resultados finais:

- `db:generate`: passou.
- `db:migrate`: passou.
- `db:seed:minimal`: passou.
- `lint`: passou.
- `build`: passou.
- Testes unitarios: 66/66.
- Testes E2E: 25/25 contra build de producao.
- `npm audit`: 2 vulnerabilidades moderadas conhecidas em PostCSS via Next; downgrade quebrador nao aplicado.
