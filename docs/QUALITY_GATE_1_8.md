# QUALITY_GATE_1_8 - Governanca administrativa

Data: 2026-06-17.

## Escopo

Fase 1.8 implementou governanca administrativa para usuarios, cidades, bairros, categorias globais e configuracoes da plataforma. O objetivo foi permitir que o admin opere dados mestres reais sem editar seed/codigo e sem criar inconsistencias no marketplace.

## Implementado

- `User.isActive` foi adicionado ao schema e a sessao/login ignoram usuarios inativos.
- Admin cria e edita usuarios em `/admin/usuarios` e `/admin/usuarios/novo`.
- Admin altera papel principal, status ativo/inativo e senha temporaria sem expor senha em `AuditLog`.
- Protecao impede desativar ou remover o papel do ultimo admin ativo.
- Admin vincula usuario a loja via `StoreMember`.
- Admin vincula usuario a entregador via `Courier`.
- Admin cria/edita cidades em `/admin/cidades`.
- Cidade inativa nao pode ter loja ativa; tentativa e bloqueada no servidor.
- Admin cria/edita bairros em `/admin/bairros`.
- Bairro tem taxa base, acrescimo de pedido minimo, tempo estimado, ordenacao e status ativo.
- Bairro ativo exige cidade ativa.
- Checkout usa taxa e acrescimo do bairro no servidor.
- Checkout bloqueia cidade/bairro inativo para delivery.
- Vitrine publica filtra lojas ativas em cidade ativa.
- Admin cria/edita categorias globais em `/admin/categorias`.
- Admin altera configuracoes chave/valor em `/admin/configuracoes`.
- Chaves financeiras e Pix passam por validacao de dominio; `AuditLog` registra chave e sensibilidade, nao o valor sensivel.
- Novas acoes administrativas relevantes criam `AuditLog`.
- E2E cobre rotas novas, bloqueio de perfis indevidos e fluxo CRUD basico de governanca.

## Banco

Migration aplicada:

```txt
prisma/migrations/20260617000400_admin_governance_master_data/migration.sql
```

Campos adicionados:

```txt
User.isActive
Neighborhood.minOrderExtra
Neighborhood.estimatedDeliveryMinutes
Neighborhood.sortOrder
```

Indices adicionados:

```txt
User.isActive
Neighborhood.isActive
```

## Rotas

```txt
GET /admin/usuarios
GET /admin/usuarios/novo
GET /admin/usuarios/[userId]
GET /admin/cidades
GET /admin/bairros
GET /admin/categorias
GET /admin/configuracoes
```

## Server Actions

```txt
adminCreateUserAction(formData)
adminUpdateUserAction(formData)
adminUpsertStoreMemberAction(formData)
adminUpsertCourierAction(formData)
adminUpsertCityAction(formData)
adminUpsertNeighborhoodAction(formData)
adminUpsertGlobalCategoryAction(formData)
adminUpsertPlatformSettingAction(formData)
```

## Testes

- Unitarios: validacao de papel, usuario admin, ultimo admin ativo, cidade/bairro, categoria global, configuracao, checkout com bairro inativo e audit log.
- E2E: rotas novas bloqueiam perfis indevidos; admin governa usuarios, cidades, bairros, categorias e configuracoes.
- `npm run test:e2e` roda com `workers: 1` porque a suite usa um banco local compartilhado e mutacoes administrativas dependem de ordem/seed.

## Pendencias Reais

- Convite de usuario com token expiravel ainda nao existe; o MVP usa senha temporaria local.
- Nao ha trilha visual completa de `AuditLog` por entidade nas telas novas; os registros sao persistidos no banco.
- Configuracoes sao chave/valor simples; nao ha UI especializada por tipo de setting.
- Categoria global inativa deixa de aparecer como filtro publico, mas regras finas de ocultar loja por categoria inativa devem ser endurecidas antes de producao ampla.
- `npm audit --audit-level=moderate` continua reportando vulnerabilidade moderada em `postcss` via `next`; fix automatico exige downgrade major incompativel.
- Ambiente local validado usou Node `20.18.3`; o projeto recomenda Node 24 LTS.

## Decisao

FASE 1.8 APROVADA.

A base pode avancar para a proxima fase com as ressalvas acima documentadas. Nao ha mock silencioso nas rotas entregues nesta fase.
