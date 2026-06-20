import mongoose from 'mongoose';

// Supplier == Company (merged per build assumption §16.1): payable party.
const supplierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    contactPerson: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    taxId: { type: String, trim: true },
    openingBalance: { type: Number, default: 0 },
    currentBalance: { type: Number, default: 0 }, // amount WE owe the supplier (payable)
    notes: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

supplierSchema.pre('save', function initBalance(next) {
  if (this.isNew && (this.currentBalance === undefined || this.currentBalance === 0)) {
    this.currentBalance = this.openingBalance || 0;
  }
  next();
});

export const Supplier = mongoose.model('Supplier', supplierSchema);
