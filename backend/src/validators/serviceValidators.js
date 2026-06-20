import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');
const optId = objectId.optional().or(z.literal('')).transform((v) => (v ? v : undefined));

export const serviceCreate = z.object({
  customer: optId,
  product: optId,
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  charges: z.coerce.number().min(0).default(0),
  assignedTo: optId,
  jobStatus: z.enum(['open', 'in-progress', 'completed', 'cancelled']).optional(),
});

export const serviceUpdate = serviceCreate.partial();

export const contactCreate = z.object({
  name: z.string().min(1),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  subject: z.string().optional(),
  message: z.string().min(1, 'Message is required'),
  type: z.enum(['inquiry', 'complaint', 'feedback']).default('inquiry'),
});

export const contactUpdate = z.object({
  status: z.enum(['new', 'read', 'resolved']),
});
