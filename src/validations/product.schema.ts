import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  price: z.number().min(0),
  costPrice: z.number().min(0).optional(),
  stock: z.number().int().min(0),
  minStock: z.number().int().min(0),
  category: z.string().optional(),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  hsnCode: z.string().optional(),
  gstRate: z.number().optional().default(0),
  inclusiveTax: z.boolean().optional().default(false),
  storeId: z.string().optional(),
  supplierId: z.string().optional(),
});
