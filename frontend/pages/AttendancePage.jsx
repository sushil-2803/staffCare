import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { apiService } from '../services/apiService';
import { StaffType } from '../constants';
import { Trash2, Plus, Info, X, MessageSquareText } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';

const AttendancePage = () => {
  const location = useLocation();
  const [staff, setStaff] = useState([]);
  const [absences, setAbsences] = useState([]);
  const [configs, setConfigs] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Form State
  const [staffId, setStaffId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [comments, setComments] = useState('');
  const [missedDuties, setMissedDuties] = useState({});

  useEffect(() => {
    if (location.state?.autoAdd) {
      setIsAdding(true);
    }
  }, [location]);

  useEffect(() => {
    refresh();
  }, []);

  const refresh = async () => {
    try {
      setLoading(true);
      const [staffList, configsList, absencesList] = await Promise.all([
        apiService.getStaff(),
        apiService.getConfigs(),
        apiService.getAbsences()
      ]);
      setStaff(staffList);
      setConfigs(configsList);
      setAbsences(absencesList.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()));
    } catch (err) {
      console.error("Error refreshing absences data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (staffId) {
      const config = configs.find(c => c.staffId === staffId);
      if (config && config.components) {
        const initialMissed = {};
        config.components.forEach(c => initialMissed[c.id] = true);
        setMissedDuties(initialMissed);
      }
    }
  }, [staffId, configs]);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!staffId || !startDate || !endDate) {
      setError("Please fill all fields.");
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      setError("Start date must be before end date.");
      return;
    }

    try {
      const selectedStaff = staff.find(s => s.id === staffId);
      await apiService.addAbsence({
        staffId,
        startDate,
        endDate,
        comments,
        missedDuties: selectedStaff?.type === StaffType.COMPONENT_BASED ? missedDuties : undefined
      });
      setIsAdding(false);
      resetForm();
      refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setStaffId('');
    setStartDate('');
    setEndDate('');
    setComments('');
    setMissedDuties({});
  };

  const handleDelete = async () => {
    if (deleteTarget) {
      try {
        await apiService.deleteAbsence(deleteTarget);
        setDeleteTarget(null);
        refresh();
      } catch (err) {
        console.error("Error deleting absence record:", err);
      }
    }
  };

  const selectedStaffConfig = configs.find(c => c.staffId === staffId);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Absences</h1>
          <p className="text-slate-500">Record and track house staff leave periods.</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-emerald-200 transition-all"
        >
          {isAdding ? <X size={20} /> : <Plus size={20} />}
          <span>{isAdding ? 'Close Form' : 'Add Absence'}</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-8 rounded-3xl shadow-md border border-slate-200 animate-in fade-in slide-in-from-top-4 duration-300">
          <form onSubmit={handleAdd} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Select Staff</label>
                <select 
                  value={staffId}
                  onChange={(e) => setStaffId(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-4 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all shadow-sm"
                >
                  <option value="">-- Choose Staff --</option>
                  {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Start Date</label>
                  <input 
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-4 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all shadow-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">End Date</label>
                  <input 
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-4 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all shadow-sm"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Reason/Comments (Optional)</label>
              <textarea 
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="e.g. Family function, sick leave"
                className="w-full bg-white border border-slate-200 p-4 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all shadow-sm h-24"
              />
            </div>

            {selectedStaffConfig && selectedStaffConfig.components && selectedStaffConfig.components.length > 0 && (
              <div className="space-y-4 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center space-x-2 text-slate-700">
                  <Info size={16} />
                  <span className="text-sm font-bold">Missed Duties (for partial deduction)</span>
                </div>
                <div className="flex flex-wrap gap-6">
                  {selectedStaffConfig.components.map((comp) => (
                    <label key={comp.id} className="flex items-center space-x-3 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={missedDuties[comp.id] || false}
                        onChange={(e) => setMissedDuties(prev => ({ ...prev, [comp.id]: e.target.checked }))}
                        className="w-5 h-5 accent-emerald-600 rounded"
                      />
                      <span className="text-sm font-medium text-slate-600">{comp.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {error && <p className="text-red-600 text-sm font-medium bg-red-50 p-4 rounded-xl border border-red-100">{error}</p>}
            
            <button 
              type="submit"
              className="w-full bg-slate-900 text-white p-4 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg"
            >
              Save Record
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-slate-400 font-medium animate-pulse">Loading absence records...</div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-4 font-bold text-slate-600">Staff</th>
                  <th className="px-6 py-4 font-bold text-slate-600">Period</th>
                  <th className="px-6 py-4 font-bold text-slate-600">Days</th>
                  <th className="px-6 py-4 font-bold text-slate-600">Impact</th>
                  <th className="px-6 py-4 font-bold text-slate-600">Comments</th>
                  <th className="px-6 py-4 font-bold text-slate-600 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {absences.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-medium">No absence records found.</td>
                  </tr>
                ) : absences.map((abs) => {
                  const s = staff.find(item => item.id === abs.staffId);
                  const config = configs.find(c => c.staffId === abs.staffId);
                  const diff = Math.ceil((new Date(abs.endDate).getTime() - new Date(abs.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;
                  
                  // Handle potential Mongoose Map object for missedDuties
                  const duties = abs.missedDuties instanceof Map 
                    ? Object.fromEntries(abs.missedDuties)
                    : abs.missedDuties;

                  return (
                    <tr key={abs.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900">{s?.name}</td>
                      <td className="px-6 py-4 text-slate-600 text-xs font-medium">
                        {new Date(abs.startDate).toLocaleDateString('en-GB').split('/').join('-')} - {new Date(abs.endDate).toLocaleDateString('en-GB').split('/').join('-')}
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-[10px] font-bold uppercase">{diff} Days</span>
                      </td>
                      <td className="px-6 py-4">
                        {duties && Object.keys(duties).length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(duties).filter(([_, v]) => v).map(([k]) => {
                              const compName = config?.components?.find(c => c.id === k)?.name || k;
                              return (
                                <span key={k} className="text-[10px] bg-red-50 text-red-600 px-2 py-0.5 rounded-full font-bold uppercase">{compName}</span>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold uppercase">Full Leave</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {abs.comments ? (
                          <div className="flex items-start space-x-2 text-xs text-slate-500 max-w-xs italic">
                            <MessageSquareText size={14} className="mt-0.5 flex-shrink-0" />
                            <span>{abs.comments}</span>
                          </div>
                        ) : (
                          <span className="text-slate-300 text-xs">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => setDeleteTarget(abs.id)}
                          className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal 
        isOpen={!!deleteTarget}
        title="Delete Record"
        message="Are you sure you want to delete this absence record? This will affect the current month's salary calculations."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default AttendancePage;
