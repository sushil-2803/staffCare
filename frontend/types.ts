
export enum StaffType {
  COMPONENT_BASED = 'COMPONENT_BASED',
  FIXED = 'FIXED'
}

export enum ExtraWorkType {
  EVENING_VISIT = 'EVENING_VISIT'
}

export interface StaffComponent {
  id: string;
  name: string;
  monthlyRate: number;
}

export type MissedDuties = Record<string, boolean>;

export interface Staff {
  id: string;
  name: string;
  type: StaffType;
}

export interface SalaryConfig {
  staffId: string;
  // Per-staff dynamic components
  components: StaffComponent[];
  // Fixed Specific
  monthlySalary?: number;
}

export interface Absence {
  id: string;
  staffId: string;
  startDate: string; // ISO Date
  endDate: string;   // ISO Date
  missedDuties?: MissedDuties; // Only for COMPONENT_BASED
  comments?: string;
}

export interface ExtraWork {
  id: string;
  staffId: string;
  date: string; // ISO Date
  type: ExtraWorkType;
  amount: number;
  comments?: string;
}

export interface Expenditure {
  id: string;
  staffId: string;
  date: string; // ISO Date
  description: string;
  amount: number;
}

export interface SalaryBreakdown {
  staffName: string;
  monthYear: string;
  totalDays: number; // Always 30 as per request
  leaveDays: number;
  presentDays: number;
  isThresholdApplied: boolean;
  baseAmount: number;
  deductions: number;
  extraEarnings: number;
  expenditureReimbursement: number;
  finalPayable: number;
  details: string[];
}
