import { DomainError } from "@/lib/domain-error";
import type { CheckoutProduct, CheckoutStore, OrderType, PaymentMethod } from "@/types/domain";

export function validateStoreCanReceiveOrder(store: CheckoutStore, orderType: OrderType) {
  if (store.cityIsActive === false) {
    throw new DomainError("STORE_UNAVAILABLE", "Cidade da loja esta inativa.");
  }

  if (store.status !== "ACTIVE") {
    throw new DomainError("STORE_UNAVAILABLE", "Esta loja não está ativa.");
  }

  if (!store.isOpen) {
    throw new DomainError("STORE_CLOSED", "Esta loja está fechada agora.");
  }

  const acceptsDelivery =
    store.serviceMode === "DELIVERY" || store.serviceMode === "DELIVERY_AND_PICKUP";
  const acceptsPickup =
    store.serviceMode === "PICKUP" || store.serviceMode === "DELIVERY_AND_PICKUP";

  if (orderType === "DELIVERY" && !acceptsDelivery) {
    throw new DomainError("STORE_UNAVAILABLE", "Esta loja não aceita entrega.");
  }

  if (orderType === "PICKUP" && !acceptsPickup) {
    throw new DomainError("STORE_UNAVAILABLE", "Esta loja não aceita retirada.");
  }

  return true;
}

export function validatePaymentMethod(store: CheckoutStore, paymentMethod: PaymentMethod) {
  const available =
    (paymentMethod === "PIX_MANUAL" && store.acceptsPixManual) ||
    (paymentMethod === "CASH" && store.acceptsCash) ||
    (paymentMethod === "CARD_ON_DELIVERY" && store.acceptsCardOnDelivery) ||
    ((paymentMethod === "PIX_ONLINE" || paymentMethod === "CARD_ONLINE") &&
      store.acceptsOnlinePayment);

  if (!available) {
    throw new DomainError("PAYMENT_METHOD_UNAVAILABLE", "Forma de pagamento indisponível.");
  }
}

export function validateProductAvailable(product: CheckoutProduct, storeId: string) {
  if (product.storeId !== storeId || !product.isAvailable) {
    throw new DomainError("PRODUCT_UNAVAILABLE", "Produto indisponível para esta loja.");
  }
}
