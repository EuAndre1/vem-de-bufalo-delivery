import test from "node:test";
import assert from "node:assert/strict";
import { DomainError } from "@/lib/domain-error";
import { buildDeliverySideEffects } from "@/lib/delivery/actions";
import {
  canAssignDelivery,
  canTransitionDeliveryStatus,
  getOrderStatusForDeliveryTransition,
  validateDeliveryAssignment,
  validateDeliveryStatusTransition,
} from "@/lib/delivery/status-machine";

test("admin atribui entregador ativo para pedido compativel", () => {
  assert.equal(
    canAssignDelivery({
      orderStatus: "READY",
      orderType: "DELIVERY",
      courierStatus: "ACTIVE",
      hasActiveDelivery: false,
    }),
    true,
  );
});

test("admin nao atribui entregador inativo", () => {
  assert.throws(
    () =>
      validateDeliveryAssignment({
        orderStatus: "READY",
        orderType: "DELIVERY",
        courierStatus: "OFFLINE",
        hasActiveDelivery: false,
      }),
    DomainError,
  );
});

test("nao cria duas entregas ativas para mesmo pedido", () => {
  assert.equal(
    canAssignDelivery({
      orderStatus: "READY",
      orderType: "DELIVERY",
      courierStatus: "ACTIVE",
      hasActiveDelivery: true,
    }),
    false,
  );
});

test("entregador aceita apenas transicao atribuida", () => {
  assert.equal(
    canTransitionDeliveryStatus({
      currentStatus: "ASSIGNED",
      nextStatus: "ACCEPTED",
      actorRole: "COURIER",
    }),
    true,
  );
});

test("entregador nao coleta entrega nao aceita", () => {
  assert.throws(
    () =>
      validateDeliveryStatusTransition({
        currentStatus: "ASSIGNED",
        nextStatus: "PICKED_UP",
        actorRole: "COURIER",
        orderStatus: "READY",
      }),
    DomainError,
  );
});

test("entregador nao marca entregue sem estar em rota", () => {
  assert.throws(
    () =>
      validateDeliveryStatusTransition({
        currentStatus: "PICKED_UP",
        nextStatus: "DELIVERED",
        actorRole: "COURIER",
        orderStatus: "DISPATCHED",
      }),
    DomainError,
  );
});

test("entrega entregue atualiza pedido para DELIVERED quando aplicavel", () => {
  assert.equal(getOrderStatusForDeliveryTransition("ON_ROUTE"), "DISPATCHED");
  assert.equal(getOrderStatusForDeliveryTransition("DELIVERED"), "DELIVERED");
});

test("acao de entrega prepara auditoria e evento", () => {
  const sideEffects = buildDeliverySideEffects({
    deliveryId: "delivery-1",
    actorId: "courier-1",
    from: "ON_ROUTE",
    to: "DELIVERED",
  });

  assert.equal(sideEffects.statusEvent.deliveryId, "delivery-1");
  assert.equal(sideEffects.statusEvent.status, "DELIVERED");
  assert.equal(sideEffects.auditLog.entity, "Delivery");
  assert.equal(sideEffects.auditLog.action, "DELIVERY_STATUS_TRANSITION");
});

test("pedido terminal nao recebe entrega nova", () => {
  assert.equal(
    canAssignDelivery({
      orderStatus: "DELIVERED",
      orderType: "DELIVERY",
      courierStatus: "ACTIVE",
      hasActiveDelivery: false,
    }),
    false,
  );
});
