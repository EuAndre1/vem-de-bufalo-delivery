import test from "node:test";
import assert from "node:assert/strict";
import { calculateOrderTotals } from "@/lib/orders/totals";

test("calcula subtotal, entrega, desconto e total", () => {
  const result = calculateOrderTotals({
    items: [
      { unitPriceCents: 2500, quantity: 2, addonsCents: 300 },
      { unitPriceCents: 1000, quantity: 1 },
    ],
    deliveryFeeCents: 500,
    serviceFeeCents: 100,
    discountCents: 600,
  });

  assert.deepEqual(result, {
    subtotalCents: 6600,
    deliveryFeeCents: 500,
    serviceFeeCents: 100,
    discountCents: 600,
    totalCents: 6600,
  });
});

test("não aceita total negativo", () => {
  assert.throws(() =>
    calculateOrderTotals({
      items: [{ unitPriceCents: 1000, quantity: 1 }],
      deliveryFeeCents: 0,
      discountCents: 2000,
    }),
  );
});
