# QUALITY_GATE_2_2 - Staging externo e QA visual

Data: 2026-06-17.

## Veredito

NAO RECOMENDO PRE-PILOTO EM STAGING.

O gate local e visual passou, mas staging HTTPS externo, banco separado, admin real, lojas reais e QA Android fisico ainda nao foram executados. Localhost e emulacao de viewport nao substituem essas evidencias.

## Validado

- Node 24.15.0 e npm 11.12.1.
- PostgreSQL 16 local exclusivo do projeto healthy.
- `db:generate`, `db:migrate` e `db:seed:minimal`.
- Lint e build.
- 67 testes unitarios.
- 25 testes E2E na porta 3201.
- E2E agora restaura o baseline demo ao final.
- Matriz visual mobile de 10 rotas, todas HTTP 200 e sem overflow horizontal.
- Backup/restore local validado na fase 2.1.
- Bootstrap seguro do primeiro admin real criado.

## Evidencia Visual Local

- Base: `http://127.0.0.1:3200`.
- Viewport: 390 x 844, perfil Android/Pixel.
- Evidencias locais ignoradas pelo Git: `.codex-logs/visual-qa/`.
- Rotas: home, delivery, loja, pedido, lojista, configuracoes, entregador, admin, lojas e usuarios.
- Limitacao: nao e Android fisico e nao valida instalacao PWA real, rede movel ou HTTPS.

## Correcao Cirurgica

O E2E deixava cidades, lojas, produtos e pedidos de teste no banco local. O seed dev/demo passou a remover apenas dados associados a usuarios/lojas demo e o runner E2E executa limpeza final.

## Bloqueios

- Nenhum projeto Vercel vinculado.
- Vercel CLI indisponivel.
- Nenhuma equipe/projeto acessivel pelo conector Vercel.
- URL HTTPS, branch e banco de staging nao definidos.
- Admin real externo nao criado.
- Lojas reais cadastradas: 0.
- QA Android fisico nao executado.
