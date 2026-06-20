import mongoose from 'mongoose';

// Singleton settings document.
const settingsSchema = new mongoose.Schema(
  {
    businessName: { type: String, default: 'Madina Munawara Traders' },
    address: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    logoUrl: { type: String, default: '' },
    currency: { type: String, default: 'PKR' },
    taxRate: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 10 },
    invoicePrefix: { type: String, default: 'INV' },
    purchasePrefix: { type: String, default: 'PO' },
    orderPrefix: { type: String, default: 'ORD' },
    autoApproveAdmin: { type: Boolean, default: true },
    blockOversell: { type: Boolean, default: true },
  },
  { timestamps: true }
);

settingsSchema.statics.getSingleton = async function getSingleton() {
  let doc = await this.findOne();
  if (!doc) doc = await this.create({});
  return doc;
};

export const Settings = mongoose.model('Settings', settingsSchema);
