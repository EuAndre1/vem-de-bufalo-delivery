# STAGING_SETUP

Data: 2026-06-17.

## Objetivo

Criar um ambiente isolado para validar o pre-piloto antes de qualquer uso publico.

## Requisitos

- Node.js 24 LTS.
- PostgreSQL exclusivo de staging.
- Dominio HTTPS.
- Projeto Vercel ou ambiente equivalente separado de producao.
- Nenhuma credencial real versionada.

## Estado Fase 2.2

- URL HTTPS: pendente.
- Branch recomendada: `staging`, ainda nao criada/publicada.
- Projeto Vercel: nao vinculado.
- Banco externo: pendente.
- Protecao de acesso: pendente.
- Veredito: NO-GO ate provisionamento real.

## Variaveis Obrigatorias

```env
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=https://staging.exemplo.com
APP_URL=https://staging.exemplo.com
NEXT_PUBLIC_APP_URL=https://staging.exemplo.com
STORAGE_PROVIDER=pending
STORAGE_TOKEN=
PIX_PLATFORM_KEY=
WHATSAPP_SUPPORT_NUMBER=
```

O secret deve ser exclusivo e ter pelo menos 32 caracteres. URLs devem usar HTTPS e o banco nao pode apontar para localhost.

`NEXTAUTH_SECRET` cumpre o papel de session secret e `NEXT_PUBLIC_APP_URL` cumpre o papel de URL publica do site neste projeto.

## Fluxo Recomendado Na Vercel

1. Criar projeto separado para staging e vincular a branch `staging`.
2. Usar `npm ci` e `npm run build`.
3. Configurar variaveis como secrets de Preview/Staging.
4. Provisionar PostgreSQL exclusivo.
5. Fazer snapshot antes de migration.
6. Executar `npx prisma migrate deploy`.
7. Executar `npm run db:seed:minimal`.
8. Publicar preview HTTPS e validar Runtime Logs.
9. Ativar Deployment Protection ou allowlist.
10. Em rollback, promover o deployment anterior e restaurar banco somente se necessario.

## Primeira Implantacao

1. Criar banco PostgreSQL vazio.
2. Configurar variaveis no provedor.
3. Fazer backup/snapshot inicial.
4. Executar `npm ci`.
5. Executar `npm run db:generate`.
6. Executar `npx prisma migrate deploy`.
7. Executar `npm run db:seed:minimal`.
8. Executar `npm run build`.
9. Publicar.
10. Criar admin real por procedimento controlado.
11. Executar `npm run db:demo:deactivate` para revisar o alvo.
12. Executar `npm run db:demo:deactivate -- --confirm=DEACTIVATE_DEMO_USERS`.
13. Executar QA manual.

## Primeiro Admin Real

Em banco vazio, configurar os valores apenas no terminal/secret store:

```powershell
$env:BOOTSTRAP_ADMIN_NAME="..."
$env:BOOTSTRAP_ADMIN_EMAIL="..."
$env:BOOTSTRAP_ADMIN_PHONE="..."
$env:BOOTSTRAP_ADMIN_PASSWORD="..."
npm run db:admin:bootstrap -- --confirm=CREATE_FIRST_REAL_ADMIN
```

O comando aborta se ja existir admin ativo, nao imprime a senha e cria `AuditLog`.

## Politica De Seed

- Permitido: `npm run db:seed:minimal`.
- Proibido com dados reais: `npm run db:seed` e `npm run db:seed:demo`.
- Lojas reais devem ser inseridas pelo painel admin.

## Backup E Rollback

- Fazer backup antes de migration.
- Registrar data, responsavel e identificador.
- Manter deployment anterior disponivel.
- Em incidente, suspender pedidos, reverter deployment e restaurar backup somente quando necessario.
- Depois do rollback, validar login, delivery, checkout e paineis.
- Procedimento detalhado: `docs/BACKUP_ROLLBACK.md`.

## Usuarios Demo

- O script usa uma lista fixa de e-mails `@vemdebufalo.local`.
- Nenhum usuario ou dado operacional e apagado.
- Sessoes das contas desativadas sao invalidadas.
- O admin demo so e desativado quando existe outro admin real ativo.
- Sempre executar primeiro sem `--confirm` para revisar a simulacao.

## Smoke Pos-deploy

- `/`
- `/delivery`
- `/manifest.webmanifest`
- login cliente/lojista/entregador/admin
- pedido teste
- confirmacao Pix manual
- operacao de entrega
