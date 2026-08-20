import React, { useState, useEffect } from "react";
import { getDailyReport } from "../../services/salesService";
import { BarChart3, TrendingUp, Calendar, DollarSign, RefreshCw, CreditCard, Users, Box, Download } from "lucide-react";

const ReportsPage = () => {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const data = await getDailyReport(date);
      setReport(data);
    } catch (err) {
      alert("Failed to load report");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReport(); }, [date]);

  const downloadCSV = () => {
    if (!report) return;

    const headers = ["Category", "Name", "Revenue", "Quantity"];
    const rows = [];

    // Add KPI
    rows.push(["KPI", "Gross Revenue", report.total_revenue.toFixed(2), ""]);
    rows.push(["KPI", "Net Profit", report.total_profit.toFixed(2), ""]);
    
    // Add Staff
    report.by_staff.forEach(s => rows.push(["Staff", s.staff_name, s.amount.toFixed(2), ""]));
    
    // Add Payment
    report.by_payment_method.forEach(m => rows.push(["Payment Method", m.method, m.amount.toFixed(2), ""]));
    
    // Add Products
    report.by_product.forEach(p => rows.push(["Product", p.product_name, p.revenue.toFixed(2), p.quantity]));

    const csvContent = [
      headers.join(","),
      ...rows.map(r => r.map(cell => `"${cell}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `daily_report_${report.date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading && !report) return <div className="p-8 text-center"><RefreshCw className="animate-spin mx-auto text-blue-500" size={32}/></div>;

  return (
    <div className="w-full max-w-7xl mx-auto font-sans">
      <div className="mb-6 flex justify-between items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            <BarChart3 className="text-blue-600" />
            Daily Analytics
          </h1>
          <p className="text-slate-500 mt-2">Revenue, profit margins, and performance breakdown.</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-3 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm">
            <Calendar size={18} className="text-slate-400" />
            <input 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent outline-none font-medium text-slate-700"
            />
          </div>
          <button 
            onClick={downloadCSV}
            disabled={!report || loading}
            className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl shadow-sm hover:bg-slate-800 disabled:opacity-50 transition-colors font-medium"
          >
            <Download size={18} /> Export CSV
          </button>
        </div>
      </div>

      {report && (
        <div className="space-y-6">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl"><DollarSign size={32} /></div>
              <div>
                <p className="text-sm font-medium text-slate-500">Gross Revenue</p>
                <p className="text-4xl font-black text-slate-900">LKR {report.total_revenue.toFixed(2)}</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5"><TrendingUp size={100} /></div>
              <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl"><TrendingUp size={32} /></div>
              <div>
                <p className="text-sm font-medium text-slate-500">Net Profit (Cost deducted)</p>
                <p className="text-4xl font-black text-emerald-600">LKR {report.total_profit.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* By Payment Method */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2 font-bold text-slate-800">
                <CreditCard size={18} className="text-blue-500"/> Payment Methods
              </div>
              <div className="p-6 flex-1">
                {report.by_payment_method.length === 0 ? <p className="text-slate-400 text-sm">No sales.</p> : 
                  report.by_payment_method.map(m => (
                    <div key={m.method} className="flex justify-between items-center mb-4 last:mb-0">
                      <span className="font-semibold text-slate-700">{m.method}</span>
                      <span className="font-bold text-slate-900">LKR {m.amount.toFixed(2)}</span>
                    </div>
                  ))
                }
              </div>
            </div>

            {/* By Staff */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2 font-bold text-slate-800">
                <Users size={18} className="text-purple-500"/> Revenue by Cashier
              </div>
              <div className="p-6 flex-1">
                {report.by_staff.length === 0 ? <p className="text-slate-400 text-sm">No sales.</p> : 
                  report.by_staff.map(s => (
                    <div key={s.staff_name} className="flex justify-between items-center mb-4 last:mb-0">
                      <span className="font-semibold text-slate-700">{s.staff_name}</span>
                      <span className="font-bold text-slate-900">LKR {s.amount.toFixed(2)}</span>
                    </div>
                  ))
                }
              </div>
            </div>

            {/* By Product */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2 font-bold text-slate-800">
                <Box size={18} className="text-orange-500"/> Units Sold
              </div>
              <div className="p-6 flex-1 overflow-y-auto max-h-64">
                {report.by_product.length === 0 ? <p className="text-slate-400 text-sm">No sales.</p> : 
                  report.by_product.map(p => (
                    <div key={p.product_name} className="flex justify-between items-center mb-4 last:mb-0 pb-3 border-b border-slate-100 last:border-0">
                      <div>
                        <p className="font-semibold text-slate-700 leading-tight">{p.product_name}</p>
                        <p className="text-xs text-slate-500 mt-1">{p.quantity} units</p>
                      </div>
                      <span className="font-bold text-slate-900">LKR {p.revenue.toFixed(2)}</span>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
