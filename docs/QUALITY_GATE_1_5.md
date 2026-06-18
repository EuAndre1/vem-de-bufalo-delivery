# QUALITY_GATE_1_5 - Pix Manual E Fechamento Financeiro

Data: 2026-06-16.

## Escopo

Implementar pagamento manual operacional sem gateway online:

- Pix manual com registro de comprovante pelo cliente.
- Confirmacao manual de pagamento por lojista da propria loja ou admin.
- Dinheiro na entrega com troco informado no checkout.
- Cartao na entrega sem coleta de dados sensiveis.
- Eventos financeiros persistidos.
- Auditoria para confirmacao de pagamento.
- Painel financeiro por loja e painel financeiro global.

## Implementado

- `PaymentStatus.WAITING_CONFIRMATION` e `PaymentStatus.CANCELED`.
- `PaymentEventType` e `PaymentReceiptStatus`.
- Modelos `PaymentEvent` e `PaymentReceipt`.
- Campos financeiros em `Order`: `paidAt`, `paymentConfirmedById`, `platformCommissionAmount`, `merchantNetAmount`.
- Regra central em `src/lib/finance/rules.ts`.
- Checkout server-side usando status inicial por metodo de pagamento.
- Confirmacao manual em `src/server/actions/payment-actions.ts`.
- Painel `/lojista/financeiro`.
- Painel `/admin/financeiro`.
- Componentes de status, metodo, instrucoes, confirmacao e timeline financeira.
- Seed com pedido Pix aguardando confirmacao e evento financeiro inicial.
- Testes unitarios de calculo financeiro, permissao de confirmacao, side effects e payout draft.
- Testes e2e para Pix manual, dinheiro, cartao na entrega e paineis financeiros.

## Regras Financeiras Fixadas

- `PIX_MANUAL` cria pedido em `WAITING_CONFIRMATION`.
- `CASH` e `CARD_ON_DELIVERY` criam pedido em `PENDING`.
- Comissao da plataforma = `(subtotal - discount) * commissionRate`.
- Taxa de entrega nao entra na base de comissao.
- Liquido do lojista = `total - deliveryFee - platformCommission`.
- Cliente nao confirma pagamento.
- Lojista nao confirma pagamento de outra loja.
- Admin pode confirmar pagamento globalmente, mas deve informar observacao.
- Confirmacao de pagamento gera `PaymentEvent` e `AuditLog`.

## Fora Do Escopo

- Pix online.
- Cartao online.
- Webhook de pagamento.
- Split automatico.
- Conciliacao bancaria.
- Liquidacao bancaria de repasse.
- Antifraude automatizado.

## Riscos Conhecidos

- Pix manual depende de conferencia humana.
- Painel financeiro e operacional, nao substitui conciliacao bancaria.
- Repasses sao calculados como draft em memoria a partir de pedidos pagos; ainda nao persistem fechamento mensal definitivo.

## Resultado

Sequencia executada com sucesso:

```txt
npm run db:generate
npm run db:migrate
npm run db:seed
npm run lint
npm run build
npm run test
npm run test:e2e
```

Resultado: FASE 1.5 APROVADA.
