import mongoose from 'mongoose';

const salaryPaymentSchema = new mongoose.Schema({
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true },
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  amount: { type: Number, required: true },
  paidOn: { type: Date, required: true },
  notes: { type: String, default: '' }
}, { timestamps: true });

salaryPaymentSchema.index({ staffId: 1, month: 1, year: 1 }, { unique: true });

export default mongoose.model('SalaryPayment', salaryPaymentSchema);
