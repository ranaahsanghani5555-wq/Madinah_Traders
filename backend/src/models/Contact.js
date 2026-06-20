import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String },
    email: { type: String, lowercase: true },
    subject: { type: String },
    message: { type: String, required: true },
    type: { type: String, enum: ['inquiry', 'complaint', 'feedback'], default: 'inquiry' },
    status: { type: String, enum: ['new', 'read', 'resolved'], default: 'new', index: true },
    handledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Contact = mongoose.model('Contact', contactSchema);
