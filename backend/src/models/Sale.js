import mongoose from 'mongoose';
import { approvalFields, lineItemSchema } from './_approval.js';

const saleSchema = new mongoose.Schema(
  {
    invoiceNo: { type: String, unique: true, sparse: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    date: { type: Date, default: Date.now, index: true },
    items: { type: [lineItemSchema], validate: (v) => v.length > 0 },
    subtotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    dueAmount: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: ['paid', 'partial', 'unpaid'], default: 'unpaid' },
    notes: { type: String },
    ...approvalFields,
  },
  { timestamps: true }
);

export const Sale = mongoose.model('Sale', saleSchema);
