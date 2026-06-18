# ACCEPTANCE_CHECKLIST

## Quality Gate 0.1

- [x] Docker funcionando
- [x] PostgreSQL funcionando
- [x] Migration aplicada/sincronizada
- [x] Seed executado
- [x] Auth validada
- [x] Rotas protegidas validadas
- [x] Checkout cria pedido real

## Fase 1.2

- [x] `/delivery` usa lojas reais do banco
- [x] `/lojas/[slug]` usa loja, categorias, produtos e adicionais reais
- [x] Carrinho persistido aceita uma loja por vez
- [x] Checkout consome carrinho real
- [x] Checkout valida server-side
- [x] Pedido preserva snapshots
- [x] Cliente ve pedido proprio
- [x] Lojista ve pedido da propria loja
- [x] Admin ve pedido global
- [x] Lojista aceita pedido respeitando maquina de estados
- [x] Admin intervem apenas com motivo
- [x] Mudanca de status prepara `OrderStatusEvent` e `AuditLog`
- [x] Produto 18+ exige confirmacao
- [x] Cupom valido altera total
- [x] Cupom invalido e rejeitado

## Fase 1.3

- [x] `/lojista` tem metricas reais do dia
- [x] `/lojista` tem filtros reais de pedidos
- [x] `/lojista/pedidos/[publicCode]` existe e valida acesso por loja
- [x] Lojista avanca status pelo detalhe do pedido
- [x] `/admin` tem metricas globais e filtros reais
- [x] `/admin/pedidos/[publicCode]` existe e exige ADMIN
- [x] Admin ve eventos e `AuditLog`
- [x] Admin intervem apenas com motivo
- [x] Cliente ve mensagens claras em `/pedido/[publicCode]`
- [x] Lojista de outra loja e bloqueado em detalhe operacional
- [x] Testes e2e cobrem cliente cria pedido, lojista aceita/avanca e admin intervem

## Fase 1.4

- [x] `Delivery` possui campos operacionais basicos
- [x] `DeliveryStatusEvent` registra timeline de entrega
- [x] `/entregador` lista entregas reais atribuidas
- [x] `/entregador/entregas/[id]` bloqueia anonimo e entregador nao atribuido
- [x] Admin atribui entregador ativo no detalhe do pedido
- [x] Nao duplica entrega ativa para o mesmo pedido
- [x] Entregador aceita entrega atribuida
- [x] Entregador marca coletado apenas quando pedido esta pronto
- [x] Entregador marca em rota depois de coletado
- [x] Entregador marca entregue depois de em rota
- [x] `ON_ROUTE` atualiza pedido para `DISPATCHED`
- [x] `DELIVERED` atualiza pedido para `DELIVERED`
- [x] Cliente ve entrega entregue no pedido
- [x] Lojista ve status de entrega no detalhe
- [x] Admin ve eventos/auditoria da entrega

## Fase 1.5

- [x] Pix manual nasce como `WAITING_CONFIRMATION`
- [x] Dinheiro na entrega nasce como `PENDING`
- [x] Cartao na entrega nasce como `PENDING`
- [x] Checkout nao coleta dados de cartao
- [x] Cliente informa referencia de comprovante Pix no proprio pedido
- [x] Comprovante Pix cria `PaymentReceipt`
- [x] Comprovante Pix cria `PaymentEvent`
- [x] Lojista confirma pagamento apenas da propria loja
- [x] Admin confirma pagamento com observacao obrigatoria
- [x] Confirmacao de pagamento define `Order.paymentStatus = PAID`
- [x] Confirmacao de pagamento preenche `paidAt` e `paymentConfirmedById`
- [x] Confirmacao de pagamento aprova comprovantes pendentes
- [x] Confirmacao de pagamento cria `PaymentEvent`
- [x] Confirmacao de pagamento cria `AuditLog`
- [x] Comissao e liquido do lojista sao calculados no servidor
- [x] `/lojista/financeiro` usa pedidos reais da loja
- [x] `/admin/financeiro` usa pedidos reais globais
- [x] Testes unitarios cobrem calculo financeiro e permissoes
- [x] Testes e2e cobrem Pix manual, dinheiro, cartao na entrega e paineis financeiros

## Fase 1.6

- [x] `/lojista/configuracoes` existe e exige lojista/admin
- [x] Lojista edita apenas a propria loja
- [x] Lojista abre/fecha loja manualmente
- [x] Lojista edita pedido minimo e tempo de preparo
- [x] Lojista liga/desliga metodos offline aceitos
- [x] `commissionRate` e somente leitura para lojista
- [x] `/lojista/horarios` gerencia horarios por dia
- [x] Horario afeta disponibilidade da loja
- [x] `/lojista/categorias` cria/edita/ativa/desativa categorias
- [x] `/lojista/produtos` lista produtos reais
- [x] `/lojista/produtos/novo` cria produto real
- [x] `/lojista/produtos/[id]` edita produto real
- [x] Produto indisponivel nao pode ser comprado
- [x] Produto 18+ continua acionando confirmacao de idade
- [x] Grupos e opcoes de adicionais sao gerenciados no produto
- [x] Grupo/opcao de adicional inativo nao aparece para cliente
- [x] `/admin/lojas` altera status e comissao
- [x] Loja suspensa bloqueia checkout
- [x] Mudancas relevantes criam `AuditLog`
- [x] Testes unitarios cobrem regras de gestao
- [x] E2E cobre fluxo lojista e admin

## Fase 1.7

- [x] `/admin/lojas/nova` existe e exige admin
- [x] `/admin/lojas/[storeId]` existe e exige admin
- [x] Admin cria loja real
- [x] Admin edita loja real
- [x] Admin vincula dono existente
- [x] Admin pode criar usuario dono basico no onboarding
- [x] Loja ativa exige dono vinculado
- [x] Slug unico e validado
- [x] Cidade e categoria sao obrigatorias
- [x] Comissao fica entre 0 e 100%
- [x] Pedido minimo nao aceita valor negativo
- [x] Midia usa URL validada
- [x] `MediaAsset` registra midia de loja/produto
- [x] Imagem insegura e rejeitada
- [x] Fallback visual existe para loja e produto
- [x] Lojista edita logo/capa da propria loja
- [x] Produto aceita imagem validada
- [x] Horarios aceitam multiplos intervalos por dia
- [x] Horarios sobrepostos sao rejeitados
- [x] Checkout e vitrine respeitam qualquer intervalo valido do dia
- [x] Entregador, cliente, anonimo e outro lojista seguem bloqueados em gestao
- [x] E2E cobre onboarding admin e gestao lojista com midia/multiplos horarios

## Fase 1.8

- [x] `User.isActive` existe e bloqueia login/sessao de usuario inativo
- [x] `/admin/usuarios` lista e filtra usuarios reais
- [x] `/admin/usuarios/novo` cria usuario real com senha temporaria
- [x] `/admin/usuarios/[userId]` edita usuario, papel, status ativo e senha temporaria
- [x] Admin nao consegue remover/desativar o ultimo admin ativo
- [x] Admin vincula usuario a loja por `StoreMember`
- [x] Admin vincula usuario a entregador por `Courier`
- [x] `/admin/cidades` cria/edita cidades reais
- [x] Cidade inativa nao pode manter loja ativa
- [x] `/admin/bairros` cria/edita bairros reais
- [x] Bairro ativo exige cidade ativa
- [x] Bairro possui taxa de entrega, acrescimo de pedido minimo, tempo estimado e ordenacao
- [x] Checkout usa taxa e acrescimo de bairro no servidor
- [x] Checkout bloqueia cidade/bairro inativo para delivery
- [x] `/admin/categorias` cria/edita categorias globais reais
- [x] `/admin/configuracoes` edita `PlatformSetting`
- [x] Configuracoes financeiras/Pix passam por validacao server-side
- [x] Acoes de governanca criam `AuditLog`
- [x] Rotas novas bloqueiam perfis nao admin
- [x] Testes unitarios cobrem validacoes de governanca
- [x] E2E cobre CRUD basico de usuarios, cidades, bairros, categorias e configuracoes

## Fase 1.9

- [x] Preflight executado
- [x] Seed separado em `dev`, `demo` e `minimal`
- [x] Seed minimal nao apaga dados operacionais reais
- [x] Checklist de deploy criado
- [x] Plano de pre-piloto criado
- [x] Checklist QA manual criado
- [x] Hardening mobile aplicado em componentes base
- [x] E2E mobile cobre cliente, lojista, entregador e admin
- [x] Manifest PWA validado por E2E
- [x] Categoria global inativa tem fallback publico seguro
- [x] Configuracoes chave/valor aceitam apenas chaves conhecidas
- [x] Seguranca operacional atualizada em `SECURITY_NOTES`

## Comandos

- [x] `npm run lint`
- [x] `npm run build`
- [x] `npm run db:generate`
- [x] `npm run db:migrate`
- [x] `npm run db:seed:minimal`
- [x] `npm run db:seed`
- [x] `npm run test`
- [x] `npm run test:e2e`

## Fase 2.0

- [x] Scripts obrigatorios revisados
- [x] Seed minimal sem limpeza operacional
- [x] Contrato de ambiente real criado e testado
- [x] `STAGING_SETUP.md` criado
- [x] `PRODUCTION_READINESS.md` criado
- [x] Template de onboarding real criado
- [x] Criterios de aceite do pre-piloto criados
- [x] QA Android ampliado
- [x] Backup e rollback documentados
- [x] Loja inexistente coberta por E2E
- [x] Seguranca operacional revisada

## Decisao

FASE 2.0 APROVADA PARA PRE-PILOTO REAL em 2026-06-17, condicionada a QA em aparelho fisico e checklist de campo antes de receber clientes reais.

`npm run db:generate`, `npm run db:migrate`, `npm run db:seed:minimal`, `npm run lint`, `npm run build`, `npm run test` (66/66) e `npm run test:e2e` (25/25) passaram. `npm audit --audit-level=moderate` segue com 2 vulnerabilidades moderadas conhecidas em `postcss` via `next`, documentadas em `docs/SECURITY_NOTES.md`.
