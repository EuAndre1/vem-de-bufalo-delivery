# BACKUP_ROLLBACK

Data: 2026-06-17.

## Escopo

Os utilitarios versionados atendem o PostgreSQL do Docker Compose deste projeto. Eles nao procuram, param ou alteram containers de outros projetos.

## Backup

```bash
npm run db:backup
npm run db:backup -- --output=backups/antes-da-migration.dump
```

O arquivo usa formato custom do `pg_dump`, sem owner nem privileges. A pasta `backups/` e ignorada pelo Git. Copie backups de staging para armazenamento privado e registre data, responsavel, ambiente e motivo.

## Restore

Restore e destrutivo para o banco selecionado e exige confirmacao literal:

```bash
npm run db:restore -- --file=backups/arquivo.dump --confirm=RESTORE_VEM_DE_BUFALO
```

Antes de restaurar, o script cria automaticamente `backups/pre-restore-*.dump`. Depois executa `pg_restore --clean --if-exists --exit-on-error` somente no servico `postgres` deste compose.

## Procedimento De Rollback

1. Suspender entrada de novos pedidos.
2. Registrar incidente e ultimo pedido conhecido.
3. Criar backup do estado atual.
4. Reverter o deployment para a versao anterior.
5. Restaurar banco apenas se a migration ou escrita incompatível exigir.
6. Executar `npm run db:generate`.
7. Validar login, `/delivery`, checkout, pedido, lojista, entregador e admin.
8. Reabrir operacao somente apos reconciliar pedidos e pagamentos manuais.

## Staging Externo

Se staging nao usar o compose local, use o mecanismo gerenciado do provedor ou `pg_dump`/`pg_restore` com credenciais fornecidas por segredo. Nunca grave credenciais ou dumps reais no repositorio.

Antes do primeiro cadastro real, registrar provedor/identificador do banco, retencao de snapshots, responsavel, ultimo backup testado, deployment anterior e ensaio de restore em clone descartavel.

Na fase 2.2 nenhum banco externo foi fornecido. A validacao local da fase 2.1 nao e evidencia de backup do provedor.
