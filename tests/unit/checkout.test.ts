import test from "node:test";
import assert from "node:assert/strict";
import { DomainError } from "@/lib/domain-error";
import { validateCheckout } from "@/lib/checkout/validate-checkout";
import type { CheckoutProduct, CheckoutStore } from "@/types/domain";

const store: CheckoutStore = {
  id: "store-1",
  cityId: "city-1",
  status: "ACTIVE",
  isOpen: true,
  serviceMode: "DELIVERY_AND_PICKUP",
  deliveryMode: "OWN_DELIVERY",
  minOrderValueCents: 1000,
  deliveryFeeCents: 500,
  acceptsCash: true,
  acceptsPixManual: true,
  acceptsCardOnDelivery: true,
  acceptsOnlinePayment: false,
};

const products = new Map<string, CheckoutProduct>([
  [
    "prod-1",
    {
      id: "prod-1",
      storeId: "store-1",
      name: "Lanche",
      priceCents: 1500,
      isAvailable: true,
      ageRestricted: false,
    },
  ],
  [
    "beer-1",
    {
      id: "beer-1",
      storeId: "store-1",
      name: "Bebida",
      priceCents: 1200,
      isAvailable: true,
      ageRestricted: true,
    },
  ],
]);

test("valida checkout e zera entrega para retirada", () => {
  const result = validateCheckout({
    cityId: "city-1",
    store,
    orderType: "PICKUP",
    paymentMethod: "PIX_MANUAL",
    cartItems: [{ productId: "prod-1", quantity: 1 }],
    productsById: products,
    addonsById: new Map(),
    ageConfirmed: false,
  });

  assert.equal(result.totals.deliveryFeeCents, 0);
  assert.equal(result.totals.totalCents, 1500);
  assert.equal(result.ageCheckRequired, false);
});

test("exige endereço para delivery", () => {
  assert.throws(
    () =>
      validateCheckout({
        cityId: "city-1",
        store,
        orderType: "DELIVERY",
        paymentMethod: "PIX_MANUAL",
        cartItems: [{ productId: "prod-1", quantity: 1 }],
        productsById: products,
        addonsById: new Map(),
        ageConfirmed: false,
      }),
    DomainError,
  );
});

test("produto restrito exige confirmação 18+", () => {
  assert.throws(
    () =>
      validateCheckout({
        cityId: "city-1",
        store,
        orderType: "PICKUP",
        paymentMethod: "PIX_MANUAL",
        cartItems: [{ productId: "beer-1", quantity: 1 }],
        productsById: products,
        addonsById: new Map(),
        ageConfirmed: false,
      }),
    DomainError,
  );
});

test("produto restrito marca ageCheckRequired quando confirmado", () => {
  const result = validateCheckout({
    cityId: "city-1",
    store,
    orderType: "PICKUP",
    paymentMethod: "PIX_MANUAL",
    cartItems: [{ productId: "beer-1", quantity: 1 }],
    productsById: products,
    addonsById: new Map(),
    ageConfirmed: true,
  });

  assert.equal(result.ageCheckRequired, true);
});

test("cupom valido altera total", () => {
  const result = validateCheckout({
    cityId: "city-1",
    store,
    orderType: "PICKUP",
    paymentMethod: "PIX_MANUAL",
    cartItems: [{ productId: "prod-1", quantity: 2 }],
    productsById: products,
    addonsById: new Map(),
    ageConfirmed: false,
    coupon: {
      code: "MARAJO10",
      type: "PERCENT",
      value: 10,
      minOrderValueCents: 1000,
      usedCount: 0,
      isActive: true,
    },
  });

  assert.equal(result.totals.discountCents, 300);
  assert.equal(result.totals.totalCents, 2700);
});

test("cupom invalido e rejeitado", () => {
  assert.throws(
    () =>
      validateCheckout({
        cityId: "city-1",
        store,
        orderType: "PICKUP",
        paymentMethod: "PIX_MANUAL",
        cartItems: [{ productId: "prod-1", quantity: 1 }],
        productsById: products,
        addonsById: new Map(),
        ageConfirmed: false,
        coupon: {
          code: "CARO",
          type: "FIXED",
          value: 100,
          minOrderValueCents: 999999,
          usedCount: 0,
          isActive: true,
        },
      }),
    DomainError,
  );
});
