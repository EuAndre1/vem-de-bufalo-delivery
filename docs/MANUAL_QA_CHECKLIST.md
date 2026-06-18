# MANUAL_QA_CHECKLIST

Data: 2026-06-17.

## Cliente

- [ ] Login com cliente real.
- [ ] Abrir `/delivery`.
- [ ] Validar listagem de lojas.
- [ ] Abrir loja.
- [ ] Adicionar produto ao carrinho.
- [ ] Produto indisponivel bloqueia compra.
- [ ] Produto 18+ exige confirmacao.
- [ ] Cupom valido aplica desconto.
- [ ] Cupom invalido e rejeitado.
- [ ] Checkout com Pix manual.
- [ ] Checkout com dinheiro.
- [ ] Checkout com cartao na entrega.
- [ ] Pedido criado aparece em `/pedido/[publicCode]`.
- [ ] Status do pedido atualiza apos lojista operar.
- [ ] Pagamento confirmado aparece.

## Lojista

- [ ] Login com lojista real.
- [ ] Abrir/fechar loja.
- [ ] Editar produto.
- [ ] Marcar produto indisponivel.
- [ ] Aceitar pedido.
- [ ] Recusar pedido com motivo.
- [ ] Avancar status.
- [ ] Ver financeiro.
- [ ] Confirmar pagamento permitido.
- [ ] Tentar acessar loja/pedido de outro lojista e confirmar bloqueio.

## Entregador

- [ ] Login com entregador real.
- [ ] Ver entrega atribuida.
- [ ] Aceitar entrega.
- [ ] Marcar coletado.
- [ ] Marcar em rota.
- [ ] Marcar entregue.
- [ ] Tentar acessar entrega alheia e confirmar bloqueio.

## Admin

- [ ] Login admin.
- [ ] Criar loja.
- [ ] Vincular dono.
- [ ] Criar usuario.
- [ ] Criar/editar cidade.
- [ ] Criar/editar bairro e taxa.
- [ ] Criar/editar categoria global.
- [ ] Editar configuracoes permitidas.
- [ ] Atribuir entregador.
- [ ] Intervir em pedido com motivo.
- [ ] Confirmar pagamento.
- [ ] Ver auditoria no detalhe do pedido.

## Mobile/PWA

- [ ] Abrir no Android real.
- [ ] Instalar PWA.
- [ ] Testar `/delivery`.
- [ ] Testar `/lojas/[slug]`.
- [ ] Testar `/checkout`.
- [ ] Testar `/pedido/[publicCode]`.
- [ ] Testar `/lojista`.
- [ ] Testar `/entregador`.
- [ ] Verificar sem overflow horizontal grave.
- [ ] Verificar botoes tocaveis.

## Execucao Real Em Android

### Cliente

- [ ] Abrir site e instalar PWA.
- [ ] Login, delivery e loja.
- [ ] Adicionar produto, adicional e alterar quantidade.
- [ ] Aplicar cupom.
- [ ] Criar Pix manual e registrar referencia.
- [ ] Acompanhar status, pagamento e entrega.

### Lojista

- [ ] Login no celular.
- [ ] Ver e aceitar pedido.
- [ ] Alterar status e confirmar pagamento.
- [ ] Ver financeiro.
- [ ] Marcar produto indisponivel.
- [ ] Fechar e abrir loja.

### Entregador

- [ ] Login no celular.
- [ ] Aceitar, coletar, marcar em rota e entregar.

### Admin

- [ ] Ver pedidos.
- [ ] Criar/editar loja e vincular usuario.
- [ ] Editar bairro/taxa.
- [ ] Atribuir entregador e intervir com motivo.
- [ ] Ver AuditLog.

### Evidencia

- Aparelho:
- Fabricante/modelo:
- Android:
- Navegador/PWA:
- Resolucao/orientacao:
- Rede usada:
- Data:
- Responsavel:
- Resultado:
- Incidentes:
- Links/caminhos de screenshots:

## Criterio De Bloqueio

Marcar NO-GO se houver perda de sessao recorrente, overflow que impeça acao, botao critico inacessivel, falha no checkout, acesso cruzado entre papeis ou divergencia de status/pagamento/entrega.

## Execucao Automatizada Fase 2.2

- Status: APROVADA COM LIMITACAO.
- Data: 2026-06-17.
- Responsavel: Codex.
- Dispositivo: Chromium com perfil Android/Pixel.
- Viewport: 390 x 844.
- Base: localhost porta 3200.
- Evidencia: `.codex-logs/visual-qa/`.
- Rotas verificadas: 10.
- Overflow horizontal: nenhum.
- Bloqueante visual: nao encontrado.
- Limitacao bloqueante: nao foi Android fisico nem HTTPS externo.

| Papel/acao | Status | Responsavel | Data/hora | Dispositivo | Navegador | Evidencia/observacao | Bloqueante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cliente ponta a ponta | Pendente |  |  |  |  |  | Sim |
| Lojista operacional | Pendente |  |  |  |  |  | Sim |
| Entregador operacional | Pendente |  |  |  |  |  | Sim |
| Admin operacional | Pendente |  |  |  |  |  | Sim |
