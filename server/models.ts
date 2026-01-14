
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
  mealRate?: number;
  utensilsRate?: number;
  breakfastRate?: number;
  monthlySalary?: number;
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

const StaffSchema = new Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['COMPONENT_BASED', 'FIXED'], required: true }
});

const SalaryConfigSchema = new Schema({
  staffId: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
  mealRate: Number,
  utensilsRate: Number,
  breakfastRate: Number,
  monthlySalary: Number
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

export const Staff = mongoose.model<IStaff>('Staff', StaffSchema);
export const SalaryConfig = mongoose.model<ISalaryConfig>('SalaryConfig', SalaryConfigSchema);
export const Absence = mongoose.model<IAbsence>('Absence', AbsenceSchema);
export const ExtraWork = mongoose.model<IExtraWork>('ExtraWork', ExtraWorkSchema);
