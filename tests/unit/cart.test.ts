import test from "node:test";
import assert from "node:assert/strict";
import { DomainError } from "@/lib/domain-error";
import { assertSingleStoreCart, normalizeCartQuantity } from "@/lib/cart/rules";

test("carrinho aceita apenas uma loja por vez", () => {
  assert.doesNotThrow(() => assertSingleStoreCart({ currentStoreId: "store-1", nextStoreId: "store-1" }));
  assert.throws(
    () => assertSingleStoreCart({ currentStoreId: "store-1", nextStoreId: "store-2" }),
    DomainError,
  );
});

test("normaliza quantidade de carrinho", () => {
  assert.equal(normalizeCartQuantity("2"), 2);
  assert.throws(() => normalizeCartQuantity("0"), DomainError);
  assert.throws(() => normalizeCartQuantity("21"), DomainError);
});
