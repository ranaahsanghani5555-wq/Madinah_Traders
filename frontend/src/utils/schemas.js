import { z } from 'zod';

const optStr = z.string().optional().or(z.literal(''));
const money = z.coerce.number().min(0, 'Must be ≥ 0');

export const categorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: optStr,
  parent: optStr,
  isActive: z.boolean().optional(),
});

export const supplierSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  contactPerson: optStr,
  phone: optStr,
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  address: optStr,
  city: optStr,
  taxId: optStr,
  openingBalance: money.default(0),
  notes: optStr,
  isActive: z.boolean().optional(),
});

export const customerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  shopName: optStr,
  phone: optStr,
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  address: optStr,
  city: optStr,
  type: z.enum(['retail', 'wholesale', 'distributor']),
  openingBalance: money.default(0),
  creditLimit: money.default(0),
  notes: optStr,
  isActive: z.boolean().optional(),
});

export const employeeSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  fatherName: optStr,
  cnic: optStr,
  phone: optStr,
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  address: optStr,
  designation: optStr,
  department: optStr,
  salary: money.default(0),
  joiningDate: optStr,
  isActive: z.boolean().optional(),
});

export const productSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  sku: z.string().min(1, 'SKU is required'),
  barcode: optStr,
  category: optStr,
  supplier: optStr,
  brand: optStr,
  unit: z.enum(['pcs', 'kg', 'carton', 'box', 'litre']),
  purchasePrice: money.default(0),
  salePrice: money.default(0),
  taxRate: money.default(0),
  lowStockThreshold: money.default(10),
  description: optStr,
  isActive: z.boolean().optional(),
});

export const stockAdjustSchema = z.object({
  direction: z.enum(['in', 'out']),
  quantity: z.coerce.number().positive('Must be > 0'),
  reason: z.string().min(1, 'Reason is required'),
});

export const contactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.enum(['inquiry', 'complaint', 'feedback']),
  phone: optStr,
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  subject: optStr,
  message: z.string().min(1, 'Message is required'),
});

export const serviceSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: optStr,
  charges: money.default(0),
  customer: optStr,
  assignedTo: optStr,
});

export const paymentSchema = z.object({
  type: z.enum(['received', 'paid']),
  partyId: z.string().min(1, 'Select a party'),
  amount: z.coerce.number().positive('Amount must be > 0'),
  method: z.enum(['cash', 'bank', 'cheque', 'online']),
  reference: optStr,
});

export const expenseSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  amount: z.coerce.number().positive('Amount must be > 0'),
  method: z.enum(['cash', 'bank', 'cheque', 'online']),
  description: optStr,
  reference: optStr,
});
