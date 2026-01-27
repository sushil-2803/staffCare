
import React, { useState, useEffect } from 'react';
import { mockDb } from '../services/mockDb';
import { calculateSalary } from '../services/salaryService';
import { SalaryBreakdown, Staff, SalaryConfig, Absence, ExtraWork } from '../types';
import { Download, ChevronRight, CheckCircle2, XCircle } from 'lucide-react';

const SalaryPage: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [reports, setReports] = useState<SalaryBreakdown[]>([]);

  useEffect(() => {
    const staff = mockDb.getStaff();
    const configs = mockDb.getConfigs();
    const absences = mockDb.getAbsences();
    const extra = mockDb.getExtraWorks();

    const results = staff.map(s => {
      const config = configs.find(c => c.staffId === s.id)!;
      return calculateSalary(s, config, absences, extra, selectedMonth, selectedYear);
    });

    setReports(results);
  }, [selectedMonth, selectedYear]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Salary Report</h1>
          <p className="text-slate-500">Monthly payroll breakdown for house staff.</p>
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
            {[2023, 2024, 2025].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-6">
        {reports.map((report, idx) => (
          <div key={idx} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center space-x-4">
                <div className={`p-4 rounded-2xl ${report.isThresholdApplied ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                  {report.isThresholdApplied ? <XCircle size={32} /> : <CheckCircle2 size={32} />}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{report.staffName}</h3>
                  <div className="flex items-center space-x-2 text-sm">
                    <span className="text-slate-500">Leaves taken:</span>
                    <span className={`font-bold ${report.isThresholdApplied ? 'text-red-600' : 'text-emerald-600'}`}>
                      {report.leaveDays} Days
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Final Payable</p>
                <p className="text-4xl font-black text-slate-900">₹{report.finalPayable.toFixed(0)}</p>
              </div>
            </div>

            <div className="p-8 bg-slate-50/50">
              <h4 className="text-sm font-bold text-slate-900 mb-4 flex items-center">
                Calculation Details
                <ChevronRight size={16} className="ml-1 text-slate-400" />
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Base Salary</span>
                    <span className="font-medium text-slate-900">₹{report.baseAmount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Total Deductions</span>
                    <span className="font-bold text-red-600">-₹{report.deductions.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Extra Work Earnings</span>
                    <span className="font-bold text-emerald-600">+₹{report.extraEarnings}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Expenditure Reimbursement</span>
                    <span className="font-bold text-blue-600">+₹{report.expenditureReimbursement}</span>
                  </div>
                </div>
                
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <p className="text-xs font-bold text-slate-400 mb-2 uppercase">Policy Remarks & Adjustments</p>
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
