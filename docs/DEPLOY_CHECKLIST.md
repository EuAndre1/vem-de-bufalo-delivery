# DEPLOY_CHECKLIST

Data: 2026-06-17.

## Ambiente

- Usar Node.js 24 LTS.
- Usar npm >= 10.8.
- Configurar banco PostgreSQL de producao separado do banco local.
- Configurar `DATABASE_URL` apontando para producao.
- Configurar `NEXTAUTH_SECRET` com valor forte e exclusivo.
- Configurar `NEXTAUTH_URL`, `APP_URL` e `NEXT_PUBLIC_APP_URL` com o dominio real.
- Configurar dominio e HTTPS antes de aceitar pedidos reais.
- Docker/Postgres local e apenas para desenvolvimento.
- Nunca commitar `.env` real.
- Branch de staging definida e protegida.
- Deployment Protection/allowlist ativa enquanto nao houver GO publico.
- Logs do deployment acessiveis ao responsavel tecnico.

## Banco

- Fazer backup antes de migration em ambiente com dados reais.
- No compose local, usar `npm run db:backup`; em staging gerenciado, usar snapshot/backup do provedor.
- Executar `npm run db:generate`.
- Executar `npm run db:migrate`.
- Em staging/producao executar `npx prisma migrate deploy`, nao `prisma migrate dev`.
- Executar `npm run db:seed:minimal` somente para dados mestres basicos.
- Nao executar `npm run db:seed` nem `npm run db:seed:demo` em producao.
- Validar cidades, bairros, categorias globais e configuracoes apos seed minimal.

## Seed

- `npm run db:seed`: modo dev, recria dados demo controlados para testes locais.
- `npm run db:seed:demo`: modo demo, mesmo escopo operacional controlado para demonstracao.
- `npm run db:seed:minimal`: modo seguro para pre-piloto/producao; cria/atualiza cidades, bairros, categorias globais e settings padrao sem apagar pedidos, carrinhos, lojas ou usuarios reais.

## Seguranca

- Trocar senhas temporarias antes do pre-piloto.
- Remover ou desativar usuarios demo em ambiente real.
- Revisar com `npm run db:demo:deactivate` e confirmar com `--confirm=DEACTIVATE_DEMO_USERS`.
- Confirmar que existe outro admin real ativo antes de desativar o admin demo.
- Revisar admin principal ativo.
- Validar cookies HttpOnly e `secure` em producao.
- Validar rotas `/admin`, `/lojista` e `/entregador` sem sessao.
- Confirmar que `AuditLog` esta registrando acoes sensiveis.
- Revisar chave Pix manual e dados de suporte.
- Conferir que URLs de midia rejeitam `javascript:`, `data:` e protocolos inseguros.
- Em banco vazio, criar o primeiro admin com `db:admin:bootstrap`; nunca salvar a senha em docs.
- Validar login do admin real antes de desativar qualquer admin demo.

## Operacao

- Cadastrar lojas reais.
- Cadastrar donos reais.
- Cadastrar entregadores reais.
- Cadastrar bairros/taxas.
- Configurar Pix manual.
- Testar pedido real de ponta a ponta.
- Testar loja fechada.
- Testar produto indisponivel.
- Testar recusa/cancelamento.
- Testar entrega.
- Testar confirmacao de pagamento.

## Mobile

- Testar em Android real.
- Testar instalacao PWA.
- Testar listagem, loja, carrinho e checkout.
- Testar painel lojista no celular.
- Testar painel entregador no celular.
- Testar painel admin em celular para operacoes emergenciais.
- Verificar ausencia de overflow horizontal grave.
- Registrar dispositivo, Android, navegador, data/hora, responsavel, evidencia e bloqueante por item.

## Comandos De Aceite

```bash
npm run db:generate
npm run db:migrate
npm run db:seed:minimal
npm run lint
npm run build
npm run test
npm run test:e2e
npm audit --audit-level=moderate
```

`npm audit` pode continuar apontando a vulnerabilidade moderada conhecida em `postcss` via `next@16.2.9`; nao aplicar downgrade para Next 9.

## Rollback

- Manter deployment anterior disponivel.
- Suspender novos pedidos antes de restaurar banco.
- Restaurar backup apenas quando a migration alterou dados de forma incompativel.
- Validar rotas publicas, login, checkout e paineis depois da reversao.
- Restore local exige `--confirm=RESTORE_VEM_DE_BUFALO` e cria backup pre-restore automaticamente.
