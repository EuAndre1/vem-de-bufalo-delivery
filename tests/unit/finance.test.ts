import test from "node:test";
import assert from "node:assert/strict";
import { DomainError } from "@/lib/domain-error";
import {
  assertCanConfirmPayment,
  buildPaymentSideEffects,
  calculateOrderFinancials,
  canConfirmPayment,
  createPayoutDraft,
  getInitialPaymentStatus,
} from "@/lib/finance/rules";

test("Pix manual inicia aguardando confirmacao", () => {
  assert.equal(getInitialPaymentStatus("PIX_MANUAL"), "WAITING_CONFIRMATION");
});

test("dinheiro e cartao na entrega iniciam pendentes", () => {
  assert.equal(getInitialPaymentStatus("CASH"), "PENDING");
  assert.equal(getInitialPaymentStatus("CARD_ON_DELIVERY"), "PENDING");
});

test("calcula comissao e liquido do lojista no servidor", () => {
  const result = calculateOrderFinancials({
    subtotalCents: 10000,
    deliveryFeeCents: 1000,
    serviceFeeCents: 0,
    discountCents: 1000,
    totalCents: 10000,
    commissionRate: 0.1,
  });

  assert.equal(result.platformCommissionAmountCents, 900);
  assert.equal(result.merchantNetAmountCents, 8100);
});

test("total financeiro nao pode ser negativo", () => {
  assert.throws(
    () =>
      calculateOrderFinancials({
        subtotalCents: 100,
        deliveryFeeCents: 0,
        serviceFeeCents: 0,
        discountCents: 0,
        totalCents: -1,
        commissionRate: 0.1,
      }),
    DomainError,
  );
});

test("cliente nao confirma pagamento final", () => {
  assert.equal(
    canConfirmPayment({
      actorRole: "CUSTOMER",
      orderStoreId: "store-1",
      orderStatus: "READY",
      paymentStatus: "WAITING_CONFIRMATION",
    }),
    false,
  );
});

test("lojista confirma apenas pagamento da propria loja", () => {
  assert.equal(
    canConfirmPayment({
      actorRole: "MERCHANT_OWNER",
      actorStoreIds: ["store-1"],
      orderStoreId: "store-1",
      orderStatus: "READY",
      paymentStatus: "WAITING_CONFIRMATION",
    }),
    true,
  );

  assert.throws(
    () =>
      assertCanConfirmPayment({
        actorRole: "MERCHANT_OWNER",
        actorStoreIds: ["store-1"],
        orderStoreId: "store-2",
        orderStatus: "READY",
        paymentStatus: "WAITING_CONFIRMATION",
      }),
    DomainError,
  );
});

test("pedido cancelado nao pode ser pago por lojista", () => {
  assert.equal(
    canConfirmPayment({
      actorRole: "MERCHANT_OWNER",
      actorStoreIds: ["store-1"],
      orderStoreId: "store-1",
      orderStatus: "CANCELED",
      paymentStatus: "PENDING",
    }),
    false,
  );
});

test("PaymentEvent e AuditLog sao preparados", () => {
  const effects = buildPaymentSideEffects({
    orderId: "order-1",
    actorId: "merchant-1",
    fromStatus: "WAITING_CONFIRMATION",
    toStatus: "PAID",
    paymentMethod: "PIX_MANUAL",
    amount: 5000,
    notes: "Conferido",
  });

  assert.equal(effects.paymentEvent.type, "PAYMENT_CONFIRMED");
  assert.equal(effects.auditLog.action, "PAYMENT_CONFIRMED");
});

test("repasse considera apenas pedidos pagos recebidos como entrada", () => {
  const draft = createPayoutDraft({
    paidOrders: [
      { total: 10000, deliveryFee: 1000, discount: 500, platformCommissionAmount: 950, merchantNetAmount: 8050 },
    ],
  });

  assert.equal(draft.grossAmount, 10000);
  assert.equal(draft.commissionAmount, 950);
  assert.equal(draft.netAmount, 8050);
});
