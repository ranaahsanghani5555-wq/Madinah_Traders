import mongoose from 'mongoose';
import { approvalFields } from './_approval.js';

const paymentSchema = new mongoose.Schema(
  {
    paymentNo: { type: String, unique: true, sparse: true },
    type: { type: String, enum: ['received', 'paid'], required: true, index: true },
    party: {
      model: { type: String, enum: ['Customer', 'Supplier'] },
      id: { type: mongoose.Schema.Types.ObjectId, refPath: 'party.model' },
    },
    amount: { type: Number, required: true, min: 0 },
    method: { type: String, enum: ['cash', 'bank', 'cheque', 'online'], default: 'cash' },
    reference: { type: String },
    against: {
      model: { type: String, enum: ['Sale', 'Purchase'] },
      id: { type: mongoose.Schema.Types.ObjectId },
    },
    date: { type: Date, default: Date.now, index: true },
    notes: { type: String },
    ...approvalFields,
  },
  { timestamps: true }
);

export const Payment = mongoose.model('Payment', paymentSchema);
