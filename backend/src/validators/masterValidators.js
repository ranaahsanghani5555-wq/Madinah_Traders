import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');
const optionalId = objectId.optional().or(z.literal('')).transform((v) => (v ? v : undefined));

// Coerce booleans from form-data strings correctly ("false" -> false).
const zbool = z.preprocess((v) => {
  if (typeof v === 'string') return v === 'true' || v === '1';
  return v;
}, z.boolean());

export const categoryCreate = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  parent: optionalId,
  isActive: z.boolean().optional(),
});
export const categoryUpdate = categoryCreate.partial();

export const productCreate = z.object({
  name: z.string().min(1),
  sku: z.string().min(1),
  barcode: z.string().optional(),
  category: optionalId,
  brand: z.string().optional(),
  supplier: optionalId,
  unit: z.enum(['pcs', 'kg', 'carton', 'box', 'litre']).default('pcs'),
  purchasePrice: z.coerce.number().min(0).default(0),
  salePrice: z.coerce.number().min(0).default(0),
  taxRate: z.coerce.number().min(0).default(0),
  lowStockThreshold: z.coerce.number().min(0).default(10),
  description: z.string().optional(),
  isActive: zbool.optional(),
  images: z.array(z.string()).optional(),
  keepImages: z.string().optional(), // JSON array of retained image URLs (edit form)
});
export const productUpdate = productCreate.partial();

export const supplierCreate = z.object({
  name: z.string().min(1),
  contactPerson: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().optional(),
  city: z.string().optional(),
  taxId: z.string().optional(),
  openingBalance: z.coerce.number().default(0),
  notes: z.string().optional(),
  isActive: z.boolean().optional(),
});
export const supplierUpdate = supplierCreate.partial();

export const customerCreate = z.object({
  name: z.string().min(1),
  shopName: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().optional(),
  city: z.string().optional(),
  type: z.enum(['retail', 'wholesale', 'distributor']).default('retail'),
  openingBalance: z.coerce.number().default(0),
  creditLimit: z.coerce.number().default(0),
  notes: z.string().optional(),
  isActive: z.boolean().optional(),
});
export const customerUpdate = customerCreate.partial();

export const employeeCreate = z.object({
  name: z.string().min(1),
  fatherName: z.string().optional(),
  cnic: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().optional(),
  designation: z.string().optional(),
  department: z.string().optional(),
  salary: z.coerce.number().min(0).default(0),
  joiningDate: z.coerce.date().optional(),
  user: optionalId,
  photoUrl: z.string().optional(),
  isActive: z.boolean().optional(),
});
export const employeeUpdate = employeeCreate.partial();

export const stockAdjustSchema = z.object({
  productId: objectId,
  direction: z.enum(['in', 'out']),
  quantity: z.coerce.number().positive(),
  reason: z.string().min(1, 'Reason is required'),
});

export { objectId };
