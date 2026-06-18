export type DomainErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "STORE_CLOSED"
  | "STORE_UNAVAILABLE"
  | "PRODUCT_UNAVAILABLE"
  | "ADDON_UNAVAILABLE"
  | "MIN_ORDER_NOT_REACHED"
  | "INVALID_ORDER_STATUS_TRANSITION"
  | "AGE_CONFIRMATION_REQUIRED"
  | "PAYMENT_METHOD_UNAVAILABLE"
  | "CART_MULTIPLE_STORES"
  | "INVALID_COUPON";

export class DomainError extends Error {
  constructor(
    public readonly code: DomainErrorCode,
    message: string,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "DomainError";
  }
}

export function assertDomain(condition: boolean, code: DomainErrorCode, message: string) {
  if (!condition) {
    throw new DomainError(code, message);
  }
}
