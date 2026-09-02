import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  ShoppingCart,
  Package,
  TrendingUp,
  AlertTriangle,
  BarChart2,
  Users,
  UserCog,
  Truck,
  ArrowRight,
  Activity,
  DollarSign,
  Vault
} from "lucide-react";
import { getLowStockCount } from "../../services/inventoryService";
import { getTodaySalesSummary } from "../../services/salesService";

const StatCard = ({ label, value, sub, icon: Icon, colorClass, accentClass }) => (
  <div className={`relative bg-white border rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden group`}>
    <div className={`absolute top-0 left-0 h-1 w-full ${accentClass}`} />
    <div className="flex justify-between items-start mb-5">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClass} transition-transform group-hover:scale-110`}>
        <Icon size={22} />
      </div>
    </div>
    <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
    <p className="text-3xl font-black text-slate-900 tracking-tight">{value}</p>
    {sub && <p className="text-xs text-slate-400 mt-2">{sub}</p>}
  </div>
);

const ActionCard = ({ to, icon: Icon, label, iconBg }) => (
  <Link to={to}
    className="flex items-center gap-4 bg-white border border-slate-100 rounded-2xl p-4 hover:border-blue-200 hover:shadow-md transition-all duration-200 group">
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
      <Icon size={20} />
    </div>
    <span className="font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">{label}</span>
    <ArrowRight size={16} className="ml-auto text-slate-300 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
  </Link>
);

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [lowStockCount, setLowStockCount] = useState(0);
  const [salesSummary, setSalesSummary] = useState({ sales_count: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [count, summary] = await Promise.all([
          getLowStockCount(),
          getTodaySalesSummary()
        ]);
        setLowStockCount(count);
        setSalesSummary(summary);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="w-full font-sans space-y-8">

      {/* Hero Header */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl shadow-slate-900/10"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #1d4ed8 100%)' }}>
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-indigo-500/10 blur-2xl" />
          <Activity size={200} className="absolute right-8 top-1/2 -translate-y-1/2 text-white/3" />
        </div>
        <div className="relative z-10 p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold tracking-widest text-blue-400 uppercase">Admin Control Panel</span>
            </div>
            <p className="text-slate-400 font-medium text-sm mb-1">{greeting},</p>
            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">{user?.username}</h1>
            <p className="text-slate-400 text-sm mt-2">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/reports"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-5 py-3 rounded-xl transition-colors shadow-lg shadow-blue-600/20">
              <BarChart2 size={18} /> Reports
            </Link>
            <Link to="/staff"
              className="flex items-center gap-2 bg-white/10 border border-white/20 hover:bg-white/20 text-white font-bold px-5 py-3 rounded-xl transition-colors backdrop-blur-sm">
              <UserCog size={18} /> Manage Staff
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          label="Total Sales Today"
          value={loading ? '—' : salesSummary.sales_count}
          sub="Point-of-sale transactions"
          icon={ShoppingCart}
          colorClass="bg-blue-50 text-blue-600"
          accentClass="bg-blue-500"
        />
        <StatCard
          label="Revenue Today"
          value={loading ? '—' : `LKR ${salesSummary.revenue?.toFixed(2) ?? '0.00'}`}
          sub="All channels combined"
          icon={DollarSign}
          colorClass="bg-emerald-50 text-emerald-600"
          accentClass="bg-emerald-500"
        />
        <StatCard
          label="Low Stock Alerts"
          value={loading ? '—' : lowStockCount}
          sub={lowStockCount > 0 ? "Immediate restocking needed" : "All stock levels healthy"}
          icon={AlertTriangle}
          colorClass={lowStockCount > 0 ? "bg-red-50 text-red-600" : "bg-slate-50 text-slate-400"}
          accentClass={lowStockCount > 0 ? "bg-red-500" : "bg-slate-200"}
        />
      </div>

      {/* Quick Admin Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-lg font-bold text-slate-800 mb-4">Quick Access</h2>
          <div className="flex flex-col gap-3">
            <ActionCard to="/inventory" icon={Package} label="Manage Inventory" iconBg="bg-blue-50 text-blue-600" />
            <ActionCard to="/sales" icon={ShoppingCart} label="Point of Sale" iconBg="bg-indigo-50 text-indigo-600" />
            <ActionCard to="/customers" icon={Users} label="Customer Accounts" iconBg="bg-violet-50 text-violet-600" />
            <ActionCard to="/suppliers" icon={Truck} label="Supplier Management" iconBg="bg-amber-50 text-amber-600" />
          </div>
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-800 mb-4">Admin Tools</h2>
          <div className="flex flex-col gap-3">
            <ActionCard to="/staff" icon={UserCog} label="Staff & Roles" iconBg="bg-rose-50 text-rose-600" />
            <ActionCard to="/reports" icon={BarChart2} label="Financial Reports" iconBg="bg-emerald-50 text-emerald-600" />
            <ActionCard to="/audit-logs" icon={Activity} label="Audit Logs" iconBg="bg-cyan-50 text-cyan-600" />
            <ActionCard to="/delivery-history" icon={TrendingUp} label="Delivery History" iconBg="bg-teal-50 text-teal-600" />
          </div>
        </div>
      </div>

      {/* Alert banner for low stock */}
      {!loading && lowStockCount > 0 && (
        <div className="flex items-center justify-between bg-red-50 border border-red-200 rounded-2xl p-5 gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center shrink-0">
              <AlertTriangle size={20} className="text-red-600" />
            </div>
            <div>
              <p className="font-bold text-red-800">{lowStockCount} item{lowStockCount > 1 ? 's' : ''} running low on stock</p>
              <p className="text-sm text-red-600">Check inventory and reorder from suppliers as soon as possible.</p>
            </div>
          </div>
          <Link to="/inventory" className="shrink-0 bg-red-600 text-white font-bold px-4 py-2 rounded-xl hover:bg-red-700 transition-colors text-sm flex items-center gap-2">
            View Inventory <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
