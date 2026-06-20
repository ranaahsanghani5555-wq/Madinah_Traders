import mongoose from 'mongoose';

// Customer: receivable party (retail / wholesale / distributor).
const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    shopName: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    type: {
      type: String,
      enum: ['retail', 'wholesale', 'distributor'],
      default: 'retail',
      index: true,
    },
    openingBalance: { type: Number, default: 0 },
    currentBalance: { type: Number, default: 0 }, // amount customer owes US (receivable)
    creditLimit: { type: Number, default: 0 },
    notes: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    // approval fields (customers can be user-submitted → pending)
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved', index: true },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    submittedAt: { type: Date },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
    rejectionReason: { type: String },
  },
  { timestamps: true }
);

customerSchema.pre('save', function initBalance(next) {
  if (this.isNew && (this.currentBalance === undefined || this.currentBalance === 0)) {
    this.currentBalance = this.openingBalance || 0;
  }
  next();
});

export const Customer = mongoose.model('Customer', customerSchema);
