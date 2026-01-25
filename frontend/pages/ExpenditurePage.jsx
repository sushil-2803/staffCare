import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { ReceiptText, PlusCircle, Trash2, X, AlertCircle } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';

const ExpenditurePage = () => {
  const [staff, setStaff] = useState([]);
  const [expenditures, setExpenditures] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [staffId, setStaffId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    refresh();
  }, []);

  const refresh = async () => {
    try {
      setLoading(true);
      const [staffList, expendituresList] = await Promise.all([
        apiService.getStaff(),
        apiService.getExpenditures()
      ]);
      setStaff(staffList);
      setExpenditures(expendituresList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (err) {
      console.error("Error refreshing expenditures data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!staffId || !date || !amount || !description) {
      setError("Please fill all required fields.");
      return;
    }

    try {
      await apiService.addExpenditure({
        staffId,
        date,
        description,
        amount: Number(amount)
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
    setAmount('');
    setDescription('');
  };

  const handleDelete = async () => {
    if (deleteTarget) {
      try {
        await apiService.deleteExpenditure(deleteTarget);
        setDeleteTarget(null);
        refresh();
      } catch (err) {
        console.error("Error deleting expenditure record:", err);
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Expenditures</h1>
          <p className="text-slate-500">Track reimbursements for staff purchases.</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-emerald-200 flex items-center space-x-2 transition-all"
        >
          {isAdding ? <X size={20} /> : <ReceiptText size={20} />}
          <span>{isAdding ? 'Close Form' : 'Add Expenditure'}</span>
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
                <label className="text-sm font-bold text-slate-700">Date</label>
                <input 
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-4 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Amount (₹)</label>
                <input 
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-white border border-slate-200 p-4 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Description / Items Purchased</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Bought cleaning supplies, groceries, kitchen towels"
                className="w-full bg-white border border-slate-200 p-4 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm h-24"
              />
            </div>

            {error && <p className="text-red-600 text-sm font-bold bg-red-50 p-4 rounded-xl border border-red-100 flex items-center space-x-2">
              <AlertCircle size={18} />
              <span>{error}</span>
            </p>}
            
            <div className="flex space-x-4">
              <button type="submit" className="flex-1 bg-slate-900 text-white p-4 rounded-xl font-bold shadow-lg">Save Record</button>
              <button type="button" onClick={() => setIsAdding(false)} className="px-8 py-4 bg-slate-100 text-slate-600 font-bold rounded-xl">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-slate-400 font-medium animate-pulse">Loading expenditure records...</div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 font-bold text-slate-600">Staff</th>
                <th className="px-6 py-4 font-bold text-slate-600">Date</th>
                <th className="px-6 py-4 font-bold text-slate-600">Description</th>
                <th className="px-6 py-4 font-bold text-slate-600">Amount</th>
                <th className="px-6 py-4 font-bold text-slate-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {expenditures.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-medium">No expenditure records found.</td>
                </tr>
              ) : expenditures.map(e => {
                const s = staff.find(item => item.id === e.staffId);
                return (
                  <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900">{s?.name}</td>
                    <td className="px-6 py-4 text-slate-600 text-sm">{new Date(e.date).toLocaleDateString('en-GB').split('/').join('-')}</td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-700 font-medium max-w-md">{e.description}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-black text-slate-900">₹{e.amount}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setDeleteTarget(e.id)}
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
      )}

      <ConfirmModal 
        isOpen={!!deleteTarget}
        title="Delete Record"
        message="Are you sure you want to delete this expenditure record? This amount will no longer be reimbursed in the staff salary."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default ExpenditurePage;
