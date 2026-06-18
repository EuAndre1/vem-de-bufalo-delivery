# QUALITY_GATE_1_6 - Gestao De Loja E Cardapio

Data: 2026-06-17.

## Escopo

Dar autonomia operacional ao lojista para gerenciar loja, horarios, categorias, produtos, adicionais, disponibilidade, formas de pagamento offline e pedido minimo, com persistencia real, autorizacao server-side, auditoria e reflexo no cliente/checkout.

## Rotas Implementadas

- `/lojista/configuracoes`
- `/lojista/horarios`
- `/lojista/categorias`
- `/lojista/produtos`
- `/lojista/produtos/novo`
- `/lojista/produtos/[id]`
- `/admin/lojas`

## Implementado Para Lojista

- Edita dados basicos da propria loja.
- Abre/fecha loja manualmente.
- Edita pedido minimo.
- Edita tempo medio de preparo.
- Edita chave Pix manual.
- Liga/desliga Pix manual, dinheiro e cartao na entrega.
- Liga/desliga delivery e retirada.
- Visualiza comissao como somente leitura.
- Gerencia horarios por dia da semana.
- Cria/edita/ativa/desativa categorias.
- Cria/edita produtos.
- Liga/desliga disponibilidade de produto.
- Define preco, preco promocional, descricao, categoria e imagem por URL.
- Marca produto como 18+.
- Cria/edita/ativa/desativa grupos de adicionais.
- Cria/edita/ativa/desativa opcoes de adicionais.

## Implementado Para Admin

- Lista lojas.
- Altera status `PENDING`, `ACTIVE`, `SUSPENDED`.
- Altera `commissionRate`.
- Visualiza cidade, categoria, dono e produtos resumidos.
- Mudancas geram `AuditLog`.

## Regras De Disponibilidade

- Loja precisa estar `ACTIVE`.
- Loja precisa estar aberta manualmente.
- Loja precisa estar dentro do horario do dia.
- Loja suspensa aparece, mas nao recebe pedido.
- Produto indisponivel aparece com badge e botao desabilitado.
- Categoria inativa nao aparece no cardapio publico.
- Grupo de adicional inativo nao aparece nem entra no checkout.
- Opcao de adicional inativa nao aparece nem entra no checkout.
- Checkout recalcula e valida tudo server-side.

## Migration

Criada migration:

```txt
prisma/migrations/20260617000100_addon_group_active/migration.sql
```

Impacto:

- adiciona `AddonGroup.isActive Boolean @default(true)`
- permite desativar grupo de adicionais sem apagar historico

## Testes

- Unitarios ampliados para 52 testes.
- E2E ampliado para 19 testes.
- Coberturas novas: permissoes de gestao, configuracao da loja, horarios, categorias, produtos, adicionais, produto indisponivel no cliente e admin suspendendo/reativando loja.

## Limitacoes Reais

- Horarios suportam um intervalo por dia nesta fase.
- Imagem de produto usa URL; nao ha upload cloud.
- Vinculo de dono/usuario por admin nao foi implementado nesta fase.
- Nao ha Pix online, cartao online, gateway, conciliacao bancaria ou app nativo.

## Resultado

FASE 1.6 APROVADA em 2026-06-17.

Comandos executados e aprovados:

- `npm run db:generate`
- `npm run db:migrate`
- `npm run db:seed`
- `npm run lint`
- `npm run build`
- `npm run test`
- `npm run test:e2e`

Observacao: `npm audit --audit-level=moderate` ainda reporta 2 vulnerabilidades moderadas em `postcss` via `next@16.2.9`. O fix automatico exige downgrade para `next@9.3.3`, incompativel com o projeto, e esta documentado em `docs/SECURITY_NOTES.md`.
