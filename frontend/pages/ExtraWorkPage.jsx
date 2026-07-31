import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { apiService } from '../services/apiService';
import { ExtraWorkType } from '../constants';
import { PlusCircle, Trash2, Calendar, X, MessageSquareText } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';

const ExtraWorkPage = () => {
  const location = useLocation();
  const [staff, setStaff] = useState([]);
  const [extraWorks, setExtraWorks] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [staffId, setStaffId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState('500');
  const [comments, setComments] = useState('');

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
      const [staffList, extraWorksList] = await Promise.all([
        apiService.getStaff(),
        apiService.getExtraWorks()
      ]);
      setStaff(staffList);
      setExtraWorks(extraWorksList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (err) {
      console.error("Error refreshing extra work data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!staffId || !date || !amount) {
      setError("Fill all fields.");
      return;
    }

    try {
      await apiService.addExtraWork({
        staffId,
        date,
        type: ExtraWorkType.EVENING_VISIT,
        amount: Number(amount),
        comments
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
    setDate(new Date().toISOString().split('T')[0]);
    setAmount('500');
    setComments('');
  };

  const handleDelete = async () => {
    if (deleteTarget) {
      try {
        await apiService.deleteExtraWork(deleteTarget);
        setDeleteTarget(null);
        refresh();
      } catch (err) {
        console.error("Error deleting extra work log:", err);
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Extra Work</h1>
          <p className="text-slate-500">Log additional visits for house staff.</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-emerald-200 flex items-center space-x-2 transition-all"
        >
          {isAdding ? <X size={20} /> : <PlusCircle size={20} />}
          <span>{isAdding ? 'Close Form' : 'Record Visit'}</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-8 rounded-3xl shadow-md border border-slate-200 animate-in slide-in-from-top-4 duration-300">
          <form onSubmit={handleAdd} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Staff Member</label>
                <select 
                  value={staffId}
                  onChange={(e) => setStaffId(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-4 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm"
                >
                  <option value="">-- Select Staff --</option>
                  {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Date of Visit</label>
                <input 
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-4 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Pay Amount (₹)</label>
                <input 
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-4 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Comments / Notes</label>
              <textarea 
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="e.g. Extra deep clean, special guest preparation"
                className="w-full bg-white border border-slate-200 p-4 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm h-24"
              />
            </div>

            {error && <p className="text-red-600 text-sm font-bold">{error}</p>}
            
            <div className="flex space-x-4">
              <button type="submit" className="flex-1 bg-slate-900 text-white p-4 rounded-xl font-bold shadow-lg">Save Visit</button>
              <button type="button" onClick={() => setIsAdding(false)} className="px-8 py-4 bg-slate-100 text-slate-600 font-bold rounded-xl">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-slate-400 font-medium animate-pulse">Loading extra work records...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {extraWorks.length === 0 ? (
            <div className="col-span-full py-20 text-center text-slate-400">No extra work entries yet.</div>
          ) : extraWorks.map(e => {
            const s = staff.find(item => item.id === e.staffId);
            return (
              <div key={e.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-emerald-50 p-3 rounded-2xl">
                    <Calendar className="text-emerald-600" size={24} />
                  </div>
                  <button onClick={() => setDeleteTarget(e.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
                <h3 className="font-bold text-slate-900 mb-1">{s?.name}</h3>
                <p className="text-xs text-slate-500 mb-4">{new Date(e.date).toLocaleDateString('en-GB').split('/').join('-')}</p>
                
                <div className="flex-1">
                  {e.comments && (
                    <div className="bg-slate-50 p-3 rounded-xl flex items-start space-x-2 text-xs text-slate-600 mb-4 border border-slate-100">
                      <MessageSquareText size={14} className="mt-0.5 flex-shrink-0 text-slate-400" />
                      <span>{e.comments}</span>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Amount</span>
                  <span className="text-xl font-black text-slate-900">₹{e.amount}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal 
        isOpen={!!deleteTarget}
        title="Remove Record"
        message="Are you sure you want to delete this extra work record? This will reduce the payable salary for the staff member."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default ExtraWorkPage;
