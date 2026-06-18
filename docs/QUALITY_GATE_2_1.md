# QUALITY_GATE_2_1 - Staging real, backup e QA Android

Data: 2026-06-17.

## Entregas

- Ambiente local confirmado em Node 24.15.0 e npm 11.12.1.
- PostgreSQL 16 exclusivo do projeto validado como healthy.
- Seed demo bloqueado por padrao fora de banco local.
- Script de desativacao restrito aos e-mails demo conhecidos.
- Protecao impede desativar o admin demo sem admin real ativo.
- Backup em formato custom via Docker Compose.
- Restore com confirmacao literal e backup automatico pre-restore.
- Procedimento de rollback documentado.
- QA Android e criterios GO/NO-GO atualizados para evidencia rastreavel.

## Decisao

FASE 2.1 APROVADA PARA CADASTRAR LOJAS REAIS em staging controlado.

Isso nao autoriza abrir pedidos do piloto. O GO operacional continua condicionado a staging externo separado, contas demo desativadas depois da criacao do admin real e QA em Android fisico preenchido.

## Resultados

- `db:generate`: passou.
- `db:migrate`: passou, schema em sincronia.
- `db:seed:minimal`: passou.
- `lint`: passou sem erros ou avisos.
- `build`: passou.
- Testes unitarios: 67/67.
- Testes E2E: 25/25.
- Backup: dump custom criado com sucesso.
- Restore: passou e criou backup pre-restore.
- Simulacao demo: identificou somente as seis contas conhecidas.
- `npm audit`: 2 vulnerabilidades moderadas conhecidas em PostCSS via Next 16.2.9; downgrade para Next 9 nao aplicado.

## Pendencias De Campo

- Provisionar staging externo com HTTPS e banco separado.
- Criar e validar admin real.
- Desativar contas demo no staging.
- Executar QA em Android fisico e anexar evidencias.
- Preencher integralmente os criterios GO/NO-GO antes de aceitar pedidos.
