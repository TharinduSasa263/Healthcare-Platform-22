import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  appointmentId: { type: String, required: true },
  patientId: { type: String, required: true }, // Caught from JWT
  patientEmail: { type: String, required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Pending' },
  stripePaymentId: { type: String }
}, { timestamps: true });

export default mongoose.model('Payment', paymentSchema);