import mongoose from 'mongoose';

const stockMovementSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    type: {
      type: String,
      enum: ['purchase', 'sale', 'distribution', 'adjustment', 'return-in', 'return-out', 'opening'],
      required: true,
    },
    direction: { type: String, enum: ['in', 'out'], required: true },
    quantity: { type: Number, required: true, min: 0 },
    refModel: { type: String },
    refId: { type: mongoose.Schema.Types.ObjectId },
    balanceAfter: { type: Number, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: { type: String },
    date: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

stockMovementSchema.index({ product: 1, date: -1 });

export const StockMovement = mongoose.model('StockMovement', stockMovementSchema);
