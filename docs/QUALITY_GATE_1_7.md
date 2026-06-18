# QUALITY_GATE_1_7 - Onboarding Real De Lojas, Midia E Catalogo

Data: 2026-06-17.

## Escopo

Preparar cadastro real de estabelecimentos sem intervencao tecnica, com onboarding admin, vinculo de dono, midia validada, catalogo visual com fallback e horarios com multiplos intervalos.

## Rotas Implementadas

- `/admin/lojas/nova`
- `/admin/lojas/[storeId]`

Rotas revisadas:

- `/admin/lojas`
- `/lojista/configuracoes`
- `/lojista/horarios`
- `/lojista/produtos`
- `/lojista/produtos/novo`
- `/lojista/produtos/[id]`
- `/delivery`
- `/lojas/[slug]`

## Onboarding Admin

- Admin cria loja real.
- Admin edita loja real.
- Admin seleciona dono existente.
- Admin cria dono basico se informar nome, email, telefone e senha temporaria.
- Loja ativa exige dono vinculado.
- Cidade, categoria, nome e slug sao obrigatorios.
- Slug e unico.
- Comissao aceita 0 a 100%.
- Pedido minimo nao aceita valor negativo.
- Tempo medio precisa ficar entre 1 e 240 minutos.
- Mudancas criam `AuditLog`.

## Credencial Inicial Do Lojista

Decisao MVP: admin pode criar usuario lojista com senha temporaria local.

Em producao, isso deve evoluir para convite com token expiravel e definicao de senha pelo proprio lojista. Nao foi criado fluxo de convite nesta fase para evitar ampliar escopo de auth.

## Midia E Imagens

Decisao: URL validada + `MediaAsset`.

- `Store.logoUrl`, `Store.coverUrl` e `Product.imageUrl` aceitam apenas URL `http` ou `https`.
- `javascript:`, `data:`, `ftp:` e URLs invalidas sao rejeitadas.
- Extensoes aceitas: `jpg`, `jpeg`, `png`, `webp`, `gif`.
- Alguns provedores conhecidos com querystring de transformacao sao aceitos.
- `MediaAsset` registra ator, loja/produto, tipo, URL, nome de arquivo e mime type inferido.
- Fallback seguro e usado quando a imagem esta ausente ou invalida.
- Upload de arquivo nao foi implementado; producao deve usar storage externo como Vercel Blob, R2, S3 ou Supabase Storage.

## Horarios

- `StoreSchedule` agora permite multiplos intervalos por loja/dia.
- O indice unico antigo `storeId + weekday` foi removido.
- Sobreposicoes no mesmo dia sao rejeitadas.
- Checkout e vitrine consideram loja aberta se estiver dentro de qualquer intervalo valido do dia.
- Horario cruzando meia-noite ainda nao e suportado; cadastro com abertura depois do fechamento e bloqueado.

## Testes

- Unitarios ampliados para 57 testes.
- E2E ampliado para 20 testes.
- Cobertura nova: onboarding admin, dono vinculado, midia por URL validada, fallback de imagem, multiplos intervalos, bloqueios de permissao e reflexo em `/delivery`.

## Resultado

FASE 1.7 APROVADA em 2026-06-17.

Comandos executados e aprovados:

- `npm run db:generate`
- `npm run db:migrate`
- `npm run db:seed`
- `npm run lint`
- `npm run build`
- `npm run test`
- `npm run test:e2e`

Resultados:

- 57 testes unitarios passaram.
- 20 testes e2e passaram.

Observacao: `npm audit --audit-level=moderate` ainda reporta 2 vulnerabilidades moderadas em `postcss` via `next@16.2.9`. O fix automatico exige downgrade para `next@9.3.3`, incompativel com o projeto, e esta documentado em `docs/SECURITY_NOTES.md`.
