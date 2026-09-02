import React, { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  Users, 
  UserCog, 
  LogOut, 
  Menu, 
  X, 
  Droplet, 
  Activity, 
  Truck, 
  History, 
  ClipboardList,
  Vault,
  RefreshCw,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  ArrowDownLeft,
  ArrowUpRight
} from "lucide-react";
import { getCashSession, closeCashSession } from "../../services/cashService";

const fmt = (n) => `Rs. ${Number(n ?? 0).toFixed(2)}`;

/* ─── Settle Drawer On Logout Modal ───────────────────────── */
const LogoutSettlementModal = ({ session, onClose, onConfirm, loading }) => {
  const [actual, setActual] = useState("");
  const [notes, setNotes]   = useState("");

  const cashIn   = session?.transactions?.filter(t => t.type !== "cash_out").reduce((s, t) => s + t.amount, 0) ?? 0;
  const cashOut  = session?.transactions?.filter(t => t.type === "cash_out").reduce((s, t) => s + t.amount, 0) ?? 0;
  const expected = session ? session.opening_balance + cashIn - cashOut : 0;
  const diff     = actual !== "" ? parseFloat(actual) - expected : null;

  const handleSettle = (e) => {
    e?.preventDefault();
    const finalBalance = actual !== "" ? parseFloat(actual) : expected;
    onConfirm({
      closing_balance: finalBalance,
      notes: notes || (diff !== null ? `Settled on logout (Diff: ${fmt(diff)})` : "Settled on logout")
    });
  };

  const handleQuickClose = () => {
    onConfirm({
      closing_balance: expected,
      notes: "Quick settled on logout (Exact expected balance)"
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-6 text-white relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                <Vault size={24} className="text-white" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-blue-200">End of Shift</span>
                <h2 className="text-2xl font-black">Settle Cash Drawer</h2>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-xl transition-colors"
            >
              <X size={18} />
            </button>
          </div>
          <p className="text-blue-100 text-xs mt-3">
            Please count and reconcile your cash register before signing out.
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          
          {/* Shift Financial Breakdown */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3">
              <p className="text-xs text-slate-400 font-semibold mb-1">Opening Float</p>
              <p className="font-black text-slate-800 text-sm">{fmt(session?.opening_balance)}</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3">
              <p className="text-xs text-emerald-600 font-semibold mb-1">Cash In (Sales)</p>
              <p className="font-black text-emerald-700 text-sm">+{fmt(cashIn)}</p>
            </div>
            <div className="bg-red-50 border border-red-100 rounded-2xl p-3">
              <p className="text-xs text-red-500 font-semibold mb-1">Cash Out</p>
              <p className="font-black text-red-700 text-sm">-{fmt(cashOut)}</p>
            </div>
          </div>

          {/* Expected Total Box */}
          <div className="bg-blue-50/80 border border-blue-200 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Expected In Register</p>
              <p className="text-xs text-slate-500">Calculated based on all recorded transactions</p>
            </div>
            <p className="text-2xl font-black text-blue-900">{fmt(expected)}</p>
          </div>

          {/* Cash Settlement Form */}
          <form onSubmit={handleSettle} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Actual Cash Counted in Drawer
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-base">Rs.</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder={expected.toFixed(2)}
                  value={actual}
                  onChange={(e) => setActual(e.target.value)}
                  autoFocus
                  className="w-full pl-12 pr-4 py-3.5 border-2 border-slate-200 rounded-2xl text-2xl font-black text-slate-900 text-right focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              {/* Live discrepancy feedback */}
              {diff !== null && (
                <div className={`mt-2 flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-bold ${
                  Math.abs(diff) < 0.01 
                    ? "bg-emerald-100 text-emerald-800"
                    : diff > 0 
                    ? "bg-emerald-100 text-emerald-800" 
                    : "bg-red-100 text-red-700"
                }`}>
                  <span className="flex items-center gap-1.5">
                    {Math.abs(diff) < 0.01 ? (
                      <>
                        <CheckCircle2 size={15} className="text-emerald-600" /> Perfect Match! (No discrepancy)
                      </>
                    ) : diff > 0 ? (
                      <>
                        <TrendingUp size={15} className="text-emerald-600" /> Cash Surplus (Extra cash in drawer)
                      </>
                    ) : (
                      <>
                        <AlertCircle size={15} className="text-red-600" /> Cash Shortage (Missing cash)
                      </>
                    )}
                  </span>
                  <span className="font-black text-sm">
                    {diff >= 0 ? "+" : "-"}{fmt(Math.abs(diff))}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Settlement Notes (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. End of morning shift / handed over to manager"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-3.5 rounded-2xl text-base transition-colors shadow-lg shadow-blue-600/20 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? <RefreshCw size={18} className="animate-spin" /> : <LogOut size={18} />}
                Settle Drawer & Sign Out
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleQuickClose}
                  disabled={loading}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl text-xs transition-colors"
                >
                  Auto-Settle (Exact Expected)
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 border border-slate-200 text-slate-500 hover:bg-slate-50 font-semibold py-2.5 rounded-xl text-xs transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

/* ─── Main Layout ─────────────────────────────────────────── */
const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settleSession, setSettleSession] = useState(null);
  const [settling, setSettling] = useState(false);

  const handleLogoutClick = async () => {
    // If user is Cashier or Admin, check if there's an open cash session to settle
    if (user?.role === "user" || user?.role === "admin") {
      try {
        const activeSession = await getCashSession();
        if (activeSession) {
          // Open Settlement Modal
          setSettleSession(activeSession);
          return;
        }
      } catch (err) {
        console.warn("Could not fetch cash session on logout:", err);
      }
    }

    // Otherwise standard direct logout
    await logout();
    navigate("/login");
  };

  const handleSettleAndLogout = async (settlePayload) => {
    setSettling(true);
    try {
      if (settleSession) {
        await closeCashSession(settlePayload);
      }
      setSettleSession(null);
      await logout();
      navigate("/login");
    } catch (err) {
      alert("Failed to settle cash drawer session. Please try again.");
    } finally {
      setSettling(false);
    }
  };

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: <LayoutDashboard size={20} />, roles: ["admin", "user", "customer"] },
    { name: "Place Order", path: "/place-order", icon: <ShoppingCart size={20} />, roles: ["customer"] },
    { name: "Incoming Orders", path: "/orders", icon: <ClipboardList size={20} />, roles: ["admin", "user"] },
    { name: "Sales (POS)", path: "/sales", icon: <ShoppingCart size={20} />, roles: ["admin", "user"] },
    { name: "Inventory", path: "/inventory", icon: <Package size={20} />, roles: ["admin", "user"] },
    { name: "Customers", path: "/customers", icon: <Users size={20} />, roles: ["admin", "user"] },
    { name: "Suppliers", path: "/suppliers", icon: <Truck size={20} />, roles: ["admin"] },
    { name: "Delivery History", path: "/delivery-history", icon: <History size={20} />, roles: ["admin"] },
    { name: "Reports", path: "/reports", icon: <BarChart3 size={20} />, roles: ["admin"] },
    { name: "Staff", path: "/staff", icon: <UserCog size={20} />, roles: ["admin"] },
    { name: "Audit Logs", path: "/audit-logs", icon: <Activity size={20} />, roles: ["admin"] },
  ];

  const visibleNavItems = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setSidebarOpen(false)} 
        />
      )}

      {/* Sidebar (Blue Theme) */}
      <aside className={`fixed md:sticky top-0 left-0 h-screen w-[280px] bg-blue-700 text-white flex flex-col z-50 no-scrollbar transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0 shadow-2xl md:shadow-none"}`}>
        <div className="p-6 flex items-center gap-3 border-b border-blue-600">
          <img src="/logo.jpeg" alt="7BLUE" className="h-12 w-auto bg-white p-1 rounded-lg shadow-sm" />
          <button className="md:hidden ml-auto text-blue-200 hover:text-white bg-blue-800 rounded-md p-1" onClick={() => setSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 p-4 flex flex-col gap-1 overflow-y-auto no-scrollbar">
          <div className="text-xs font-semibold text-blue-300 uppercase tracking-wider mb-2 px-4 mt-4">Menu</div>
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors relative ${
                  isActive 
                    ? "bg-blue-800 text-white shadow-inner" 
                    : "text-blue-100 hover:bg-blue-600/50 hover:text-white"
                }`
              }
              onClick={() => setSidebarOpen(false)}
            >
              {({ isActive }) => (
                <>
                  {item.icon}
                  <span>{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-blue-600">
          <div className="bg-blue-800 rounded-xl p-4 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white shadow-inner border border-blue-500">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="font-semibold text-white truncate">{user?.username}</span>
                <span className="text-xs text-blue-300 capitalize">{user?.role === 'user' ? 'Cashier' : user?.role} Account</span>
              </div>
            </div>
            <button 
              onClick={handleLogoutClick} 
              className="flex items-center justify-center gap-2 w-full p-2.5 bg-blue-700 text-blue-100 rounded-lg hover:bg-blue-600 hover:text-white font-medium transition-colors cursor-pointer"
            >
              <LogOut size={18} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content (White/Light Theme) */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-slate-50">
        <header className="h-[72px] bg-white border-b border-slate-200 flex items-center px-4 md:px-8 shrink-0 shadow-sm z-10">
          <button className="md:hidden p-2 -ml-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors mr-3" onClick={() => setSidebarOpen(true)}>
            <Menu size={24} />
          </button>
          <div className="flex-1">
            <h1 className="text-lg md:text-xl font-semibold text-slate-800">
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.username}
            </h1>
          </div>
        </header>
        
        <div className="flex-1 p-4 md:p-8 overflow-y-auto w-full">
          <div className="w-full">
            <Outlet />
          </div>
        </div>
      </main>

      {/* Logout Cash Drawer Settlement Modal */}
      {settleSession && (
        <LogoutSettlementModal
          session={settleSession}
          onClose={() => setSettleSession(null)}
          onConfirm={handleSettleAndLogout}
          loading={settling}
        />
      )}
    </div>
  );
};

export default Layout;
