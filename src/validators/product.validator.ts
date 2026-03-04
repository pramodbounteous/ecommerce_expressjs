import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().min(3),
  description: z.string().optional(),
  price: z.number().positive(),
  stock: z.number().int().nonnegative(),
  category: z.string(),
  images: z.array(z.string()).optional(),
  isFeatured: z.boolean().optional(),
});