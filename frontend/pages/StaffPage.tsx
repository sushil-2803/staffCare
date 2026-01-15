
import React, { useState, useEffect } from 'react';
import { mockDb } from '../services/mockDb';
import { Staff, SalaryConfig, StaffType, StaffComponent } from '../types';
import { User, Info, Plus, Trash2, Edit2, X, PlusCircle } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';

const StaffPage: React.FC = () => {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [configs, setConfigs] = useState<SalaryConfig[]>([]);
  
  // UI State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [type, setType] = useState<StaffType>(StaffType.COMPONENT_BASED);
  const [staffComponents, setStaffComponents] = useState<StaffComponent[]>([]);
  const [monthlySalary, setMonthlySalary] = useState('6000');

  useEffect(() => {
    refresh();
  }, []);

  const refresh = () => {
    setStaff(mockDb.getStaff());
    setConfigs(mockDb.getConfigs());
  };

  const handleOpenAdd = () => {
    setEditingStaffId(null);
    resetForm();
    setIsFormOpen(true);
  };

  const handleOpenEdit = (s: Staff) => {
    const config = configs.find(c => c.staffId === s.id);
    setEditingStaffId(s.id);
    setName(s.name);
    setType(s.type);
    setStaffComponents(config?.components || []);
    setMonthlySalary(config?.monthlySalary?.toString() || '0');
    setIsFormOpen(true);
  };

  const resetForm = () => {
    setName('');
    setType(StaffType.COMPONENT_BASED);
    setStaffComponents([
      { id: 'c1', name: 'Meal', monthlyRate: 0 },
      { id: 'c2', name: 'Utensils', monthlyRate: 0 },
      { id: 'c3', name: 'Breakfast', monthlyRate: 0 }
    ]);
    setMonthlySalary('6000');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const staffData = { name, type };
    const configData: Omit<SalaryConfig, 'staffId'> = { 
      components: type === StaffType.COMPONENT_BASED ? staffComponents : [], 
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

  const handleDeleteStaff = () => {
    if (deleteTarget) {
      mockDb.deleteStaff(deleteTarget);
      setDeleteTarget(null);
      refresh();
    }
  };

  const addComponentRow = () => {
    const newComp: StaffComponent = {
      id: 'comp_' + Math.random().toString(36).substr(2, 9),
      name: '',
      monthlyRate: 0
    };
    setStaffComponents([...staffComponents, newComp]);
  };

  const updateComponentRow = (id: string, field: keyof StaffComponent, value: any) => {
    setStaffComponents(staffComponents.map(c => 
      c.id === id ? { ...c, [field]: value } : c
    ));
  };

  const removeComponentRow = (id: string) => {
    setStaffComponents(staffComponents.filter(c => c.id !== id));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Staff Management</h1>
          <p className="text-slate-500">Configure roles and monthly rates for your house staff.</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-emerald-200 flex items-center justify-center space-x-2 transition-all"
        >
          <Plus size={20} />
          <span>Add Staff Member</span>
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
                  <option value={StaffType.COMPONENT_BASED}>Component Based (Multiple Duties)</option>
                  <option value={StaffType.FIXED}>Fixed Salary (Monthly Total)</option>
                </select>
              </div>
            </div>

            {type === StaffType.COMPONENT_BASED ? (
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Duty Components</label>
                  <button 
                    type="button" 
                    onClick={addComponentRow}
                    className="flex items-center space-x-1 text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-white border border-emerald-100 px-3 py-1.5 rounded-lg shadow-sm"
                  >
                    <PlusCircle size={14} />
                    <span>Add New Duty</span>
                  </button>
                </div>
                
                <div className="space-y-3">
                  {staffComponents.length === 0 ? (
                    <p className="text-sm text-slate-400 text-center py-4 italic">No duties added. Click "Add New Duty" to define components.</p>
                  ) : (
                    <div className="space-y-3">
                      {staffComponents.map((comp) => (
                        <div key={comp.id} className="flex gap-3 items-end animate-in fade-in duration-200">
                          <div className="flex-1 space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">Duty Name</label>
                            <input 
                              type="text" 
                              required
                              value={comp.name} 
                              placeholder="e.g. Car Cleaning"
                              onChange={e => updateComponentRow(comp.id, 'name', e.target.value)} 
                              className="w-full p-3 rounded-xl border border-slate-200 bg-white shadow-sm outline-none focus:ring-2 focus:ring-emerald-500" 
                            />
                          </div>
                          <div className="w-32 space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">Monthly Rate</label>
                            <input 
                              type="number" 
                              required
                              value={comp.monthlyRate} 
                              onChange={e => updateComponentRow(comp.id, 'monthlyRate', Number(e.target.value))} 
                              className="w-full p-3 rounded-xl border border-slate-200 bg-white shadow-sm outline-none focus:ring-2 focus:ring-emerald-500" 
                            />
                          </div>
                          <button 
                            type="button"
                            onClick={() => removeComponentRow(comp.id)}
                            className="p-3 text-slate-300 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={20} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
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
        {staff.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-400 font-medium">No staff members found. Click "Add Staff Member" to begin.</div>
        ) : staff.map(s => {
          const config = configs.find(c => c.staffId === s.id);
          return (
            <div key={s.id} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col group hover:border-emerald-200 transition-all">
              <div className="p-8 flex items-start justify-between bg-slate-50/50">
                <div className="flex items-center space-x-4">
                  <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 text-emerald-600">
                    <User size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{s.name}</h3>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{s.type.replace('_', ' ')}</span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleOpenEdit(s)}
                    className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                  >
                    <Edit2 size={20} />
                  </button>
                  <button 
                    onClick={() => setDeleteTarget(s.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>

              <div className="p-8 space-y-6 flex-1">
                {s.type === StaffType.COMPONENT_BASED ? (
                  <div className="grid grid-cols-2 gap-4">
                    {config?.components?.map(c => (
                      <div key={c.id} className="text-center p-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{c.name}</p>
                        <p className="text-base font-bold text-slate-900">₹{c.monthlyRate}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 bg-slate-900 text-white rounded-3xl text-center shadow-xl shadow-slate-200">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Monthly Salary</p>
                    <p className="text-4xl font-black">₹{config?.monthlySalary?.toLocaleString()}</p>
                  </div>
                )}
                
                <div className="p-4 bg-blue-50 text-blue-700 rounded-2xl flex items-start space-x-3 text-sm">
                  <Info size={18} className="mt-0.5 flex-shrink-0" />
                  <p>{s.type === StaffType.COMPONENT_BASED 
                    ? "Base monthly is the sum of rates for specific assigned duties. Deductions are calculated via Duty Rate / 30 for missed duties." 
                    : "Daily rate is fixed at Base Salary / 30. Deducts daily rate per leave day after 2 days of leave."}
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
        onConfirm={handleDeleteStaff}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default StaffPage;
