export type OrderTotalsInput = {
  items: Array<{
    unitPriceCents: number;
    quantity: number;
    addonsCents?: number;
  }>;
  deliveryFeeCents: number;
  serviceFeeCents?: number;
  discountCents?: number;
};

export function calculateOrderTotals(input: OrderTotalsInput) {
  const subtotalCents = input.items.reduce((total, item) => {
    if (item.quantity <= 0) {
      throw new Error("Item quantity must be greater than zero.");
    }

    return total + (item.unitPriceCents + (item.addonsCents ?? 0)) * item.quantity;
  }, 0);

  const serviceFeeCents = input.serviceFeeCents ?? 0;
  const discountCents = input.discountCents ?? 0;
  const totalCents = subtotalCents + input.deliveryFeeCents + serviceFeeCents - discountCents;

  if (totalCents < 0) {
    throw new Error("Order total cannot be negative.");
  }

  return {
    subtotalCents,
    deliveryFeeCents: input.deliveryFeeCents,
    serviceFeeCents,
    discountCents,
    totalCents,
  };
}
