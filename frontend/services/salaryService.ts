
import { Staff, SalaryConfig, Absence, ExtraWork, SalaryBreakdown, StaffType } from '../types';
import { LEAVE_THRESHOLD } from '../constants';

const PAYROLL_MONTH_DAYS = 30;

export const getDaysInMonth = (year: number, month: number) => {
  return new Date(year, month + 1, 0).getDate();
};

export const calculateSalary = (
  staff: Staff,
  config: SalaryConfig,
  absences: Absence[],
  extraWorks: ExtraWork[],
  month: number, // 0-indexed
  year: number
): SalaryBreakdown => {
  const actualDaysInMonth = getDaysInMonth(year, month);
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month, actualDaysInMonth);

  const monthAbsences = absences.filter(abs => {
    if (abs.staffId !== staff.id) return false;
    const start = new Date(abs.startDate);
    const end = new Date(abs.endDate);
    return start <= monthEnd && end >= monthStart;
  });

  const monthExtra = extraWorks.filter(e => {
    if (e.staffId !== staff.id) return false;
    const date = new Date(e.date);
    return date.getMonth() === month && date.getFullYear() === year;
  });

  let totalLeaveDays = 0;
  monthAbsences.forEach(abs => {
    const start = new Date(Math.max(new Date(abs.startDate).getTime(), monthStart.getTime()));
    const end = new Date(Math.min(new Date(abs.endDate).getTime(), monthEnd.getTime()));
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    totalLeaveDays += diff;
  });

  const isThresholdApplied = totalLeaveDays > LEAVE_THRESHOLD;
  let deductions = 0;
  let baseAmount = 0;
  const details: string[] = [];

  if (staff.type === StaffType.COMPONENT_BASED) {
    const staffComponents = config.components || [];
    
    // Calculate base from staff's specific components
    let componentsBase = 0;
    staffComponents.forEach(comp => {
      componentsBase += comp.monthlyRate;
    });
    
    baseAmount = componentsBase;
    details.push(`Base Monthly Components: ₹${baseAmount}`);

    if (isThresholdApplied) {
      monthAbsences.forEach(abs => {
        const start = new Date(Math.max(new Date(abs.startDate).getTime(), monthStart.getTime()));
        const end = new Date(Math.min(new Date(abs.endDate).getTime(), monthEnd.getTime()));
        const count = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        
        let dailyDeductionTotal = 0;
        const missed = abs.missedDuties || {};
        
        staffComponents.forEach(comp => {
          if (missed[comp.id]) {
            dailyDeductionTotal += (comp.monthlyRate / PAYROLL_MONTH_DAYS);
          }
        });
        
        deductions += dailyDeductionTotal * count;
      });
      details.push(`Deduction Applied: ₹${deductions.toFixed(0)} based on daily rates (/30) for ${totalLeaveDays} leave days`);
    } else {
      details.push(`Leaves: ${totalLeaveDays} days (Threshold ${LEAVE_THRESHOLD} not met, NO deduction)`);
    }
  } else {
    baseAmount = config.monthlySalary || 0;
    details.push(`Fixed Monthly Base: ₹${baseAmount}`);
    
    if (isThresholdApplied) {
      const perDayRate = baseAmount / PAYROLL_MONTH_DAYS;
      deductions = totalLeaveDays * perDayRate;
      details.push(`Per-day rate (Base/30): ₹${perDayRate.toFixed(2)}`);
      details.push(`Total Deduction: ${totalLeaveDays} days × ₹${perDayRate.toFixed(2)} = ₹${deductions.toFixed(0)}`);
    } else {
      details.push(`Leaves: ${totalLeaveDays} days (Threshold ${LEAVE_THRESHOLD} not met, NO deduction)`);
    }
  }

  const extraEarnings = monthExtra.reduce((acc, curr) => acc + curr.amount, 0);
  if (extraEarnings > 0) {
    details.push(`Extra Work Earnings: ₹${extraEarnings} (${monthExtra.length} recorded visits)`);
  }

  const finalPayable = Math.max(0, baseAmount - deductions + extraEarnings);

  return {
    staffName: staff.name,
    monthYear: `${month + 1}/${year}`,
    totalDays: actualDaysInMonth,
    leaveDays: totalLeaveDays,
    isThresholdApplied,
    baseAmount,
    deductions,
    extraEarnings,
    finalPayable,
    details
  };
};
