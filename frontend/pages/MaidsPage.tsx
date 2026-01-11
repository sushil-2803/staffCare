
import React, { useState, useEffect } from 'react';
import { mockDb } from '../services/mockDb';
import { Staff, SalaryConfig, StaffType } from '../types';
import { User, Settings, Info, Plus, Trash2, Edit2, X } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';

const MaidsPage: React.FC = () => {
  const [maids, setMaids] = useState<Staff[]>([]);
  const [configs, setConfigs] = useState<SalaryConfig[]>([]);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [type, setType] = useState<StaffType>(StaffType.COMPONENT_BASED);
  const [mealRate, setMealRate] = useState('4500');
  const [utensilsRate, setUtensilsRate] = useState('1500');
  const [breakfastRate, setBreakfastRate] = useState('3000');
  const [monthlySalary, setMonthlySalary] = useState('6000');

  useEffect(() => {
    refresh();
  }, []);

  const refresh = () => {
    setMaids(mockDb.getStaff());
    setConfigs(mockDb.getConfigs());
  };

  const handleOpenAdd = () => {
    setEditingStaffId(null);
    resetForm();
    setIsFormOpen(true);
  };

  const handleOpenEdit = (maid: Staff) => {
    const config = configs.find(c => c.staffId === maid.id);
    setEditingStaffId(maid.id);
    setName(maid.name);
    setType(maid.type);
    
    // Fix: Access rates through components instead of non-existent 'rates' property
    const getRate = (name: string) => config?.components?.find(c => c.name === name)?.monthlyRate || 0;
    setMealRate(getRate('Meal').toString());
    setUtensilsRate(getRate('Utensils').toString());
    setBreakfastRate(getRate('Breakfast').toString());
    setMonthlySalary(config?.monthlySalary?.toString() || '0');
    setIsFormOpen(true);
  };

  const resetForm = () => {
    setName('');
    setType(StaffType.COMPONENT_BASED);
    setMealRate('4500');
    setUtensilsRate('1500');
    setBreakfastRate('3000');
    setMonthlySalary('6000');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const staffData = { name, type };
    // Fix: Construct configData to match the SalaryConfig interface structure with 'components' array
    const configData: Omit<SalaryConfig, 'staffId'> = {
      components: type === StaffType.COMPONENT_BASED ? [
        { id: 'c1', name: 'Meal', monthlyRate: Number(mealRate) },
        { id: 'c2', name: 'Utensils', monthlyRate: Number(utensilsRate) },
        { id: 'c3', name: 'Breakfast', monthlyRate: Number(breakfastRate) }
      ] : [],
      monthlySalary: type === StaffType.FIXED ? Number(monthlySalary) : undefined
    };

    if (editingStaffId) {
      mockDb.updateStaff(editingStaffId, staffData, configData as SalaryConfig);
    } else {
      mockDb.addStaff(staffData, configData as SalaryConfig);
    }

    setIsFormOpen(false);
    refresh();
  };

  const handleDelete = () => {
    if (deleteTarget) {
      mockDb.deleteStaff(deleteTarget);
      setDeleteTarget(null);
      refresh();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Staff Management</h1>
          <p className="text-slate-500">Configure roles and monthly rates for your household help.</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-emerald-200 flex items-center justify-center space-x-2 transition-all"
        >
          <Plus size={20} />
          <span>Add New Staff</span>
        </button>
      </div>

      {isFormOpen && (
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-200 animate-in slide-in-from-top-4 duration-300">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-900">{editingStaffId ? 'Edit Staff Details' : 'Register New Staff'}</h2>
            <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Full Name</label>
                <input 
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Maria Thompson"
                  className="w-full bg-white border border-slate-200 p-4 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Salary Calculation Type</label>
                <select 
                  value={type}
                  onChange={(e) => setType(e.target.value as StaffType)}
                  className="w-full bg-white border border-slate-200 p-4 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm"
                >
                  <option value={StaffType.COMPONENT_BASED}>Component Based (Monthly per duty)</option>
                  <option value={StaffType.FIXED}>Fixed Salary (Monthly Total)</option>
                </select>
              </div>
            </div>

            {type === StaffType.COMPONENT_BASED ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Meal Monthly Rate (₹)</label>
                  <input type="number" value={mealRate} onChange={e => setMealRate(e.target.value)} className="w-full p-3 rounded-lg border border-slate-200 bg-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Utensils Monthly Rate (₹)</label>
                  <input type="number" value={utensilsRate} onChange={e => setUtensilsRate(e.target.value)} className="w-full p-3 rounded-lg border border-slate-200 bg-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Breakfast Monthly Rate (₹)</label>
                  <input type="number" value={breakfastRate} onChange={e => setBreakfastRate(e.target.value)} className="w-full p-3 rounded-lg border border-slate-200 bg-white" />
                </div>
              </div>
            ) : (
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                <label className="text-sm font-bold text-slate-700">Monthly Salary (₹)</label>
                <input type="number" value={monthlySalary} onChange={e => setMonthlySalary(e.target.value)} className="w-full p-4 rounded-xl border border-slate-200 bg-white" />
              </div>
            )}

            <button type="submit" className="w-full bg-slate-900 text-white p-4 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg">
              {editingStaffId ? 'Update Staff Member' : 'Save Staff Member'}
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {maids.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-400">No staff members found. Click "Add New Staff" to begin.</div>
        ) : maids.map(m => {
          const config = configs.find(c => c.staffId === m.id);
          return (
            <div key={m.id} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col group hover:border-emerald-200 transition-all">
              <div className="p-8 flex items-start justify-between bg-slate-50/50">
                <div className="flex items-center space-x-4">
                  <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 text-emerald-600">
                    <User size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{m.name}</h3>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{m.type.replace('_', ' ')}</span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleOpenEdit(m)}
                    className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                  >
                    <Edit2 size={20} />
                  </button>
                  <button 
                    onClick={() => setDeleteTarget(m.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>

              <div className="p-8 space-y-6 flex-1">
                {m.type === StaffType.COMPONENT_BASED ? (
                  <>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Meal (Mo)</p>
                        {/* Fix: Access rates through components instead of non-existent 'rates' property */}
                        <p className="text-lg font-bold text-slate-900">₹{config?.components?.find(c => c.name === 'Meal')?.monthlyRate || 0}</p>
                      </div>
                      <div className="text-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Utensils (Mo)</p>
                        {/* Fix: Access rates through components instead of non-existent 'rates' property */}
                        <p className="text-lg font-bold text-slate-900">₹{config?.components?.find(c => c.name === 'Utensils')?.monthlyRate || 0}</p>
                      </div>
                      <div className="text-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">B'fast (Mo)</p>
                        {/* Fix: Access rates through components instead of non-existent 'rates' property */}
                        <p className="text-lg font-bold text-slate-900">₹{config?.components?.find(c => c.name === 'Breakfast')?.monthlyRate || 0}</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="p-6 bg-slate-900 text-white rounded-3xl text-center shadow-xl shadow-slate-200">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Monthly Salary</p>
                    <p className="text-4xl font-black">₹{config?.monthlySalary?.toLocaleString()}</p>
                  </div>
                )}
                
                <div className="p-4 bg-blue-50 text-blue-700 rounded-2xl flex items-start space-x-3 text-sm">
                  <Info size={18} className="mt-0.5 flex-shrink-0" />
                  <p>{m.type === StaffType.COMPONENT_BASED 
                    ? "Calculates deductions based on Monthly Rate / 30 for missed components after 2 days of leave." 
                    : "Deducts full daily rate per leave day after 2 days of leave."}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmModal 
        isOpen={!!deleteTarget}
        title="Remove Staff Member"
        message="Are you sure you want to delete this staff member? This will also permanently remove all their attendance and extra work records."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default MaidsPage;
