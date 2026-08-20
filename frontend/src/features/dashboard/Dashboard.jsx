import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { ArrowUpRight, ArrowDownRight, Droplet, Package, ShoppingCart } from "lucide-react";
import { getLowStockCount } from "../../services/inventoryService";
import { getTodaySalesSummary } from "../../services/salesService";

const Dashboard = () => {
  const { user } = useAuth();
  const [lowStockCount, setLowStockCount] = useState(0);
  const [salesSummary, setSalesSummary] = useState({ sales_count: 0, revenue: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const count = await getLowStockCount();
        setLowStockCount(count);
        
        const summary = await getTodaySalesSummary();
        setSalesSummary(summary);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="w-full">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2 tracking-tight">Dashboard Overview</h2>
          <p className="text-slate-500">Monitor your pure water business at a glance.</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium transition-colors shadow-sm shadow-blue-600/20">
          Generate Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 w-full">
        {/* Stat Card 1 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow group">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <ShoppingCart size={24} />
            </div>
            <span className="flex items-center gap-1 text-sm font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              <ArrowUpRight size={16} /> +12%
            </span>
          </div>
          <h3 className="text-sm font-medium text-slate-500 mb-1">Total Sales Today</h3>
          <p className="text-3xl font-bold text-slate-900">{salesSummary.sales_count}</p>
        </div>
        
        {/* Revenue Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col relative overflow-hidden group hover:border-slate-300 transition-colors">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <span className="font-bold text-sm leading-none">LKR</span>
            </div>
            <span className="flex items-center text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
              <ArrowUpRight size={14} className="mr-1" /> Today
            </span>
          </div>
          <h3 className="text-sm font-medium text-slate-500 mb-1">Revenue Today</h3>
          <p className="text-3xl font-bold text-slate-900">LKR {salesSummary.revenue.toFixed(2)}</p>
        </div>
        
        {/* Stat Card 3 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-2 h-full bg-red-500"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-colors">
              <Package size={24} />
            </div>
            <span className="flex items-center gap-1 text-sm font-medium text-red-600 bg-red-50 px-2.5 py-1 rounded-full">
              <ArrowDownRight size={16} /> Action Needed
            </span>
          </div>
          <h3 className="text-sm font-medium text-slate-500 mb-1">Low Stock Items</h3>
          <p className="text-3xl font-bold text-slate-900">{lowStockCount}</p>
        </div>
      </div>
      
      {user.role === 'admin' && (
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div>
            <h3 className="text-xl font-bold text-blue-900 mb-2">Admin Dashboard Active</h3>
            <p className="text-blue-700 max-w-2xl">
              You are logged in as an administrator. You have full access to manage staff accounts, 
              view comprehensive financial reports, and edit inventory levels directly.
            </p>
          </div>
          <button className="shrink-0 bg-white border border-blue-200 text-blue-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 px-6 py-3 rounded-xl font-semibold transition-colors shadow-sm">
            Manage Staff
          </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
