
/* 
  THIS FILE IS FOR BACKEND REFERENCE ONLY.
  It demonstrates how the schemas should be defined in a Node/Express environment.
*/
import mongoose, { Schema, Document } from 'mongoose';

export interface IStaff extends Document {
  name: string;
  type: 'COMPONENT_BASED' | 'FIXED';
}

export interface ISalaryConfig extends Document {
  staffId: mongoose.Types.ObjectId;
  monthlySalary?: number;
  noLeaveBonusEnabled: boolean;
  components: {
    id: string;
    name: string;
    monthlyRate: number;
  }[];
}

export interface IAbsence extends Document {
  staffId: mongoose.Types.ObjectId;
  startDate: Date;
  endDate: Date;
  missedDuties?: {
    meal: boolean;
    utensils: boolean;
    breakfast: boolean;
  };
}

export interface IExtraWork extends Document {
  staffId: mongoose.Types.ObjectId;
  date: Date;
  type: 'EVENING_VISIT';
  amount: number;
}

export interface ISalaryPayment extends Document {
  staffId: mongoose.Types.ObjectId;
  month: number;
  year: number;
  amount: number;
  paidOn: Date;
  notes?: string;
}

const StaffSchema = new Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['COMPONENT_BASED', 'FIXED'], required: true }
});

const SalaryConfigSchema = new Schema({
  staffId: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
  monthlySalary: Number,
  noLeaveBonusEnabled: { type: Boolean, default: false },
  components: [{
    id: { type: String, required: true },
    name: { type: String, required: true },
    monthlyRate: { type: Number, required: true }
  }]
});

const AbsenceSchema = new Schema({
  staffId: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  missedDuties: {
    meal: Boolean,
    utensils: Boolean,
    breakfast: Boolean
  }
});

const ExtraWorkSchema = new Schema({
  staffId: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
  date: { type: Date, required: true },
  type: { type: String, default: 'EVENING_VISIT' },
  amount: { type: Number, required: true }
});

const SalaryPaymentSchema = new Schema({
  staffId: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  amount: { type: Number, required: true },
  paidOn: { type: Date, required: true },
  notes: String
});

export const Staff = mongoose.model<IStaff>('Staff', StaffSchema);
export const SalaryConfig = mongoose.model<ISalaryConfig>('SalaryConfig', SalaryConfigSchema);
export const Absence = mongoose.model<IAbsence>('Absence', AbsenceSchema);
export const ExtraWork = mongoose.model<IExtraWork>('ExtraWork', ExtraWorkSchema);
export const SalaryPayment = mongoose.model<ISalaryPayment>('SalaryPayment', SalaryPaymentSchema);
