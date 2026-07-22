import mongoose from 'mongoose';

const salaryConfigSchema = new mongoose.Schema({
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true, unique: true },
  monthlySalary: { type: Number },
  noLeaveBonusEnabled: { type: Boolean, default: false },
  components: [{
    id: { type: String, required: true },
    name: { type: String, required: true },
    monthlyRate: { type: Number, required: true }
  }]
}, { timestamps: true });

export default mongoose.model('SalaryConfig', salaryConfigSchema);
