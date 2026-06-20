import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');
const optDate = z.coerce.date().optional();
const nonneg = z.coerce.number().min(0);

const lineItem = z.object({
  product: objectId,
  quantity: z.coerce.number().positive('Quantity must be > 0'),
  unitPrice: nonneg,
  discount: nonneg.optional().default(0),
});

const items = z.array(lineItem).min(1, 'At least one line item is required');

export const purchaseCreate = z.object({
  supplier: objectId,
  date: optDate,
  items,
  discount: nonneg.default(0),
  tax: nonneg.default(0),
  paidAmount: nonneg.default(0),
  notes: z.string().optional(),
});

export const saleCreate = z.object({
  customer: objectId,
  order: objectId.optional(),
  date: optDate,
  items,
  discount: nonneg.default(0),
  tax: nonneg.default(0),
  paidAmount: nonneg.default(0),
  notes: z.string().optional(),
});

export const distributionCreate = z.object({
  customer: objectId,
  date: optDate,
  route: z.string().optional(),
  items,
  discount: nonneg.default(0),
  tax: nonneg.default(0),
  billed: z.boolean().default(false),
  notes: z.string().optional(),
});

export const orderCreate = z.object({
  customer: objectId,
  date: optDate,
  items,
  discount: nonneg.default(0),
  tax: nonneg.default(0),
  notes: z.string().optional(),
});

export const paymentCreate = z.object({
  type: z.enum(['received', 'paid']),
  party: z.object({
    model: z.enum(['Customer', 'Supplier']),
    id: objectId,
  }),
  amount: z.coerce.number().positive('Amount must be > 0'),
  method: z.enum(['cash', 'bank', 'cheque', 'online']).default('cash'),
  reference: z.string().optional(),
  against: z
    .object({ model: z.enum(['Sale', 'Purchase']), id: objectId })
    .partial()
    .optional(),
  date: optDate,
  notes: z.string().optional(),
});

export const expenseCreate = z.object({
  category: z.string().min(1),
  amount: z.coerce.number().positive('Amount must be > 0'),
  date: optDate,
  method: z.enum(['cash', 'bank', 'cheque', 'online']).default('cash'),
  reference: z.string().optional(),
  description: z.string().optional(),
});

export const rejectSchema = z.object({
  reason: z.string().min(1, 'Rejection reason is required'),
});
