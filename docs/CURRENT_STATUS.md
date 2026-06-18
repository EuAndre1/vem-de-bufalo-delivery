# CURRENT_STATUS - Fase 2.2

Data da auditoria: 2026-06-17.

## Estado Atual

A base esta operacional com PostgreSQL real, Prisma, seed idempotente/controlado por modo, autenticacao por sessao, carrinho persistido, checkout server-side, pedido real, operacao lojista/admin, entregador basico, fechamento financeiro manual, gestao de loja/cardapio pelo lojista, onboarding admin de lojas reais, governanca administrativa e preparacao de pre-piloto operacional. A fase 2.1 acrescenta Node 24 validado, desativacao segura de contas demo e backup/restore local com confirmacao.

## Telas Usando Prisma

- `/delivery`: cidades, categorias, banners e lojas reais.
- `/lojas/[slug]`: loja, categorias, produtos, adicionais e disponibilidade reais.
- `/checkout`: carrinho persistido, endereco do cliente, itens reais, meios de pagamento habilitados pela loja e validacao server-side.
- `/pedido/[publicCode]`: pedido real, itens, snapshots, pagamento manual, registro de comprovante Pix e timeline financeira.
- `/lojista`: loja vinculada ao usuario, metricas reais, filtros e lista de pedidos reais.
- `/lojista/configuracoes`: dados operacionais da loja, formas de pagamento offline, abertura manual, pedido minimo e tempo de preparo.
- `/lojista/horarios`: horarios reais por dia da semana.
- `/lojista/categorias`: categorias reais da loja.
- `/lojista/produtos`: produtos reais da loja.
- `/lojista/produtos/novo`: criacao de produto real.
- `/lojista/produtos/[id]`: edicao de produto, grupos e opcoes de adicionais.
- `/lojista/pedidos/[publicCode]`: detalhe operacional com pagamento, confirmacao manual, entrega atribuida e timeline.
- `/lojista/financeiro`: painel financeiro real por loja vinculada ao lojista.
- `/admin`: metricas globais reais e filtros.
- `/admin/lojas`: gestao admin de lojas.
- `/admin/lojas/nova`: onboarding real de loja com dono, cidade, categoria, midia, status, comissao e formas de pagamento.
- `/admin/lojas/[storeId]`: edicao completa da loja e resumo operacional/financeiro.
- `/admin/usuarios`: listagem/filtro de usuarios reais por busca e papel.
- `/admin/usuarios/novo`: criacao de usuario real com senha temporaria.
- `/admin/usuarios/[userId]`: edicao de usuario, papel, status ativo, senha temporaria, vinculo de loja e vinculo de entregador.
- `/admin/cidades`: criacao/edicao de cidades reais, com bloqueio de cidade inativa que ainda tenha loja ativa.
- `/admin/bairros`: criacao/edicao de bairros reais com taxa de entrega, acrescimo de pedido minimo, tempo estimado e status.
- `/admin/categorias`: criacao/edicao de categorias globais reais.
- `/admin/configuracoes`: edicao de parametros chave/valor da plataforma.
- `/admin/pedidos/[publicCode]`: detalhe administrativo com pagamento, confirmacao manual com motivo, atribuicao de entregador, eventos e `AuditLog`.
- `/admin/financeiro`: painel financeiro global real com eventos financeiros.
- `/entregador`: entregas reais atribuidas ao entregador logado, ativas e concluidas recentes.
- `/entregador/entregas/[id]`: detalhe operacional da entrega com acoes server-side.

## Persistencia Financeira

- `Order.paymentStatus` suporta `PENDING`, `WAITING_CONFIRMATION`, `PAID`, `FAILED`, `CANCELED` e `REFUNDED`.
- `PIX_MANUAL` nasce como `WAITING_CONFIRMATION`.
- `CASH` e `CARD_ON_DELIVERY` nascem como `PENDING`.
- `Order` persiste `paidAt`, `paymentConfirmedById`, `platformCommissionAmount` e `merchantNetAmount`.
- `PaymentReceipt` registra referencia de comprovante informada pelo cliente.
- `PaymentEvent` registra historico financeiro de comprovante e confirmacao.
- Confirmacao de pagamento cria `AuditLog`.
- Comissao da plataforma usa `subtotal - discount` como base.
- Liquido do lojista usa `total - deliveryFee - platformCommission`.

## Auth E Permissoes

- Cliente ve apenas o proprio pedido e so registra comprovante no proprio pedido.
- Lojista ve apenas pedidos e financeiro de lojas vinculadas.
- Lojista confirma pagamento apenas da propria loja.
- Admin ve financeiro global e pode confirmar pagamento com observacao obrigatoria.
- Entregador ve e opera apenas entregas atribuidas ao proprio `courierId`.
- `outrolojista@vemdebufalo.local` e `outroentregador@vemdebufalo.local` validam bloqueios cross-ownership no seed/testes.
- Usuario inativo nao cria sessao valida e nao autentica.
- Admin nao consegue desativar/remover o papel do ultimo admin ativo.
- Rotas de governanca administrativa exigem `ADMIN` no servidor.

## Gestao De Loja E Cardapio

- Lojista gerencia apenas lojas vinculadas.
- Admin pode criar e editar lojas reais.
- Admin pode vincular dono existente ou criar usuario dono basico durante onboarding.
- Admin pode gerenciar status, comissao, cidade, categoria, midia, formas de pagamento e dados operacionais.
- Abertura manual e horarios compoem a disponibilidade efetiva.
- Horarios aceitam multiplos intervalos por dia e bloqueiam sobreposicao.
- `AddonGroup.isActive` permite desativar grupos sem apagar historico.
- Mudancas de loja, horario, categoria, produto, grupo e opcao geram `AuditLog`.
- Cliente e checkout respeitam loja ativa, loja aberta, horario, categoria ativa, produto disponivel, adicional ativo e metodo de pagamento aceito.

## Governanca Administrativa

- Admin cria/edita usuarios reais e registra `AuditLog`.
- Admin vincula usuario a `StoreMember` e `Courier`.
- Admin cria/edita cidades, bairros, categorias globais e configuracoes.
- Loja ativa exige cidade ativa.
- Bairro ativo exige cidade ativa.
- Vitrine publica filtra lojas de cidade inativa.
- Checkout bloqueia delivery para cidade/bairro inativo.
- Checkout calcula taxa de entrega e acrescimo de pedido minimo por bairro no servidor.

## Pre-piloto Operacional

- Seed foi separado em `dev`, `demo` e `minimal`.
- `db:seed:minimal` atualiza dados mestres sem apagar lojas, usuarios, carrinhos ou pedidos reais.
- Checklist de deploy, plano de pre-piloto e checklist QA manual foram criados.
- Categoria global inativa nao aparece nos filtros publicos; lojas ativas usam fallback visual "Outros".
- Configuracoes chave/valor do admin ficaram restritas a chaves conhecidas e validadas.
- Hardening mobile foi aplicado em componentes base e rotas criticas ganharam cobertura E2E mobile.

## Midia

- `Store.logoUrl`, `Store.coverUrl` e `Product.imageUrl` usam URL validada.
- `MediaAsset` registra historico de midia por ator, loja/produto e tipo.
- URLs invalidas, `javascript:`, `data:` e extensoes nao-imagem sao rejeitadas.
- Vitrine e cardapio usam fallback seguro quando a imagem esta ausente.

## Apenas Demo Ou Pendente

- Pix e manual. Nao ha integracao Pix online, webhook bancario, split automatico ou conciliacao bancaria.
- Cartao online nao esta implementado. Cartao na entrega e somente operacional, sem coleta de dados de cartao.
- Repasses ainda sao painel/draft operacional; nao ha liquidacao bancaria automatica.
- Upload real de imagem nao existe; midia usa URL validada e `MediaAsset`.
- Convite de lojista com token expiravel ainda nao existe; admin usa senha temporaria local no MVP.
- Convite de usuarios administrativos/lojistas/entregadores com token expiravel ainda nao existe; admin usa senha temporaria local no MVP.
- Tela nova de configuracoes usa chave/valor simples; validacao server-side existe, mas nao ha editor especializado por tipo.
- Categoria global inativa sai do filtro publico, mas ocultacao total de loja por categoria inativa deve ser revista antes de producao ampla.
- Horario cruzando meia-noite ainda nao e suportado.
- Home `/` continua institucional.
- Nao ha mapa avancado, roteirizacao automatica, GPS em tempo real, chat ou app nativo.
- Cancelamento/problema de entrega existe como transicao validada, mas sem fluxo de suporte avancado.
- Ganhos/carteira do entregador nao foram implementados.

## Riscos Restantes

- `npm audit` ainda reporta 2 vulnerabilidades moderadas em `next/postcss`; o fix automatico exige downgrade quebrador para Next 9.
- Staging externo e QA Android fisico ainda dependem de execucao operacional.
- A confirmacao de Pix manual depende de conferencia humana; nao prova recebimento bancario.
- Repasses nao bloqueiam pedido entregue sem pagamento confirmado; a regra atual separa eventos financeiros e operacionais.
- Node local confirmado em `24.15.0`.

## Recomendacao

NAO RECOMENDO PRE-PILOTO EM STAGING.

A base local esta pronta para deploy, mas nenhum staging HTTPS/banco externo foi provisionado e o QA Android fisico nao foi executado.

## Fase 2.2

- Matriz visual local em viewport Android: 10/10 rotas HTTP 200 e sem overflow.
- E2E passou a limpar dados operacionais demo ao final.
- Primeiro admin real possui bootstrap seguro por variaveis de ambiente.
- Vercel nao esta vinculada e nao ha equipe/projeto acessivel.
- Lojas reais cadastradas: 0.
- GO/NO-GO de campo: NO-GO.

## Fase 2.1

- Node `24.15.0` e npm `11.12.1` confirmados.
- Docker/Postgres do projeto confirmado como healthy.
- `db:demo:deactivate` possui simulacao padrao e confirmacao explicita.
- Admin demo nao pode ser desativado sem admin real ativo.
- `db:backup` usa `pg_dump` custom no servico Postgres deste projeto.
- `db:restore` exige confirmacao literal e cria backup pre-restore.
- `BACKUP_ROLLBACK.md` registra o procedimento operacional.
- QA Android ganhou campos de evidencia e criterio objetivo de bloqueio.
- Validacao final: 67 testes unitarios e 25 testes E2E passaram.
- Backup e restore foram ensaiados no PostgreSQL local exclusivo do projeto.

## Staging E Campo

- Contrato de variaveis obrigatorias foi criado e testado.
- Staging, backup, primeira implantacao e rollback estao documentados.
- Onboarding real possui template sem dados sensiveis.
- Criterios objetivos de GO/NO-GO foram criados.
- QA Android foi ampliado com evidencia de execucao.
- Loja inexistente possui E2E de 404 controlado.
- Validacao final: 66 testes unitarios e 25 testes E2E passaram.
