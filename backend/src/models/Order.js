import mongoose from 'mongoose';
import { approvalFields, lineItemSchema } from './_approval.js';

const orderSchema = new mongoose.Schema(
  {
    orderNo: { type: String, unique: true, sparse: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    date: { type: Date, default: Date.now, index: true },
    items: { type: [lineItemSchema], validate: (v) => v.length > 0 },
    subtotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    fulfillmentStatus: {
      type: String,
      enum: ['open', 'fulfilled', 'cancelled'],
      default: 'open',
    },
    saleRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Sale' },
    notes: { type: String },
    ...approvalFields,
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', orderSchema);
