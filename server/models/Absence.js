import mongoose from 'mongoose';

const absenceSchema = new mongoose.Schema({
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  missedDuties: { type: Map, of: Boolean, default: {} },
  comments: { type: String }
}, { timestamps: true });

export default mongoose.model('Absence', absenceSchema);
