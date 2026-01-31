import React, { useEffect, useState } from 'react';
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
