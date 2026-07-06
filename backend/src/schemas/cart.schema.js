import { z } from "zod";

const productId = z.string().min(1);

export const addToCartSchema = z.object({
  productId,
  quantity: z.number().int().min(1).max(100),
});

export const updateCartItemSchema = z.object({
  productId,
  quantity: z.number().int().min(1).max(100),
});

export const removeFromCartSchema = z.object({
  productId,
});
