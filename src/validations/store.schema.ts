import { z } from "zod";
export const storeSchema = z.object({
  name: z.string().min(2),
  code: z.string().min(2),
  isDefault: z.boolean().optional(),
});
