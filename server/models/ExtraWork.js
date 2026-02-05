import mongoose from 'mongoose';

const extraWorkSchema = new mongoose.Schema({
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true },
  date: { type: Date, required: true },
  type: { type: String, default: 'EVENING_VISIT' },
  amount: { type: Number, required: true },
  comments: { type: String }
}, { timestamps: true });

export default mongoose.model('ExtraWork', extraWorkSchema);
