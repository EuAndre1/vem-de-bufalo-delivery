export type UserRole =
  | "CUSTOMER"
  | "MERCHANT_OWNER"
  | "MERCHANT_STAFF"
  | "COURIER"
  | "ADMIN";

export type StoreStatus = "PENDING" | "ACTIVE" | "SUSPENDED";
export type ServiceMode = "DELIVERY" | "PICKUP" | "DELIVERY_AND_PICKUP";
export type DeliveryMode = "OWN_DELIVERY" | "PLATFORM_DELIVERY" | "BOTH" | "PICKUP_ONLY";
export type OrderType = "DELIVERY" | "PICKUP";
export type PaymentMethod =
  | "PIX_MANUAL"
  | "CASH"
  | "CARD_ON_DELIVERY"
  | "PIX_ONLINE"
  | "CARD_ONLINE";
export type PaymentStatus = "PENDING" | "WAITING_CONFIRMATION" | "PAID" | "FAILED" | "CANCELED" | "REFUNDED";
export type DeliveryStatus = "ASSIGNED" | "ACCEPTED" | "PICKED_UP" | "ON_ROUTE" | "DELIVERED" | "CANCELED";
export type CouponType = "PERCENT" | "FIXED" | "FREE_DELIVERY";

export type DomainUser = {
  id: string;
  role: UserRole;
  storeIds?: string[];
  courierId?: string;
};

export type CheckoutStore = {
  id: string;
  cityId: string;
  cityIsActive?: boolean;
  status: StoreStatus;
  isOpen: boolean;
  serviceMode: ServiceMode;
  deliveryMode: DeliveryMode;
  minOrderValueCents: number;
  deliveryFeeCents: number;
  acceptsCash: boolean;
  acceptsPixManual: boolean;
  acceptsCardOnDelivery: boolean;
  acceptsOnlinePayment: boolean;
};

export type CheckoutProduct = {
  id: string;
  storeId: string;
  name: string;
  description?: string;
  priceCents: number;
  promoPriceCents?: number;
  isAvailable: boolean;
  ageRestricted: boolean;
};

export type CheckoutAddonOption = {
  id: string;
  productId: string;
  addonGroupId: string;
  addonGroupName: string;
  name: string;
  priceCents: number;
  isAvailable: boolean;
};

export type CheckoutCoupon = {
  code: string;
  type: CouponType;
  value: number;
  maxDiscountCents?: number;
  minOrderValueCents: number;
  startsAt?: Date;
  endsAt?: Date;
  usageLimit?: number;
  usedCount: number;
  storeId?: string;
  isActive: boolean;
};
