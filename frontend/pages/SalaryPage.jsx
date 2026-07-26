import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { calculateSalary } from '../services/salaryService';
import { Download, ChevronRight, CheckCircle2, Calendar, Info, CreditCard, X, RotateCcw, AlertCircle } from 'lucide-react';

const SalaryPage = () => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentStaffId, setPaymentStaffId] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentNotes, setPaymentNotes] = useState('');
  const [paymentError, setPaymentError] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [staff, configs, absences, extra, expenditures, payments] = await Promise.all([
        apiService.getStaff(),
        apiService.getConfigs(),
        apiService.getAbsences(),
        apiService.getExtraWorks(),
        apiService.getExpenditures(),
        apiService.getSalaryPayments({ month: selectedMonth, year: selectedYear })
      ]);

      const results = staff.map(s => {
        const config = configs.find(c => c.staffId === s.id) || { components: [], monthlySalary: 0 };
        const salary = calculateSalary(s, config, absences, extra, expenditures, selectedMonth, selectedYear);
        const payment = payments.find(p => p.staffId === s.id);
        return { ...salary, payment };
      });

      setReports(results);
    } catch (err) {
      console.error("Error loading salary report data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedMonth, selectedYear]);

  const openPaymentForm = (report) => {
    setPaymentStaffId(report.staffId);
    setPaymentAmount(report.finalPayable.toFixed(0));
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setPaymentNotes('');
    setPaymentError('');
  };

  const closePaymentForm = () => {
    setPaymentStaffId(null);
    setPaymentError('');
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setPaymentError('');

    if (!paymentStaffId || !paymentAmount || !paymentDate) {
      setPaymentError('Please enter payment amount and date.');
      return;
    }

    try {
      await apiService.recordSalaryPayment({
        staffId: paymentStaffId,
        month: selectedMonth,
        year: selectedYear,
        amount: Number(paymentAmount),
        paidOn: paymentDate,
        notes: paymentNotes
      });
      closePaymentForm();
      loadData();
    } catch (err) {
      setPaymentError(err.message);
    }
  };

  const handleRemovePayment = async (paymentId) => {
    try {
      await apiService.deleteSalaryPayment(paymentId);
      loadData();
    } catch (err) {
      console.error("Error removing salary payment:", err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Salary Report</h1>
          <p className="text-slate-500">Grace period: 2 paid leaves. Optional no-leave bonus adds 2 extra paid days for eligible staff.</p>
        </div>
        
        <div className="flex items-center space-x-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
          <select 
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="bg-transparent px-4 py-2 font-bold text-slate-700 outline-none"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
            ))}
          </select>
          <select 
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-transparent px-4 py-2 font-bold text-slate-700 outline-none"
          >
            {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 font-medium animate-pulse">Calculating payroll...</div>
      ) : (
        <div className="space-y-6">
          {reports.map((report, idx) => (
            <div key={idx} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center space-x-4">
                  <div className={`p-4 rounded-2xl ${report.isThresholdApplied ? 'bg-orange-50 text-orange-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    {report.isThresholdApplied ? <Calendar size={32} /> : <CheckCircle2 size={32} />}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{report.staffName}</h3>
                    <div className="flex items-center space-x-2 text-sm">
                      <span className="text-slate-500">Leaves: {report.leaveDays} days</span>
                      <span className={`font-bold ${report.isThresholdApplied ? 'text-orange-600' : 'text-emerald-600'}`}>
                        {report.presentDays} Paid Days
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Final Payable</p>
                  <p className="text-4xl font-black text-slate-900">₹{report.finalPayable.toFixed(0)}</p>
                  {report.payment ? (
                    <div className="mt-3 flex flex-col items-end gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-100">
                        <CheckCircle2 size={14} />
                        Paid ₹{report.payment.amount} on {new Date(report.payment.paidOn).toLocaleDateString('en-GB').split('/').join('-')}
                      </span>
                      <button
                        onClick={() => handleRemovePayment(report.payment.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-red-600"
                      >
                        <RotateCcw size={14} />
                        <span>Mark unpaid</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => openPaymentForm(report)}
                      className="mt-3 inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition-all"
                    >
                      <CreditCard size={16} />
                      <span>Record Payment</span>
                    </button>
                  )}
                </div>
              </div>

              {paymentStaffId === report.staffId && (
                <form onSubmit={handleRecordPayment} className="p-6 bg-emerald-50 border-b border-emerald-100 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-emerald-900">Record Payment for {report.staffName}</h4>
                    <button type="button" onClick={closePaymentForm} className="text-emerald-700 hover:text-emerald-900">
                      <X size={20} />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-emerald-800 uppercase">Amount (₹)</label>
                      <input
                        type="number"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        className="w-full bg-white border border-emerald-100 p-3 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-emerald-800 uppercase">Paid On</label>
                      <input
                        type="date"
                        value={paymentDate}
                        onChange={(e) => setPaymentDate(e.target.value)}
                        className="w-full bg-white border border-emerald-100 p-3 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-emerald-800 uppercase">Notes</label>
                      <input
                        type="text"
                        value={paymentNotes}
                        onChange={(e) => setPaymentNotes(e.target.value)}
                        placeholder="Cash, UPI, bank transfer"
                        className="w-full bg-white border border-emerald-100 p-3 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                  {paymentError && (
                    <p className="text-red-600 text-sm font-bold bg-red-50 p-3 rounded-xl border border-red-100 flex items-center gap-2">
                      <AlertCircle size={18} />
                      <span>{paymentError}</span>
                    </p>
                  )}
                  <div className="flex gap-3">
                    <button type="submit" className="bg-slate-900 text-white px-5 py-3 rounded-xl font-bold">Save Payment</button>
                    <button type="button" onClick={closePaymentForm} className="bg-white text-slate-600 px-5 py-3 rounded-xl font-bold border border-emerald-100">Cancel</button>
                  </div>
                </form>
              )}

              <div className="p-8 bg-slate-50/50">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-bold text-slate-900 flex items-center">
                    Calculation Breakdown
                    <ChevronRight size={16} className="ml-1 text-slate-400" />
                  </h4>
                  {report.isThresholdApplied && (
                     <div className="flex items-center space-x-1 text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded-lg border border-orange-100">
                      <Info size={12} />
                      <span>Deduction Active ( &gt; 2 leaves)</span>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Monthly Full Rate (30 Days)</span>
                      <span className="font-medium text-slate-900">₹{report.baseAmount}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Deductions (Absences)</span>
                      <span className={`font-bold ${report.deductions > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                        -₹{report.deductions.toFixed(0)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm border-t border-slate-200 pt-2">
                      <span className="text-slate-700 font-bold">Earned Salary</span>
                      <span className="font-bold text-slate-900">₹{(report.baseAmount - report.deductions).toFixed(0)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Extra Earnings & Reimb.</span>
                      <span className="font-bold text-emerald-600">+₹{report.extraEarnings + report.expenditureReimbursement}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">No-Leave Bonus</span>
                      <span className={`font-bold ${report.noLeaveBonus > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
                        +₹{report.noLeaveBonus.toFixed(0)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="bg-white p-4 rounded-xl border border-slate-200">
                    <p className="text-xs font-bold text-slate-400 mb-2 uppercase">Payroll Formula Applied</p>
                    <p className="text-[10px] text-slate-500 mb-3 italic font-medium">
                      {report.isThresholdApplied 
                        ? "Monthly Rate / 30 × (30 - Leave Days)" 
                        : report.noLeaveBonus > 0
                          ? "Full Monthly Rate + 2 days salary (0 leaves)"
                          : "Full Monthly Rate (Leaves ≤ 2 days)"}
                    </p>
                    <ul className="space-y-1">
                      {report.details.map((d, i) => (
                        <li key={i} className="text-[10px] text-slate-600 flex items-start">
                          <span className="mr-2 text-emerald-500">•</span>
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="flex justify-center pt-8">
        <button className="flex items-center space-x-3 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 shadow-xl transition-all">
          <Download size={20} />
          <span>Download PDF Report</span>
        </button>
      </div>
    </div>
  );
};

export default SalaryPage;
