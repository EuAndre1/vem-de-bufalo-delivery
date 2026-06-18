import test from "node:test";
import assert from "node:assert/strict";
import {
  buildOperationalReason,
  buildOrderStatusSideEffects,
  getAllowedOrderActions,
  requiresStatusReason,
} from "@/lib/orders/actions";

test("retorna acoes operacionais permitidas por status para lojista", () => {
  const actions = getAllowedOrderActions({
    currentStatus: "SENT_TO_STORE",
    actorRole: "MERCHANT_OWNER",
  });

  assert.deepEqual(
    actions.map((action) => action.nextStatus),
    ["ACCEPTED", "REJECTED"],
  );
});

test("motivo e obrigatorio para recusa e intervencao admin", () => {
  assert.equal(requiresStatusReason("REJECTED", "MERCHANT_STAFF"), true);
  assert.equal(requiresStatusReason("READY", "ADMIN"), true);
  assert.equal(requiresStatusReason("PREPARING", "MERCHANT_OWNER"), false);
});

test("monta motivo operacional com categoria e complemento", () => {
  assert.equal(
    buildOperationalReason({ category: "Item indisponivel", note: "acabou queijo" }),
    "Item indisponivel: acabou queijo",
  );
});

test("prepara evento de status e audit log para persistencia", () => {
  const sideEffects = buildOrderStatusSideEffects({
    orderId: "order-1",
    actorId: "user-1",
    from: "READY",
    to: "CANCELED",
    reason: "Cliente solicitou",
  });

  assert.equal(sideEffects.statusEvent.orderId, "order-1");
  assert.equal(sideEffects.statusEvent.status, "CANCELED");
  assert.equal(sideEffects.auditLog.action, "ORDER_STATUS_TRANSITION");
  assert.deepEqual(sideEffects.auditLog.metadata, {
    from: "READY",
    to: "CANCELED",
    reason: "Cliente solicitou",
  });
});
