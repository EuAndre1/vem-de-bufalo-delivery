# Vem de Bufalo

Marketplace local de delivery para Soure e Salvaterra, na Ilha do Marajo.

## Estado Atual

Este repositorio esta tecnicamente preparado para deploy em staging apos a **Fase 2.2**, mas o pre-piloto permanece NO-GO ate existir staging HTTPS, banco separado e QA Android fisico.

## Stack

- Next.js App Router
- TypeScript strict
- Tailwind CSS
- Prisma ORM
- PostgreSQL
- Zod
- React Hook Form
- Playwright para smoke e2e
- Node.js 24 LTS recomendado

## Setup Local

```bash
npm install
cp .env.example .env
docker compose up -d postgres
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

## Seeds

```bash
npm run db:seed          # dev local com dados demo controlados
npm run db:seed:demo     # demonstracao com dados demo controlados
npm run db:seed:minimal  # pre-piloto/producao, sem apagar dados operacionais
```

Nao rode `db:seed` nem `db:seed:demo` em producao com dados reais.
Seeds demo sao bloqueados fora de `localhost`/`127.0.0.1`, salvo confirmacao explicita documentada para ambiente descartavel.

## Contas Demo

Primeiro execute a simulacao:

```bash
npm run db:demo:deactivate
```

Depois de criar e validar um admin real ativo:

```bash
npm run db:demo:deactivate -- --confirm=DEACTIVATE_DEMO_USERS
```

O script afeta somente os seis e-mails demo conhecidos, invalida suas sessoes e nao remove usuarios, lojas, pedidos ou historico. Ele aborta se a desativacao deixaria a plataforma sem admin real ativo.

## Primeiro Admin Real

Em banco de staging vazio, forneca nome, email, telefone e senha por variaveis de ambiente e execute:

```bash
npm run db:admin:bootstrap -- --confirm=CREATE_FIRST_REAL_ADMIN
```

O comando aborta se ja houver admin ativo e nao imprime a senha.

## Backup E Restore Local

```bash
npm run db:backup
npm run db:backup -- --output=backups/antes-da-migration.dump
npm run db:restore -- --file=backups/antes-da-migration.dump --confirm=RESTORE_VEM_DE_BUFALO
```

Os comandos usam apenas o servico `postgres` do `docker-compose.yml` deste projeto. O restore cria um novo backup de seguranca antes de limpar/restaurar o banco e nunca executa sem a confirmacao literal.

## Credenciais Locais Do Seed

Senha para todos os usuarios demo: `VemDeBufalo@2026`

- `admin@vemdebufalo.local`
- `cliente@vemdebufalo.local`
- `lojista@vemdebufalo.local`
- `outrolojista@vemdebufalo.local`
- `entregador@vemdebufalo.local`
- `outroentregador@vemdebufalo.local`

## Fluxos Validados

- Cliente acessa `/delivery`, abre `/lojas/demo-bufalo-burguer`, adiciona itens ao carrinho, fecha checkout e ve `/pedido/[publicCode]`.
- Lojista acessa `/lojista`, filtra pedidos reais da propria loja e opera `/lojista/pedidos/[publicCode]`.
- Admin acessa `/admin`, filtra pedidos globais e intervem em `/admin/pedidos/[publicCode]` com motivo auditado.
- Admin atribui entregador ativo no detalhe do pedido.
- Entregador acessa `/entregador`, abre `/entregador/entregas/[id]` e opera a entrega real.
- Cliente acompanha status de entrega em `/pedido/[publicCode]`.
- Cliente registra referencia de comprovante Pix manual no proprio pedido.
- Lojista confirma pagamento manual da propria loja.
- Admin confirma pagamento manual com observacao auditada.
- Painel `/lojista/financeiro` exibe financeiro real da loja.
- Painel `/admin/financeiro` exibe financeiro global real.
- Lojista gerencia configuracoes da loja, horarios, categorias, produtos e adicionais.
- Admin gerencia lojas, status operacional e comissao.
- Admin cria loja real em `/admin/lojas/nova` e edita onboarding em `/admin/lojas/[storeId]`.
- Admin vincula dono existente ou cria dono basico com senha temporaria local.
- Admin cria/edita usuarios, ativa/inativa contas, altera papeis e vincula loja/entregador.
- Admin gerencia cidades, bairros com taxa/acrescimo, categorias globais e configuracoes da plataforma.
- Cidade/bairro inativo bloqueia checkout de delivery no servidor.
- Categoria global inativa sai dos filtros publicos e lojas ativas usam fallback "Outros".
- Seed minimal prepara dados mestres sem apagar pedidos, carrinhos, lojas ou usuarios reais.
- Manifest PWA e fluxos mobile principais possuem cobertura E2E.
- Logo, capa e imagem de produto usam URL validada e fallback seguro.
- Horarios aceitam multiplos intervalos por dia sem sobreposicao.
- Loja publica, carrinho e checkout respeitam status, abertura manual, horario, produto indisponivel, grupo inativo e opcao indisponivel.
- Rotas restritas bloqueiam anonimos.
- Lojista sem vinculo com a loja nao acessa detalhe de pedido de outra loja.
- Entregador nao acessa entrega atribuida a outro entregador.

## Scripts De Qualidade

```bash
npm run lint
npm run build
npm run db:generate
npm run db:migrate
npm run db:seed
npm run db:backup
npm run test
npm run test:e2e
npm run test:visual
```

## Pre-piloto

Leia antes de cadastrar lojas reais:

- `docs/DEPLOY_CHECKLIST.md`
- `docs/PRE_PILOT_PLAN.md`
- `docs/MANUAL_QA_CHECKLIST.md`

O pre-piloto recomendado e controlado com 3 a 5 lojas em Soure/Salvaterra, usando Pix manual, dinheiro e cartao na entrega.

Antes de receber dados reais:

- usar Node 24 LTS;
- configurar banco e dominio HTTPS separados;
- executar `npx prisma migrate deploy`;
- executar somente `npm run db:seed:minimal`;
- desativar usuarios demo;
- preencher `docs/PRE_PILOT_ACCEPTANCE_CRITERIA.md`;
- executar QA em Android real.

## Rotas Validadas

- `/`
- `/delivery`
- `/lojas/demo-bufalo-burguer`
- `/checkout`
- `/pedido/VDB-1024`
- `/lojista`
- `/lojista/pedidos/VDB-1024`
- `/lojista/financeiro`
- `/lojista/configuracoes`
- `/lojista/horarios`
- `/lojista/categorias`
- `/lojista/produtos`
- `/lojista/produtos/novo`
- `/lojista/produtos/[id]`
- `/admin`
- `/admin/pedidos/VDB-1024`
- `/admin/financeiro`
- `/admin/lojas`
- `/admin/lojas/nova`
- `/admin/lojas/[storeId]`
- `/admin/usuarios`
- `/admin/usuarios/novo`
- `/admin/usuarios/[userId]`
- `/admin/cidades`
- `/admin/bairros`
- `/admin/categorias`
- `/admin/configuracoes`
- `/entregador`
- `/entregador/entregas/[id]`
- `/manifest.webmanifest`

## Documentacao Oficial

Antes de alterar regra de negocio, leia:

- `docs/CODEX_INSTRUCTIONS.md`
- `docs/PROJECT_BRIEF.md`
- `docs/BUSINESS_RULES.md`
- `docs/ARCHITECTURE.md`
- `docs/DESIGN_SYSTEM.md`
- `docs/DATABASE_SCHEMA.md`
- `docs/API_SPEC.md`
- `docs/ROADMAP.md`
- `docs/REFERENCES.md`

Relatorios do gate:

- `docs/CURRENT_STATUS.md`
- `docs/QUALITY_GATE_ZERO.md`
- `docs/QUALITY_GATE_0_1.md`
- `docs/QUALITY_GATE_1_2.md`
- `docs/QUALITY_GATE_1_3.md`
- `docs/QUALITY_GATE_1_4.md`
- `docs/QUALITY_GATE_1_5.md`
- `docs/QUALITY_GATE_1_6.md`
- `docs/QUALITY_GATE_1_7.md`
- `docs/QUALITY_GATE_1_8.md`
- `docs/QUALITY_GATE_1_9.md`
- `docs/QUALITY_GATE_2_0.md`
- `docs/QUALITY_GATE_2_1.md`
- `docs/QUALITY_GATE_2_2.md`
- `docs/BACKUP_ROLLBACK.md`
- `docs/DEPLOY_CHECKLIST.md`
- `docs/STAGING_SETUP.md`
- `docs/PRODUCTION_READINESS.md`
- `docs/REAL_STORE_ONBOARDING_TEMPLATE.md`
- `docs/PRE_PILOT_ACCEPTANCE_CRITERIA.md`
- `docs/PRE_PILOT_PLAN.md`
- `docs/MANUAL_QA_CHECKLIST.md`
- `docs/ACCEPTANCE_CHECKLIST.md`
- `docs/SECURITY_NOTES.md`
