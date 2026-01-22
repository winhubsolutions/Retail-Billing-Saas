import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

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

export const customerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  gstin: z.string().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, "Invalid GSTIN format").optional().or(z.literal("")),
  stateCode: z.string().regex(/^[0-9]{2}$/, "State code must be 2 digits").optional(),
  storeId: z.string().optional(),
});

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
});

export const storeSchema = z.object({
  name: z.string().min(2),
  code: z.string().min(2),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  gstin: z.string().optional(),
  stateCode: z.string().optional(),
  isDefault: z.boolean().optional(),
});

export const supplierSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export const customerUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  gstin: z.string().optional(),
  stateCode: z.string().optional(),
});
