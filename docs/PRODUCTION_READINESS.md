# PRODUCTION_READINESS

Data: 2026-06-17.

## Estado

O sistema esta preparado tecnicamente para ser implantado em staging. A fase 2.2 permanece NO-GO porque o ambiente externo e o QA Android fisico nao existem.

## Pronto

- PostgreSQL e migrations.
- Seed minimal seguro.
- Checkout e pedido reais.
- Paineis cliente, lojista, entregador e admin.
- Autorizacao por papel e ownership.
- Pagamentos offline.
- AuditLog nas acoes criticas implementadas.
- PWA manifest.
- Testes unitarios e E2E.

## Obrigatorio Antes Do Pre-piloto

- Node 24 LTS.
- Banco separado.
- Secret forte.
- Dominio HTTPS.
- Migration e seed minimal.
- Admin real.
- Usuarios demo desativados.
- 3 a 5 lojas reais cadastradas.
- QA Android documentado.
- Backup e rollback testados.
- Simulacao de desativacao demo revisada e admin real ativo confirmado.

## Nao Pronto Para Producao Ampla

- Convite/reset com token.
- Upload cloud.
- Pagamento online/conciliacao.
- Horarios cruzando meia-noite.
- Monitoramento dedicado.
- Politica formal de retencao/exclusao LGPD.

## Go/No-go

O GO depende do preenchimento real de `PRE_PILOT_ACCEPTANCE_CRITERIA.md`. Testes automatizados nao substituem teste em celular fisico.

O cadastro de lojas reais pode comecar somente depois de os comandos do gate 2.1 passarem e o banco de staging separado estar protegido por backup. A abertura para pedidos continua bloqueada ate o QA Android e os criterios de campo receberem evidencia.

Gate local da fase 2.2: aprovado. Gate externo/campo: NO-GO.
