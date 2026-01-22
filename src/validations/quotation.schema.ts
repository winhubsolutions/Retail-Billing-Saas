import { z } from "zod";

export const quotationItemSchema = z.object({
  id: z.string(),
  quantity: z.number().int().min(1),
  price: z.number().min(0),
  gstRate: z.number().optional().default(0),
  inclusiveTax: z.boolean().optional().default(false),
});

export const quotationSchema = z.object({
  customerId: z.string().optional().nullable(),
  items: z.array(quotationItemSchema).min(1, "At least one item is required"),
  validUntil: z.string().optional().nullable(),
  storeId: z.string(),
  status: z.string().optional().default("DRAFT"),
});
