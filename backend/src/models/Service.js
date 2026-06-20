import mongoose from 'mongoose';
import { approvalFields } from './_approval.js';

const serviceSchema = new mongoose.Schema(
  {
    serviceNo: { type: String, unique: true, sparse: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    title: { type: String, required: true },
    description: { type: String },
    // Job lifecycle (distinct from approval `status` provided by approvalFields).
    jobStatus: {
      type: String,
      enum: ['open', 'in-progress', 'completed', 'cancelled'],
      default: 'open',
    },
    charges: { type: Number, default: 0, min: 0 },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    date: { type: Date, default: Date.now, index: true },
    ...approvalFields,
  },
  { timestamps: true }
);

export const Service = mongoose.model('Service', serviceSchema);
