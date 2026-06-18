import test from "node:test";
import assert from "node:assert/strict";
import { DomainError } from "@/lib/domain-error";
import { canReadOrder, requireCourierAccess, requireMerchantStoreAccess } from "@/lib/permissions/roles";

test("lojista acessa apenas loja vinculada", () => {
  const user = { id: "u1", role: "MERCHANT_OWNER" as const, storeIds: ["store-1"] };

  assert.equal(requireMerchantStoreAccess({ user }, "store-1"), user);
  assert.throws(() => requireMerchantStoreAccess({ user }, "store-2"), DomainError);
});

test("cliente le apenas proprio pedido", () => {
  assert.equal(
    canReadOrder({
      userId: "customer-1",
      storeId: "store-1",
      actor: { id: "customer-1", role: "CUSTOMER" },
    }),
    true,
  );
  assert.equal(
    canReadOrder({
      userId: "customer-2",
      storeId: "store-1",
      actor: { id: "customer-1", role: "CUSTOMER" },
    }),
    false,
  );
});

test("lojista le pedido da propria loja e admin le global", () => {
  assert.equal(
    canReadOrder({
      userId: "customer-1",
      storeId: "store-1",
      actor: { id: "merchant-1", role: "MERCHANT_OWNER", storeIds: ["store-1"] },
    }),
    true,
  );
  assert.equal(
    canReadOrder({
      userId: "customer-1",
      storeId: "store-2",
      actor: { id: "merchant-1", role: "MERCHANT_OWNER", storeIds: ["store-1"] },
    }),
    false,
  );
  assert.equal(
    canReadOrder({
      userId: "customer-1",
      storeId: "store-2",
      actor: { id: "admin-1", role: "ADMIN" },
    }),
    true,
  );
});

test("entregador acessa apenas entrega atribuida", () => {
  const user = { id: "courier-user", role: "COURIER" as const, courierId: "courier-1" };

  assert.equal(requireCourierAccess({ user }, "courier-1"), user);
  assert.throws(() => requireCourierAccess({ user }, "courier-2"), DomainError);
});
