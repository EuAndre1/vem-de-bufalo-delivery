import test from "node:test";
import assert from "node:assert/strict";
import { DomainError } from "@/lib/domain-error";
import {
  canTransitionOrderStatus,
  validateOrderStatusTransition,
} from "@/lib/orders/status-machine";

test("permite transição operacional válida para lojista", () => {
  assert.equal(
    canTransitionOrderStatus({
      currentStatus: "SENT_TO_STORE",
      nextStatus: "ACCEPTED",
      actorRole: "MERCHANT_OWNER",
    }),
    true,
  );
});

test("bloqueia lojista marcando entregue sem fluxo anterior", () => {
  assert.equal(
    canTransitionOrderStatus({
      currentStatus: "SENT_TO_STORE",
      nextStatus: "DELIVERED",
      actorRole: "MERCHANT_OWNER",
    }),
    false,
  );
});

test("bloqueia transição saindo de status terminal", () => {
  assert.equal(
    canTransitionOrderStatus({
      currentStatus: "DELIVERED",
      nextStatus: "CANCELED",
      actorRole: "ADMIN",
    }),
    false,
  );
});

test("admin precisa informar motivo para intervenção", () => {
  assert.throws(
    () =>
      validateOrderStatusTransition({
        currentStatus: "READY",
        nextStatus: "DISPATCHED",
        actorRole: "ADMIN",
      }),
    DomainError,
  );
});
