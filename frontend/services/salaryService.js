import { LEAVE_THRESHOLD, StaffType } from '../constants';

const PAYROLL_MONTH_DAYS = 30;

/**
 * Normalizes a date to a comparable numeric value (YYYYMMDD) to avoid timezone issues.
 */
const getNormalizedDay = (date) => {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
};

/**
 * Normalizes a date string to a comparable numeric value (YYYYMMDD).
 */
const getNormalizedDayFromStr = (dateStr) => {
  const d = new Date(dateStr);
  return getNormalizedDay(d);
};

export const calculateSalary = (
  staff,
  config,
  absences,
  extraWorks,
  expenditures,
  month, // 0-indexed
  year
) => {
  const noLeaveBonusEnabled = Boolean(config.noLeaveBonusEnabled);
  // Every month is strictly 30 days for payroll
  const checkDays = [];
  for (let i = 1; i <= PAYROLL_MONTH_DAYS; i++) {
    const date = new Date(year, month, i);
    checkDays.push(getNormalizedDay(date));
  }

  const monthExtra = extraWorks.filter(e => {
    if (e.staffId !== staff.id) return false;
    const date = new Date(e.date);
    return date.getMonth() === month && date.getFullYear() === year;
  });

  const monthExpenditures = expenditures.filter(e => {
    if (e.staffId !== staff.id) return false;
    const date = new Date(e.date);
    return date.getMonth() === month && date.getFullYear() === year;
  });

  // 1. Identify which of the 30 standardized days were leave days
  const leaveDaysSet = new Set();
  const missedDutiesPerDay = new Map();

  absences.filter(a => a.staffId === staff.id).forEach(abs => {
    const startNum = getNormalizedDayFromStr(abs.startDate);
    const endNum = getNormalizedDayFromStr(abs.endDate);
    
    checkDays.forEach(dayNum => {
      if (dayNum >= startNum && dayNum <= endNum) {
        leaveDaysSet.add(dayNum);
        
        if (staff.type === StaffType.COMPONENT_BASED && abs.missedDuties) {
          if (!missedDutiesPerDay.has(dayNum)) {
            missedDutiesPerDay.set(dayNum, new Set());
          }
          const dailyMissed = missedDutiesPerDay.get(dayNum);
          
          // Map MissedDuties (which can be a Map or object)
          // If it's a Map (from mongoose), it has a .forEach or can be converted.
          // In vanilla JS, we can check if abs.missedDuties is a Map or a plain object.
          const dutiesEntries = abs.missedDuties instanceof Map 
            ? Array.from(abs.missedDuties.entries())
            : Object.entries(abs.missedDuties);

          dutiesEntries.forEach(([dutyId, isMissed]) => {
            if (isMissed) dailyMissed.add(dutyId);
          });
        }
      }
    });
  });

  const totalLeaveDays = leaveDaysSet.size;
  // Threshold rule: If leaves <= 2, pay for 30 days. If leaves > 2, pay for (30 - leaves) days.
  const isThresholdApplied = totalLeaveDays > LEAVE_THRESHOLD;

  let totalPayableFromBase = 0;
  let deductions = 0;
  let baseAmount = 0;
  const details = [];
  
  details.push(`Standard Payroll Month: 30 days`);
  details.push(`Unique Leave Days (1-30): ${totalLeaveDays}`);

  if (!isThresholdApplied) {
    details.push(`Grace Period: Leaves (${totalLeaveDays}) <= ${LEAVE_THRESHOLD}. Full 30-day pay.`);
  } else {
    details.push(`Deduction: Leaves (${totalLeaveDays}) > ${LEAVE_THRESHOLD}. Paying per present day.`);
  }

  if (staff.type === StaffType.COMPONENT_BASED) {
    const staffComponents = config.components || [];
    let totalBase = 0;
    
    staffComponents.forEach(comp => {
      totalBase += comp.monthlyRate;
      const dailyRate = comp.monthlyRate / PAYROLL_MONTH_DAYS;
      
      let compLeaves = 0;
      if (isThresholdApplied) {
        checkDays.forEach(dayNum => {
          if (missedDutiesPerDay.get(dayNum)?.has(comp.id)) {
            compLeaves++;
          }
        });
      }

      const presentDays = PAYROLL_MONTH_DAYS - compLeaves;
      const componentPay = presentDays * dailyRate;
      const componentDeduction = compLeaves * dailyRate;
      
      totalPayableFromBase += componentPay;
      deductions += componentDeduction;
      
      if (compLeaves > 0) {
        details.push(`${comp.name}: ${presentDays} present days. Pay: ₹${componentPay.toFixed(0)} (-₹${componentDeduction.toFixed(0)})`);
      } else {
        details.push(`${comp.name}: Full pay (30/30). Pay: ₹${comp.monthlyRate}`);
      }
    });
    
    baseAmount = totalBase;
  } else {
    baseAmount = config.monthlySalary || 0;
    const leaveCount = isThresholdApplied ? totalLeaveDays : 0;
    const presentDays = PAYROLL_MONTH_DAYS - leaveCount;
    const dailyRate = baseAmount / PAYROLL_MONTH_DAYS;
    
    totalPayableFromBase = presentDays * dailyRate;
    deductions = leaveCount * dailyRate;
    
    details.push(`Present: ${presentDays} / 30 days`);
    details.push(`Daily Rate: ₹${dailyRate.toFixed(2)}`);
    details.push(`Pay: ${presentDays} days × ₹${dailyRate.toFixed(2)} = ₹${totalPayableFromBase.toFixed(0)}`);
  }

  const extraEarnings = monthExtra.reduce((acc, curr) => acc + curr.amount, 0);
  if (extraEarnings > 0) {
    details.push(`Extra Work: +₹${extraEarnings}`);
  }

  const expenditureReimbursement = monthExpenditures.reduce((acc, curr) => acc + curr.amount, 0);
  if (expenditureReimbursement > 0) {
    details.push(`Expenditures: +₹${expenditureReimbursement}`);
  }

  const noLeaveBonus = noLeaveBonusEnabled && totalLeaveDays === 0 ? (baseAmount / PAYROLL_MONTH_DAYS) * 2 : 0;
  if (noLeaveBonus > 0) {
    details.push(`No-leave bonus: +2 days salary = ₹${noLeaveBonus.toFixed(0)}`);
  } else if (noLeaveBonusEnabled) {
    details.push(`No-leave bonus enabled, but not applied because leave days are ${totalLeaveDays}.`);
  }

  const finalPayable = Math.max(0, totalPayableFromBase + extraEarnings + expenditureReimbursement + noLeaveBonus);
  const displayPresentDays = PAYROLL_MONTH_DAYS - (isThresholdApplied ? totalLeaveDays : 0);

  return {
    staffId: staff.id,
    staffName: staff.name,
    monthYear: `${String(month + 1).padStart(2, '0')}-${year}`,
    totalDays: PAYROLL_MONTH_DAYS,
    leaveDays: totalLeaveDays,
    presentDays: displayPresentDays,
    isThresholdApplied,
    baseAmount,
    deductions,
    extraEarnings,
    expenditureReimbursement,
    noLeaveBonusEnabled,
    noLeaveBonus,
    finalPayable,
    details
  };
};
