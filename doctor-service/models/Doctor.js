import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const doctorSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, default: 'Doctor' },
  phoneNumber: { type: String, required: true },
  nic: { type: String, required: true, unique: true },
  
  specialization: { type: String, required: true },
  medicalLicenseNumber: { type: String, required: true },
  isApproved: { type: Boolean, default: false } // Doctors usually need Admin approval
}, { timestamps: true });

// Hash the password before saving (Updated for Mongoose 8)
doctorSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

export default mongoose.model('Doctor', doctorSchema);