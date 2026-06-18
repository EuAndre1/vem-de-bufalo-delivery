import { DomainError } from "@/lib/domain-error";
import { calculateCouponDiscount } from "@/lib/checkout/coupons";
import { validateAgeRestriction } from "@/lib/checkout/age";
import { calculateOrderTotals } from "@/lib/orders/totals";
import { validateProductAvailable, validatePaymentMethod, validateStoreCanReceiveOrder } from "@/lib/stores/availability";
import type {
  CheckoutAddonOption,
  CheckoutCoupon,
  CheckoutProduct,
  CheckoutStore,
  OrderType,
  PaymentMethod,
} from "@/types/domain";

export type CheckoutCartItemInput = {
  productId: string;
  quantity: number;
  addonOptionIds?: string[];
  notes?: string;
};

export type ValidateCheckoutInput = {
  cityId: string;
  store: CheckoutStore;
  orderType: OrderType;
  addressId?: string;
  paymentMethod: PaymentMethod;
  cartItems: CheckoutCartItemInput[];
  productsById: Map<string, CheckoutProduct>;
  addonsById: Map<string, CheckoutAddonOption>;
  coupon?: CheckoutCoupon;
  ageConfirmed: boolean;
  serviceFeeCents?: number;
  deliveryNeighborhoodIsActive?: boolean;
};

export function validateCheckout(input: ValidateCheckoutInput) {
  if (input.cityId !== input.store.cityId) {
    throw new DomainError("VALIDATION_ERROR", "A cidade do pedido não pertence à loja.");
  }

  if (input.orderType === "DELIVERY" && !input.addressId) {
    throw new DomainError("VALIDATION_ERROR", "Endereço é obrigatório para entrega.");
  }

  if (input.orderType === "DELIVERY" && input.deliveryNeighborhoodIsActive === false) {
    throw new DomainError("VALIDATION_ERROR", "Bairro indisponivel para entrega.");
  }

  validateStoreCanReceiveOrder(input.store, input.orderType);
  validatePaymentMethod(input.store, input.paymentMethod);

  if (input.cartItems.length === 0) {
    throw new DomainError("VALIDATION_ERROR", "Carrinho vazio.");
  }

  const items = input.cartItems.map((item) => {
    const product = input.productsById.get(item.productId);
    if (!product) {
      throw new DomainError("PRODUCT_UNAVAILABLE", "Produto não encontrado.");
    }

    validateProductAvailable(product, input.store.id);

    const addonTotalCents = (item.addonOptionIds ?? []).reduce((sum, addonOptionId) => {
      const addon = input.addonsById.get(addonOptionId);

      if (!addon || addon.productId !== product.id || !addon.isAvailable) {
        throw new DomainError("ADDON_UNAVAILABLE", "Adicional indisponível para este produto.");
      }

      return sum + addon.priceCents;
    }, 0);

    return {
      product,
      quantity: item.quantity,
      unitPriceCents: product.promoPriceCents ?? product.priceCents,
      addonsCents: addonTotalCents,
      totalCents: (product.promoPriceCents ?? product.priceCents) * item.quantity + addonTotalCents * item.quantity,
    };
  });

  const hasMultipleStores = items.some((item) => item.product.storeId !== input.store.id);
  if (hasMultipleStores) {
    throw new DomainError("CART_MULTIPLE_STORES", "Carrinho só pode conter produtos de uma loja.");
  }

  const deliveryFeeCents = input.orderType === "PICKUP" ? 0 : input.store.deliveryFeeCents;
  const subtotalCents = items.reduce((sum, item) => sum + item.totalCents, 0);

  if (subtotalCents < input.store.minOrderValueCents) {
    throw new DomainError("MIN_ORDER_NOT_REACHED", "Pedido mínimo não atingido.");
  }

  const discountCents = calculateCouponDiscount({
    coupon: input.coupon,
    storeId: input.store.id,
    subtotalCents,
    deliveryFeeCents,
  });

  const totals = calculateOrderTotals({
    items: items.map((item) => ({
      unitPriceCents: item.unitPriceCents,
      quantity: item.quantity,
      addonsCents: item.addonsCents,
    })),
    deliveryFeeCents,
    serviceFeeCents: input.serviceFeeCents,
    discountCents,
  });

  const age = validateAgeRestriction({
    hasAgeRestrictedItem: items.some((item) => item.product.ageRestricted),
    ageConfirmed: input.ageConfirmed,
  });

  return {
    items,
    totals,
    ageCheckRequired: age.ageCheckRequired,
  };
}
