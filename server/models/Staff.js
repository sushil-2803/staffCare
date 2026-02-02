import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['COMPONENT_BASED', 'FIXED'], required: true }
}, { timestamps: true });

export default mongoose.model('Staff', staffSchema);
