import mongoose from 'mongoose';

const returnItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const returnSchema = new mongoose.Schema(
  {
    returnNo: { type: String, unique: true, sparse: true },
    sourceModel: { type: String, enum: ['Sale', 'Purchase'], required: true, index: true },
    source: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'sourceModel' },
    party: {
      model: { type: String, enum: ['Customer', 'Supplier'] },
      id: { type: mongoose.Schema.Types.ObjectId, refPath: 'party.model' },
    },
    items: { type: [returnItemSchema], validate: (v) => v.length > 0 },
    totalValue: { type: Number, default: 0 },
    restock: { type: Boolean, default: true },
    reason: { type: String },
    date: { type: Date, default: Date.now, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const Return = mongoose.model('Return', returnSchema);
