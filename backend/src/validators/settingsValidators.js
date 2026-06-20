import { z } from 'zod';

export const settingsUpdate = z.object({
  businessName: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  logoUrl: z.string().optional(),
  currency: z.string().optional(),
  taxRate: z.coerce.number().min(0).optional(),
  lowStockThreshold: z.coerce.number().min(0).optional(),
  invoicePrefix: z.string().optional(),
  purchasePrefix: z.string().optional(),
  orderPrefix: z.string().optional(),
  autoApproveAdmin: z.boolean().optional(),
  blockOversell: z.boolean().optional(),
});
