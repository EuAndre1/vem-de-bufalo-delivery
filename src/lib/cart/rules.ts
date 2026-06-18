import { DomainError } from "@/lib/domain-error";

export function assertSingleStoreCart(input: { currentStoreId?: string | null; nextStoreId: string }) {
  if (input.currentStoreId && input.currentStoreId !== input.nextStoreId) {
    throw new DomainError("CART_MULTIPLE_STORES", "Carrinho so pode conter produtos de uma loja por vez.");
  }
}

export function normalizeCartQuantity(quantity: FormDataEntryValue | null) {
  const parsed = Number(quantity ?? 1);

  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 20) {
    throw new DomainError("VALIDATION_ERROR", "Quantidade invalida.");
  }

  return parsed;
}
