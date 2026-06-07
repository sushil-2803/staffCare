export const APP_NAME = "StaffCare";
export const LEAVE_THRESHOLD = 2;

export const StaffType = {
  COMPONENT_BASED: 'COMPONENT_BASED',
  FIXED: 'FIXED'
};

export const ExtraWorkType = {
  EVENING_VISIT: 'EVENING_VISIT'
};

export const INITIAL_STAFF = [
  { id: '1', name: 'Staff 1 (Cook)', type: 'COMPONENT_BASED' },
  { id: '2', name: 'Staff 2 (Cleaner)', type: 'FIXED' }
];

export const INITIAL_CONFIGS = [
  {
    staffId: '1',
    noLeaveBonusEnabled: false,
    components: [
      { id: 'c1', name: 'Meal', monthlyRate: 4500 },
      { id: 'c2', name: 'Utensils', monthlyRate: 1500 },
      { id: 'c3', name: 'Breakfast', monthlyRate: 3000 }
    ]
  },
  {
    staffId: '2',
    noLeaveBonusEnabled: false,
    monthlySalary: 6000,
    components: []
  }
];
