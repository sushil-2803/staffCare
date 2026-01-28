
import { Staff, SalaryConfig, Absence, ExtraWork, Expenditure, StaffType, StaffComponent } from '../types';
import { INITIAL_STAFF, INITIAL_CONFIGS } from '../constants';

const STORAGE_KEY = 'staff_care_db_v4';

interface DB {
  staff: Staff[];
  configs: SalaryConfig[];
  absences: Absence[];
  extraWorks: ExtraWork[];
  expenditures: Expenditure[];
}

const getDB = (): DB => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    const initialDB: DB = {
      staff: INITIAL_STAFF as Staff[],
      configs: INITIAL_CONFIGS as SalaryConfig[],
      absences: [],
      extraWorks: [],
      expenditures: []
    };
    saveDB(initialDB);
    return initialDB;
  }
  return JSON.parse(data);
};

const saveDB = (db: DB) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
};

export const mockDb = {
  getStaff: () => getDB().staff,
  getConfigs: () => getDB().configs,
  getAbsences: (staffId?: string) => {
    const absences = getDB().absences;
    return staffId ? absences.filter(a => a.staffId === staffId) : absences;
  },
  getExtraWorks: (staffId?: string) => {
    const extra = getDB().extraWorks;
    return staffId ? extra.filter(e => e.staffId === staffId) : extra;
  },
  getExpenditures: (staffId?: string) => {
    const expenditures = getDB().expenditures;
    return staffId ? expenditures.filter(e => e.staffId === staffId) : expenditures;
  },
  
  // Staff Management
  addStaff: (staff: Omit<Staff, 'id'>, config: Omit<SalaryConfig, 'staffId'>) => {
    const db = getDB();
    const id = Math.random().toString(36).substr(2, 9);
    const newStaff = { ...staff, id };
    db.staff.push(newStaff);
    db.configs.push({ ...config, staffId: id } as SalaryConfig);
    saveDB(db);
    return newStaff;
  },

  updateStaff: (id: string, staffUpdates: Partial<Staff>, configUpdates: Partial<SalaryConfig>) => {
    const db = getDB();
    db.staff = db.staff.map(s => s.id === id ? { ...s, ...staffUpdates } : s);
    db.configs = db.configs.map(c => c.staffId === id ? { ...c, ...configUpdates } : c);
    saveDB(db);
  },

  deleteStaff: (id: string) => {
    const db = getDB();
    db.staff = db.staff.filter(s => s.id !== id);
    db.configs = db.configs.filter(c => c.staffId !== id);
    db.absences = db.absences.filter(a => a.staffId !== id);
    db.extraWorks = db.extraWorks.filter(e => e.staffId !== id);
    db.expenditures = db.expenditures.filter(e => e.staffId !== id);
    saveDB(db);
  },

  // Absence Management
  addAbsence: (absence: Omit<Absence, 'id'>) => {
    const db = getDB();
    const newAbsence = { ...absence, id: Math.random().toString(36).substr(2, 9) };
    
    const existing = db.absences.filter(a => a.staffId === absence.staffId);
    const start = new Date(absence.startDate);
    const end = new Date(absence.endDate);

    const hasOverlap = existing.some(e => {
      const eStart = new Date(e.startDate);
      const eEnd = new Date(e.endDate);
      return (start <= eEnd && end >= eStart);
    });

    if (hasOverlap) throw new Error("Absence dates overlap with existing records.");

    db.absences.push(newAbsence);
    saveDB(db);
    return newAbsence;
  },

  deleteAbsence: (id: string) => {
    const db = getDB();
    db.absences = db.absences.filter(a => a.id !== id);
    saveDB(db);
  },

  // Extra Work Management
  addExtraWork: (work: Omit<ExtraWork, 'id'>) => {
    const db = getDB();
    const newWork = { ...work, id: Math.random().toString(36).substr(2, 9) };
    db.extraWorks.push(newWork);
    saveDB(db);
    return newWork;
  },

  deleteExtraWork: (id: string) => {
    const db = getDB();
    db.extraWorks = db.extraWorks.filter(e => e.id !== id);
    saveDB(db);
  },

  // Expenditure Management
  addExpenditure: (exp: Omit<Expenditure, 'id'>) => {
    const db = getDB();
    const newExp = { ...exp, id: Math.random().toString(36).substr(2, 9) };
    db.expenditures.push(newExp);
    saveDB(db);
    return newExp;
  },

  deleteExpenditure: (id: string) => {
    const db = getDB();
    db.expenditures = db.expenditures.filter(e => e.id !== id);
    saveDB(db);
  }
};
