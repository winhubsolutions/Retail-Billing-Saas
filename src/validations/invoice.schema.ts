import { z } from "zod";

export const invoiceItemSchema = z.object({
  id: z.string(),
  quantity: z.number().int().min(1),
  price: z.number().min(0),
  hsnCode: z.string().optional(),
  gstRate: z.number().optional().default(0),
  inclusiveTax: z.boolean().optional().default(false),
});

export const invoiceSchema = z.object({
  customerId: z.string().optional().nullable(),
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
  tax: z.number().min(0),
  total: z.number().min(0),
  paymentMethod: z.enum(["CASH", "CARD", "UPI", "ONLINE"]),
  storeId: z.string(),
  isInterstate: z.boolean().optional().default(false),
  placeOfSupply: z.string().optional(),
  status: z.enum(["PAID", "UNPAID", "PARTIAL", "CANCELLED"]).optional().default("PAID"),
});
