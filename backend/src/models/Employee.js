import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    fatherName: { type: String, trim: true },
    cnic: { type: String, unique: true, sparse: true, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: { type: String, trim: true },
    designation: { type: String, trim: true },
    department: { type: String, trim: true },
    salary: { type: Number, default: 0, min: 0 },
    joiningDate: { type: Date },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    photoUrl: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Employee = mongoose.model('Employee', employeeSchema);
