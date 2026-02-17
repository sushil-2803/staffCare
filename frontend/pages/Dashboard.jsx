import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { calculateSalary } from '../services/salaryService';
import { TrendingUp, AlertTriangle, UserCheck } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [staff, configs, absences, extra, expenditures] = await Promise.all([
          apiService.getStaff(),
          apiService.getConfigs(),
          apiService.getAbsences(),
          apiService.getExtraWorks(),
          apiService.getExpenditures()
        ]);

        const results = staff.map(s => {
          const config = configs.find(c => c.staffId === s.id) || { components: [], monthlySalary: 0 };
          return calculateSalary(s, config, absences, extra, expenditures, currentMonth, currentYear);
        });

        setStats(results);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const totalPayable = stats.reduce((acc, curr) => acc + curr.finalPayable, 0);
  const totalLeaves = stats.reduce((acc, curr) => acc + curr.leaveDays, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500">Summary for {now.toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 font-medium animate-pulse">Loading dashboard...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
              <div className="flex items-center space-x-4">
                <div className="bg-emerald-100 p-3 rounded-2xl">
                  <TrendingUp className="text-emerald-600" size={24} />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Estimated Payroll</p>
                  <h3 className="text-2xl font-bold text-slate-900">₹{totalPayable.toLocaleString()}</h3>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
              <div className="flex items-center space-x-4">
                <div className="bg-orange-100 p-3 rounded-2xl">
                  <AlertTriangle className="text-orange-600" size={24} />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Absences</p>
                  <h3 className="text-2xl font-bold text-slate-900">{totalLeaves} Days</h3>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
              <div className="flex items-center space-x-4">
                <div className="bg-blue-100 p-3 rounded-2xl">
                  <UserCheck className="text-blue-600" size={24} />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Staff Count</p>
                  <h3 className="text-2xl font-bold text-slate-900">{stats.length} Members</h3>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-bold text-slate-900 mb-6">Staff Breakdown</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="pb-4 font-semibold text-slate-600">Staff Name</th>
                    <th className="pb-4 font-semibold text-slate-600">Leaves</th>
                    <th className="pb-4 font-semibold text-slate-600">Status</th>
                    <th className="pb-4 font-semibold text-slate-600 text-right">Est. Salary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {stats.map((s, idx) => (
                    <tr key={idx} className="group hover:bg-slate-50 transition-colors">
                      <td className="py-4 font-medium text-slate-900">{s.staffName}</td>
                      <td className="py-4 text-slate-600">{s.leaveDays} days</td>
                      <td className="py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                          s.isThresholdApplied 
                            ? 'bg-red-50 text-red-600' 
                            : 'bg-emerald-50 text-emerald-600'
                        }`}>
                          {s.isThresholdApplied ? 'Deduction Applied' : 'Full Pay (Grace)'}
                        </span>
                      </td>
                      <td className="py-4 text-right font-bold text-slate-900">₹{s.finalPayable.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
