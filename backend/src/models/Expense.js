import mongoose from 'mongoose';
import { approvalFields } from './_approval.js';

const expenseSchema = new mongoose.Schema(
  {
    expenseNo: { type: String, unique: true, sparse: true },
    category: { type: String, required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, default: Date.now, index: true },
    method: { type: String, enum: ['cash', 'bank', 'cheque', 'online'], default: 'cash' },
    reference: { type: String },
    description: { type: String },
    ...approvalFields,
  },
  { timestamps: true }
);

export const Expense = mongoose.model('Expense', expenseSchema);
