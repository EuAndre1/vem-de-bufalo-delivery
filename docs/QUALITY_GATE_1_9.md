# QUALITY_GATE_1_9 - Pre-piloto operacional

Data: 2026-06-17.

## Escopo

Preparacao para pre-piloto com 3 a 5 lojas reais, sem Pix online, app nativo, chat, mapa avancado ou novos modulos grandes.

## Entregas

- Seed separado em `dev`, `demo` e `minimal`.
- `db:seed:minimal` nao apaga carrinhos, pedidos, lojas ou usuarios reais.
- Checklist de deploy criado.
- Plano de pre-piloto criado.
- Checklist QA manual criado.
- Hardening mobile aplicado em componentes base.
- E2E mobile adicionado para cliente, lojista, entregador e admin.
- Manifest PWA validado por E2E.
- Categoria global inativa definida: sai dos filtros publicos e loja ativa usa fallback publico "Outros".
- Configuracoes chave/valor fechadas para lista editavel conhecida.
- Chave Pix da plataforma marcada como sensivel para auditoria.

## Regras De Seed

- `npm run db:seed`: desenvolvimento local, recria dados demo controlados.
- `npm run db:seed:demo`: demonstracao, dados demo controlados.
- `npm run db:seed:minimal`: pre-piloto/producao, apenas dados mestres basicos e settings, sem limpeza operacional.

## Pendencias Reais

- Node local esta em 20.18.3; producao deve usar Node 24 LTS.
- Convite/reset com token ainda nao existe.
- Upload real/cloud storage ainda nao existe.
- Horario cruzando meia-noite ainda nao e suportado.
- `npm audit` segue com vulnerabilidade moderada conhecida em `postcss` via Next.
- Configuracoes continuam com UI chave/valor simples, embora agora restritas a chaves conhecidas.

## Decisao

FASE 1.9 APROVADA se os comandos finais passarem.
