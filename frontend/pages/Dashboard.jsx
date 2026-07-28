import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CreditCard, PlusCircle, ReceiptText, Users } from 'lucide-react';
import { apiService } from '../services/apiService';

const StatCard = ({ label, value, icon: Icon }) => (
  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
      </div>
      <div className="rounded-lg bg-emerald-50 p-3 text-emerald-700">
        <Icon size={24} />
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    staff: 0,
    absences: 0,
    extraWorks: 0,
    expenditures: 0,
    configs: 0
  });
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [staff, configs, absences, extraWorks, expenditures] = await Promise.all([
          apiService.getStaff(),
          apiService.getConfigs(),
          apiService.getAbsences(),
          apiService.getExtraWorks(),
          apiService.getExpenditures()
        ]);

        setStats({
          staff: staff.length,
          configs: configs.length,
          absences: absences.length,
          extraWorks: extraWorks.length,
          expenditures: expenditures.length
        });
      } catch (err) {
        setError(err.message);
      }
    };

    loadStats();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-slate-500">Quick view of staff records and monthly adjustments.</p>
      </div>

      {/* Mobile Quick Actions */}
      <div className="block md:hidden bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl p-6 text-white shadow-xl shadow-emerald-100">
        <h2 className="text-lg font-bold">Quick Actions</h2>
        <p className="text-emerald-100 text-xs mt-1 mb-4">Record absences or extra work directly from your mobile.</p>
        <div className="grid grid-cols-2 gap-4">
          <Link
            to="/attendance"
            state={{ autoAdd: true }}
            className="flex flex-col items-center justify-center bg-white/10 hover:bg-white/20 active:bg-white/30 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center transition-all cursor-pointer"
          >
            <Calendar className="text-white mb-2" size={24} />
            <span className="text-sm font-bold text-white">Add Absence</span>
          </Link>
          <Link
            to="/extra-work"
            state={{ autoAdd: true }}
            className="flex flex-col items-center justify-center bg-white/10 hover:bg-white/20 active:bg-white/30 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center transition-all cursor-pointer"
          >
            <PlusCircle className="text-white mb-2" size={24} />
            <span className="text-sm font-bold text-white">Add Extra Work</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Unable to load dashboard data: {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Staff" value={stats.staff} icon={Users} />
        <StatCard label="Salary Configs" value={stats.configs} icon={CreditCard} />
        <StatCard label="Absences" value={stats.absences} icon={Calendar} />
        <StatCard label="Extra Work" value={stats.extraWorks} icon={PlusCircle} />
        <StatCard label="Expenditures" value={stats.expenditures} icon={ReceiptText} />
      </div>
    </div>
  );
};

export default Dashboard;
