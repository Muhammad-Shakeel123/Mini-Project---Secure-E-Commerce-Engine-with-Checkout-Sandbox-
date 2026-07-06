import { z } from "zod";

const cartItems = z
  .array(
    z.object({
      productId: z.string().min(1),
      quantity: z.number().int().min(1).max(100),
    }),
  )
  .min(1);

export const createPaymentIntentSchema = z.object({
  items: cartItems,
});

export const confirmCheckoutSchema = z.object({
  paymentIntentId: z.string().min(1),
  items: cartItems,
  paymentPayload: z.record(z.any()),
});
