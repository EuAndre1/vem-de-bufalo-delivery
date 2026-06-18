import { DomainError } from "@/lib/domain-error";
import type { CheckoutCoupon } from "@/types/domain";

export function calculateCouponDiscount(input: {
  coupon?: CheckoutCoupon;
  storeId: string;
  subtotalCents: number;
  deliveryFeeCents: number;
  now?: Date;
}) {
  const { coupon } = input;

  if (!coupon) {
    return 0;
  }

  const now = input.now ?? new Date();
  const startsOk = !coupon.startsAt || coupon.startsAt <= now;
  const endsOk = !coupon.endsAt || coupon.endsAt >= now;
  const usageOk = !coupon.usageLimit || coupon.usedCount < coupon.usageLimit;
  const storeOk = !coupon.storeId || coupon.storeId === input.storeId;
  const minOk = input.subtotalCents >= coupon.minOrderValueCents;

  if (!coupon.isActive || !startsOk || !endsOk || !usageOk || !storeOk || !minOk) {
    throw new DomainError("INVALID_COUPON", "Cupom inválido para este pedido.");
  }

  if (coupon.type === "FREE_DELIVERY") {
    return input.deliveryFeeCents;
  }

  if (coupon.type === "FIXED") {
    return Math.min(coupon.value, input.subtotalCents);
  }

  const percentageDiscount = Math.floor((input.subtotalCents * coupon.value) / 100);
  return Math.min(percentageDiscount, coupon.maxDiscountCents ?? percentageDiscount);
}
