import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    role: { type: String, enum: ['admin', 'user'] }, // broadcast to a role when recipient unset
    type: {
      type: String,
      enum: ['approval-request', 'approval-result', 'low-stock', 'system'],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String },
    ref: {
      model: { type: String },
      id: { type: mongoose.Schema.Types.ObjectId },
    },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

notificationSchema.index({ createdAt: -1 });

export const Notification = mongoose.model('Notification', notificationSchema);
