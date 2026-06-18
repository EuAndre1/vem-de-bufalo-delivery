import { DomainError } from "@/lib/domain-error";

export function validateAgeRestriction(input: {
  hasAgeRestrictedItem: boolean;
  ageConfirmed: boolean;
}) {
  if (input.hasAgeRestrictedItem && !input.ageConfirmed) {
    throw new DomainError(
      "AGE_CONFIRMATION_REQUIRED",
      "Confirme que você tem 18 anos ou mais para continuar.",
    );
  }

  return {
    ageCheckRequired: input.hasAgeRestrictedItem,
  };
}
