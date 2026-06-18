# PRE_PILOT_ACCEPTANCE_CRITERIA

Preencher com evidencia real antes do inicio da operacao.

## Cadastros

- [ ] 3 lojas reais cadastradas.
- [ ] Ate 5 lojas no primeiro ciclo.
- [ ] 1 admin real ativo.
- [ ] 1 lojista real por loja.
- [ ] 1 entregador real ou simulado operacionalmente.
- [ ] Bairros/taxas revisados.
- [ ] Pix manual configurado.
- [ ] Usuarios demo removidos ou inativos.
- [ ] Simulacao do script demo revisada.
- [ ] Admin real validado antes da desativacao do admin demo.

## Pedidos

- [ ] 3 pedidos reais de teste concluidos.
- [ ] 1 pedido recusado/cancelado com motivo.
- [ ] 1 entrega concluida.
- [ ] 1 Pix manual confirmado.
- [ ] 1 pedido em dinheiro validado.
- [ ] 1 pedido em cartao na entrega validado.

## Operacao

- [ ] Lojista opera pelo Android.
- [ ] Entregador opera pelo Android.
- [ ] Admin acompanha por celular/desktop.
- [ ] Loja fecha/abre corretamente.
- [ ] Produto indisponivel bloqueia compra.
- [ ] AuditLog registra acoes criticas.

## Infraestrutura

- [ ] Staging usa HTTPS.
- [ ] Banco separado.
- [ ] Backup executado.
- [ ] Rollback testado.
- [ ] Caminho/identificador do backup registrado.
- [ ] Restore ensaiado em banco descartavel, sem dados reais.
- [ ] Node 24 LTS.
- [ ] Build/testes passam no ambiente.

## Evidencias Obrigatorias

- Ambiente/URL:
- Banco separado:
- Backup (data e identificador):
- Restore ensaiado por:
- Admin real validado por:
- QA Android (aparelho, versao, navegador/PWA):
- Incidentes e decisao:

## Estado Fase 2.2

- Staging HTTPS: PENDENTE - nenhum projeto externo vinculado.
- Banco separado: PENDENTE.
- Seed minimal local: APROVADO.
- Admin real externo: PENDENTE; procedimento seguro implementado.
- Usuarios demo no staging: NAO APLICAVEL ATE PROVISIONAMENTO.
- Lojas reais: 0/3.
- QA Android fisico: PENDENTE.
- Backup local: APROVADO; backup externo PENDENTE.
- Matriz visual mobile automatizada: APROVADA em 390 x 844, nao substitui Android fisico.
- Pedido ponta a ponta e AuditLog: APROVADOS localmente.

## Decisao

- [ ] GO.
- [x] NO-GO: staging externo, banco separado, lojas reais e QA Android fisico pendentes.
