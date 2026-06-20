import mongoose from 'mongoose';
import { approvalFields, lineItemSchema } from './_approval.js';

const distributionSchema = new mongoose.Schema(
  {
    distributionNo: { type: String, unique: true, sparse: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    date: { type: Date, default: Date.now, index: true },
    route: { type: String },
    items: { type: [lineItemSchema], validate: (v) => v.length > 0 },
    subtotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    billed: { type: Boolean, default: false }, // when true, creates a receivable
    notes: { type: String },
    ...approvalFields,
  },
  { timestamps: true }
);

export const Distribution = mongoose.model('Distribution', distributionSchema);
