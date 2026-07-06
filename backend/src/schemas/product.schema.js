import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().min(1).max(100).trim(),
  price: z.number().min(0),
  inventoryCount: z.number().int().min(0).max(1000000),
});

export const updateProductSchema = z
  .object({
    name: z.string().min(1).max(100).trim().optional(),
    price: z.number().min(0).optional(),
    inventoryCount: z.number().int().min(0).max(1000000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const productIdParamSchema = z.object({
  productId: z.string().min(1),
});
