
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, Users, Calendar, PlusCircle, CreditCard, Menu, X, ReceiptText } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import StaffPage from './pages/StaffPage';
import AttendancePage from './pages/AttendancePage';
import ExtraWorkPage from './pages/ExtraWorkPage';
import ExpenditurePage from './pages/ExpenditurePage';
import SalaryPage from './pages/SalaryPage';
import { APP_NAME } from './constants';

const NavItem: React.FC<{ to: string; icon: React.ElementType; label: string; onClick?: () => void }> = ({ to, icon: Icon, label, onClick }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
        isActive 
          ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' 
          : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </Link>
  );
};

const App: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
          <div className="flex items-center space-x-2">
            <div className="bg-emerald-600 p-1.5 rounded-lg">
              <CreditCard className="text-white" size={20} />
            </div>
            <span className="text-lg font-bold text-slate-900">{APP_NAME}</span>
          </div>
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </header>

        {/* Sidebar / Nav */}
        <aside className={`
          fixed inset-0 z-40 bg-white transition-transform transform md:translate-x-0 md:static md:inset-auto md:w-64 md:border-r border-slate-200
          ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="flex flex-col h-full p-6">
            <div className="hidden md:flex items-center space-x-3 mb-10">
              <div className="bg-emerald-600 p-2 rounded-xl">
                <CreditCard className="text-white" size={24} />
              </div>
              <span className="text-xl font-bold text-slate-900 tracking-tight">{APP_NAME}</span>
            </div>

            <nav className="flex-1 space-y-2">
              <NavItem to="/" icon={Home} label="Dashboard" onClick={() => setIsMenuOpen(false)} />
              <NavItem to="/staff" icon={Users} label="House Staff" onClick={() => setIsMenuOpen(false)} />
              <NavItem to="/attendance" icon={Calendar} label="Absences" onClick={() => setIsMenuOpen(false)} />
              <NavItem to="/extra-work" icon={PlusCircle} label="Extra Work" onClick={() => setIsMenuOpen(false)} />
              <NavItem to="/expenditures" icon={ReceiptText} label="Expenditures" onClick={() => setIsMenuOpen(false)} />
              <NavItem to="/salary" icon={CreditCard} label="Salary Report" onClick={() => setIsMenuOpen(false)} />
            </nav>

            <div className="mt-auto p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-xs text-slate-500 text-center">v1.1.0 • Multi-Adjustments</p>
            </div>
          </div>
        </aside>

        {/* Backdrop for mobile */}
        {isMenuOpen && (
          <div 
            className="fixed inset-0 bg-slate-900/50 z-30 md:hidden" 
            onClick={() => setIsMenuOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 lg:p-12 overflow-y-auto">
          <div className="max-w-5xl mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/staff" element={<StaffPage />} />
              <Route path="/attendance" element={<AttendancePage />} />
              <Route path="/extra-work" element={<ExtraWorkPage />} />
              <Route path="/expenditures" element={<ExpenditurePage />} />
              <Route path="/salary" element={<SalaryPage />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
};

export default App;
