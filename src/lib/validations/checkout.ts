import { z } from "zod";

export const checkoutSchema = z.object({
  cityId: z.string().min(1),
  storeId: z.string().min(1),
  addressId: z.string().optional(),
  deliveryType: z.enum(["DELIVERY", "PICKUP"]),
  paymentMethod: z.enum(["PIX_MANUAL", "CASH", "CARD_ON_DELIVERY"]),
  notes: z.string().max(500).optional(),
  ageConfirmed: z.boolean().default(false),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
