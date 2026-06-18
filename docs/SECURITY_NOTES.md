# SECURITY_NOTES

## Node.js

Recomendacao: Node.js 24 LTS. Na fase 2.1 o ambiente local foi validado em Node `24.15.0` e npm `11.12.1`. `.nvmrc` e `package.json#engines` mantem a exigencia.

## npm audit

`npm audit --audit-level=moderate` ainda reporta 2 vulnerabilidades moderadas:

- `next` via `postcss`
- `postcss <8.5.10` embutido em `next@16.2.9`

O fix automatico sugerido pelo npm exige `npm audit fix --force` e instalaria `next@9.3.3`, um downgrade major incompativel com App Router/Next 16. Nao foi aplicado.

## Dependencias De Teste

Vitest foi removido para evitar Vite/esbuild desnecessarios. Os testes unitarios usam Node test runner + `tsx`. Playwright ficou restrito ao smoke e2e.

## Auth Implementada No Gate 0.1

- Hash de senha com `scrypt` e salt aleatorio.
- Sessao persistida em tabela `Session`.
- Cookie HttpOnly `vdb_session`, `sameSite=lax`, `secure` em producao.
- Login por e-mail/senha para base local inicial.
- Redirect de login preserva host da requisicao para evitar perda de cookie entre `127.0.0.1` e `localhost`.

## Fase 1.3

- Detalhe de pedido do lojista valida vinculo com `storeId` no servidor.
- Detalhe de pedido admin exige papel `ADMIN` no servidor.
- Intervencao admin exige motivo antes de persistir mudanca de status.
- Mudancas de status geram `OrderStatusEvent` e `AuditLog`.
- Seed inclui `outrolojista@vemdebufalo.local` vinculado a outra loja para validar bloqueio cross-store.

## Fase 1.4

- Atribuicao de entrega exige `ADMIN` e entregador `ACTIVE`.
- Entregador autenticado so acessa entrega vinculada ao proprio `courierId`.
- `outroentregador@vemdebufalo.local` valida bloqueio de entrega alheia.
- Mudancas de entrega geram `DeliveryStatusEvent` e `AuditLog`.
- Entrega em rota/entregue atualiza status do pedido por server action, tambem com `OrderStatusEvent`.

## Fase 1.5

- Cliente so registra comprovante Pix em pedido proprio.
- Lojista so confirma pagamento de pedido da propria loja.
- Admin confirma pagamento globalmente apenas com observacao.
- Confirmacao de pagamento gera `PaymentEvent` e `AuditLog`.
- Cartao na entrega nao coleta nem persiste dados de cartao.
- Pix manual nao e tratado como confirmacao bancaria automatica.

## Fase 1.6

- Rotas de gestao de loja exigem sessao de lojista/admin no servidor.
- Mutations de loja, categoria, produto, grupo e opcao validam vinculo por `storeId`.
- Admin altera status, comissao e dados operacionais com registro em `AuditLog`.
- Loja publica e checkout usam disponibilidade efetiva: status `ACTIVE`, abertura manual e horario cadastrado.
- Produto indisponivel, grupo inativo e opcao indisponivel sao bloqueados em carrinho/checkout no servidor.
- URLs de imagem sao persistidas como texto; upload, proxy e validacao de dominio ficam pendentes antes de producao.

## Fase 1.7

- Admin cria/edita loja apenas com papel `ADMIN`.
- Loja `ACTIVE` exige dono vinculado.
- Onboarding pode criar usuario lojista basico com senha temporaria local; em producao deve evoluir para convite/reset com token expiravel.
- URL publica de imagem passa por validacao server-side em `src/lib/media/media.ts`.
- Protocolos `javascript:`, `data:`, `ftp:` e URLs invalidas sao rejeitados.
- `MediaAsset` registra ator, loja/produto e tipo de midia para auditoria.
- Upload local de arquivo nao foi implementado para evitar persistencia incompatível com Vercel/serverless.
- Horarios com sobreposicao sao rejeitados no servidor.

## Fase 1.8

- Usuario inativo nao autentica e sessao existente deixa de ser considerada valida.
- Criacao/edicao de usuario exige `ADMIN`.
- Senha temporaria pode ser definida pelo admin, mas nunca e gravada em `AuditLog`.
- Admin nao pode desativar ou remover papel do ultimo admin ativo.
- Vinculo de loja e entregador exige entidade existente e registra `AuditLog`.
- Cidade inativa nao pode manter loja ativa; loja ativa exige cidade ativa.
- Bairro ativo exige cidade ativa.
- Checkout bloqueia cidade/bairro inativo no servidor.
- Configuracoes Pix/financeiras validam formato/faixa e registram apenas chave/sensibilidade no `AuditLog`.
- Rotas novas de governanca foram incluidas no E2E de bloqueio de perfis indevidos.

## Fase 1.9

- `db:seed:minimal` foi criado para pre-piloto/producao e nao apaga dados operacionais.
- `db:seed` e `db:seed:demo` continuam restritos a desenvolvimento/demonstracao.
- Configuracoes administrativas aceitam apenas chaves conhecidas.
- `payment.platform_pix_key` e tratada como configuracao sensivel no `AuditLog`.
- Categoria global inativa nao derruba loja ativa; a categoria sai do filtro publico e a loja usa fallback "Outros".
- Hardening mobile foi aplicado em componentes base para reduzir overflow e melhorar alvos de toque.
- E2E valida fluxo cliente mobile, paineis mobile e manifest PWA.

## Pendencias De Seguranca

- Proteger futuras mutations server-side seguindo os helpers atuais.
- Definir politica de rotacao/renovacao de sessao.
- Registrar acoes destrutivas futuras em `AuditLog`.
- Evitar exposicao de dados pessoais em respostas de API.
- Implementar conciliacao bancaria quando Pix online ou gateway entrar no escopo.
- Definir politica de upload/armazenamento de imagens antes de aceitar arquivos enviados por usuarios.
- Substituir senha temporaria de onboarding por convite com token expiravel antes de producao aberta.
- Substituir senha temporaria de criacao/edicao de usuarios por convite/reset com token expiravel antes de producao aberta.

## Fase 2.1

- Seeds `dev`/`demo` falham fora de banco local, salvo confirmacao explicita `ALLOW_DEMO_SEED=I_UNDERSTAND_DEMO_DATA_WILL_BE_WRITTEN` para ambiente descartavel.
- `db:demo:deactivate` usa somente seis e-mails demo fixos e nao remove dados.
- A desativacao efetiva exige `--confirm=DEACTIVATE_DEMO_USERS`.
- O admin demo nao e desativado sem outro admin real ativo.
- Sessoes das contas demo desativadas sao invalidadas.
- `db:restore` exige `--confirm=RESTORE_VEM_DE_BUFALO`.
- Restore cria backup de seguranca antes de executar limpeza/restauracao.
- Dumps ficam em `backups/`, pasta ignorada pelo Git; dumps reais devem ficar em armazenamento privado.

## Fase 2.2

- `db:admin:bootstrap` cria somente o primeiro admin quando nao existe outro admin ativo.
- Nome, email, telefone e senha entram apenas por variaveis de ambiente.
- Senha minima de 12 caracteres, nunca impressa ou gravada em AuditLog.
- Criacao exige `--confirm=CREATE_FIRST_REAL_ADMIN`.
- E2E usa somente seed demo local e restaura o baseline ao final.
- Matriz visual grava evidencias apenas em `.codex-logs/`, ignorado pelo Git.
- Nenhum secret, URL privada ou dado real de loja foi versionado.

## Fase 2.0

- Variaveis de ambiente real possuem contrato testavel em `src/lib/env/production.ts`.
- Ambiente real exige `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `APP_URL` e `NEXT_PUBLIC_APP_URL`.
- Secret default/fraco e URLs sem HTTPS sao rejeitados pelo contrato.
- Banco de staging/producao nao pode apontar para localhost.
- `.env*` continua ignorado, exceto `.env.example`.
- Cookie continua HttpOnly, SameSite Lax, com expiracao e `secure` em producao.
- Dados reais devem ser cadastrados pelo painel, nunca em arquivos versionados.
