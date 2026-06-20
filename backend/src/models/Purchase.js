import mongoose from 'mongoose';
import { approvalFields, lineItemSchema } from './_approval.js';

const purchaseSchema = new mongoose.Schema(
  {
    purchaseNo: { type: String, unique: true, sparse: true },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true, index: true },
    date: { type: Date, default: Date.now, index: true },
    items: { type: [lineItemSchema], validate: (v) => v.length > 0 },
    subtotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    dueAmount: { type: Number, default: 0 },
    notes: { type: String },
    ...approvalFields,
  },
  { timestamps: true }
);

export const Purchase = mongoose.model('Purchase', purchaseSchema);
