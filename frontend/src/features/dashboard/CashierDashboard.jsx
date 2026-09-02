import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  ShoppingCart,
  Package,
  ArrowRight,
  Clock,
  TrendingUp,
  ClipboardList,
  BarChart2,
  Vault,
  PlusCircle,
  MinusCircle,
  X,
  RefreshCw,
  LogOut,
  ChevronDown,
  ChevronUp,
  DollarSign,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { getTodaySalesSummary } from "../../services/salesService";
import { api } from "../../services/api";
import {
  getCashSession,
  openCashSession,
  closeCashSession,
  addTransaction,
  getCashHistory
} from "../../services/cashService";

/* ─── Helpers ─────────────────────────────────────────────── */
const fmt = (n) => `Rs. ${Number(n ?? 0).toFixed(2)}`;

const TxIcon = ({ type }) => {
  if (type === "sale")     return <ShoppingCart size={14} className="text-blue-500" />;
  if (type === "cash_in")  return <ArrowDownLeft size={14} className="text-emerald-500" />;
  if (type === "cash_out") return <ArrowUpRight  size={14} className="text-red-400" />;
  return null;
};

const txLabel = (type) => ({
  sale: "POS Sale",
  cash_in: "Cash In",
  cash_out: "Cash Out",
}[type] ?? type);

const txColor = (type) => ({
  sale: "text-blue-700 bg-blue-50 border-blue-100",
  cash_in: "text-emerald-700 bg-emerald-50 border-emerald-100",
  cash_out: "text-red-700 bg-red-50 border-red-100",
}[type] ?? "text-slate-700 bg-slate-50 border-slate-100");

/* ─── Open Drawer Modal (Auto-pops when drawer is closed) ─── */
const AutoOpenDrawerModal = ({ onOpen, loading, isOpen, onClose }) => {
  const [amount, setAmount] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (isNaN(val) || val < 0) return;
    onOpen(val);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white text-center relative">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto mb-3 shadow-inner border border-white/30">
            <Vault size={32} className="text-white" />
          </div>
          <h2 className="text-2xl font-black">Start Shift: Open Cash Drawer</h2>
          <p className="text-blue-100 text-sm mt-1">Enter your starting cash float to begin operations</p>
          {onClose && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-xl transition-colors"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Opening Float Amount
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-base">Rs.</span>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                autoFocus
                className="w-full pl-12 pr-4 py-3.5 border-2 border-slate-200 rounded-2xl text-2xl font-black text-slate-900 text-right focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <p className="text-xs text-slate-400 mt-2">Count all cash notes and coins placed into the cash register at shift start.</p>
          </div>

          <button
            type="submit"
            disabled={loading || amount === ""}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl text-base transition-colors shadow-lg shadow-blue-600/20 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? <RefreshCw size={20} className="animate-spin" /> : <Vault size={20} />}
            Open Cash Drawer & Start Shift
          </button>
        </form>
      </div>
    </div>
  );
};

/* ─── Close Drawer Modal ─────────────────────────────────── */
const CloseDrawerModal = ({ session, onClose, onCancel, loading }) => {
  const [actual, setActual] = useState("");
  const [notes, setNotes]   = useState("");

  const cashIn   = session.transactions.filter(t => t.type !== "cash_out").reduce((s, t) => s + t.amount, 0);
  const cashOut  = session.transactions.filter(t => t.type === "cash_out").reduce((s, t) => s + t.amount, 0);
  const expected = session.opening_balance + cashIn - cashOut;
  const diff     = actual !== "" ? parseFloat(actual) - expected : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onClose({ closing_balance: parseFloat(actual), notes });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50">
          <div>
            <h2 className="text-xl font-black text-slate-900">End Shift & Close Drawer</h2>
            <p className="text-xs text-slate-400 mt-0.5">Reconcile drawer balance before logging out</p>
          </div>
          <button onClick={onCancel} className="w-9 h-9 rounded-xl bg-slate-200 hover:bg-slate-300 flex items-center justify-center transition-colors">
            <X size={18} className="text-slate-600" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Opening Float</span><span className="font-bold">{fmt(session.opening_balance)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Cash In (Sales + Drops)</span><span className="font-bold text-emerald-700">+{fmt(cashIn)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Cash Out (Expenses)</span><span className="font-bold text-red-600">-{fmt(cashOut)}</span></div>
            <div className="border-t border-slate-200 pt-2 flex justify-between"><span className="font-bold text-slate-700">Expected in Register</span><span className="font-black text-blue-700">{fmt(expected)}</span></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Actual Cash Counted</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">Rs.</span>
                <input
                  type="number" min="0" step="0.01" placeholder="0.00" required
                  value={actual} onChange={(e) => setActual(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl text-xl font-black text-right focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
              {diff !== null && (
                <div className={`mt-2 flex items-center gap-1.5 text-sm font-bold ${diff >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                  {diff >= 0 ? <TrendingUp size={15} /> : <AlertCircle size={15} />}
                  {diff >= 0 ? "Surplus: " : "Shortage: "}{fmt(Math.abs(diff))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Notes / Reason (optional)</label>
              <textarea
                rows={2} placeholder="Any notes regarding drawer discrepancies..."
                value={notes} onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 transition-colors resize-none"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onCancel}
                className="flex-1 border-2 border-slate-200 font-bold py-3 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={loading || actual === ""}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-black py-3 rounded-xl transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                {loading ? <RefreshCw size={18} className="animate-spin" /> : <LogOut size={18} />}
                Close Drawer
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

/* ─── Add Transaction Modal ──────────────────────────────── */
const AddTxModal = ({ type, onAdd, onCancel, loading }) => {
  const [amount, setAmount] = useState("");
  const [desc, setDesc]     = useState("");
  const isCashIn = type === "cash_in";

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({ type, amount: parseFloat(amount), description: desc || undefined });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className={`px-6 py-5 flex items-center justify-between ${isCashIn ? "bg-emerald-50 border-b border-emerald-100" : "bg-red-50 border-b border-red-100"}`}>
          <div className="flex items-center gap-3">
            {isCashIn
              ? <ArrowDownLeft size={22} className="text-emerald-600" />
              : <ArrowUpRight size={22} className="text-red-500" />
            }
            <h2 className="text-xl font-black text-slate-900">{isCashIn ? "Cash In (Add Cash)" : "Cash Out (Withdraw Cash)"}</h2>
          </div>
          <button onClick={onCancel} className="w-9 h-9 rounded-xl bg-white/60 hover:bg-white flex items-center justify-center transition-colors">
            <X size={18} className="text-slate-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">Rs.</span>
              <input
                type="number" min="0.01" step="0.01" placeholder="0.00" required autoFocus
                value={amount} onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 border-2 border-slate-200 rounded-xl text-2xl font-black text-right focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Reason / Description</label>
            <input
              type="text" placeholder={isCashIn ? "e.g. Added change from bank" : "e.g. Petty cash expense, tea/lunch"}
              value={desc} onChange={(e) => setDesc(e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onCancel}
              className="flex-1 border-2 border-slate-200 font-bold py-3 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading || amount === ""}
              className={`flex-1 text-white font-black py-3 rounded-xl transition-colors disabled:opacity-60 flex items-center justify-center gap-2 ${isCashIn ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"}`}>
              {loading ? <RefreshCw size={18} className="animate-spin" /> : (isCashIn ? <PlusCircle size={18} /> : <MinusCircle size={18} />)}
              Confirm
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ─── Main Cashier Dashboard ─────────────────────────────── */
const CashierDashboard = () => {
  const { user } = useAuth();
  const [salesSummary, setSalesSummary] = useState({ sales_count: 0, revenue: 0 });
  const [pendingOrders, setPendingOrders] = useState([]);
  const [session, setSession]             = useState(null);
  const [loading, setLoading]             = useState(true);
  const [busy, setBusy]                   = useState(false);
  const [showAutoOpen, setShowAutoOpen]   = useState(false);
  const [showClose, setShowClose]         = useState(false);
  const [txModal, setTxModal]             = useState(null);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const reloadData = useCallback(async () => {
    try {
      const [summary, ordersRes, currentSess] = await Promise.all([
        getTodaySalesSummary(),
        api.get("/orders/"),
        getCashSession()
      ]);
      setSalesSummary(summary);
      setPendingOrders(ordersRes.data.filter(o => o.status === 'pending'));
      setSession(currentSess);
      // Auto-show open drawer modal if cashier does not have an active session!
      if (!currentSess) {
        setShowAutoOpen(true);
      } else {
        setShowAutoOpen(false);
      }
    } catch (err) {
      console.error("Failed to load cashier dashboard data", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reloadData();
  }, [reloadData]);

  /* Cash drawer handlers */
  const handleOpenDrawer = async (balance) => {
    setBusy(true);
    try {
      const s = await openCashSession(balance);
      setSession(s);
      setShowAutoOpen(false);
      reloadData();
    } catch (e) {
      alert(e.response?.data?.detail || "Failed to open cash drawer session");
    } finally {
      setBusy(false);
    }
  };

  const handleCloseDrawer = async (payload) => {
    setBusy(true);
    try {
      await closeCashSession(payload);
      setShowClose(false);
      setSession(null);
      reloadData();
    } catch (e) {
      alert(e.response?.data?.detail || "Failed to close cash drawer session");
    } finally {
      setBusy(false);
    }
  };

  const handleTransaction = async (payload) => {
    setBusy(true);
    try {
      await addTransaction(payload);
      setTxModal(null);
      reloadData();
    } catch (e) {
      alert(e.response?.data?.detail || "Failed to record cash transaction");
    } finally {
      setBusy(false);
    }
  };

  /* Drawer calculations */
  const cashIn   = session?.transactions.filter(t => t.type !== "cash_out").reduce((s, t) => s + t.amount, 0) ?? 0;
  const cashOut  = session?.transactions.filter(t => t.type === "cash_out").reduce((s, t) => s + t.amount, 0) ?? 0;
  const expected = session ? session.opening_balance + cashIn - cashOut : 0;

  return (
    <div className="w-full font-sans space-y-8">

      {/* ── Cashier Hero Header ── */}
      <div className="relative bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 rounded-3xl p-8 overflow-hidden text-white shadow-xl shadow-blue-500/20">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white opacity-5" />
          <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-white opacity-5" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold tracking-widest text-blue-200 uppercase bg-white/20 px-2.5 py-0.5 rounded-full backdrop-blur-sm">
                Cashier Point of Sale
              </span>
              {session ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-emerald-950/40 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Drawer Open
                </span>
              ) : (
                <button
                  onClick={() => setShowAutoOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-amber-950/40 border border-amber-400/30 px-2.5 py-0.5 rounded-full hover:bg-amber-900/50 transition-colors cursor-pointer"
                >
                  <Vault size={12} /> Open Drawer
                </button>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight mt-2">{greeting}, {user?.username}</h1>
            <p className="text-blue-200 mt-1 text-sm">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              to="/sales"
              className="flex items-center gap-2 bg-white text-blue-700 hover:bg-blue-50 font-black px-6 py-3.5 rounded-2xl transition-all shadow-lg hover:scale-105"
            >
              <ShoppingCart size={20} /> Open POS
            </Link>
          </div>
        </div>
      </div>

      {/* ── INTEGRATED CASH DRAWER WIDGET ── */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <Vault size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">Shift Cash Drawer</h2>
              <p className="text-xs text-slate-500">
                {session ? `Session #${session.id} started at ${new Date(session.opened_at).toLocaleTimeString()}` : "No active cash drawer session for this shift"}
              </p>
            </div>
          </div>

          {session ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTxModal("cash_in")}
                className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-3.5 py-2 rounded-xl text-xs border border-emerald-200 transition-colors"
              >
                <PlusCircle size={15} /> Cash In
              </button>
              <button
                onClick={() => setTxModal("cash_out")}
                className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold px-3.5 py-2 rounded-xl text-xs border border-red-200 transition-colors"
              >
                <MinusCircle size={15} /> Cash Out
              </button>
              <button
                onClick={() => setShowClose(true)}
                className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors shadow-sm"
              >
                <LogOut size={15} /> Close Drawer
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAutoOpen(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors shadow-sm"
            >
              <Vault size={16} /> Open Cash Drawer Now
            </button>
          )}
        </div>

        {session ? (
          <div className="space-y-6">
            {/* Live stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Opening Float</p>
                <p className="text-xl font-black text-slate-900">{fmt(session.opening_balance)}</p>
              </div>
              <div className="bg-emerald-50/60 rounded-2xl p-4 border border-emerald-100">
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1">Cash In (Sales)</p>
                <p className="text-xl font-black text-emerald-700">+{fmt(cashIn)}</p>
              </div>
              <div className="bg-red-50/60 rounded-2xl p-4 border border-red-100">
                <p className="text-xs font-semibold text-red-500 uppercase tracking-wider mb-1">Cash Out</p>
                <p className="text-xl font-black text-red-600">-{fmt(cashOut)}</p>
              </div>
              <div className="bg-blue-50/80 rounded-2xl p-4 border border-blue-200">
                <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">Expected In Register</p>
                <p className="text-xl font-black text-blue-900">{fmt(expected)}</p>
              </div>
            </div>

            {/* Live transactions snippet */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-800">Shift Cash Flow Log</h3>
                <span className="text-xs text-slate-400">{session.transactions.length} entries</span>
              </div>
              {session.transactions.length === 0 ? (
                <div className="bg-slate-50 rounded-2xl p-6 text-center text-slate-400 text-sm">
                  No cash transactions logged yet in this shift. As you make cash sales or cash drops, they will appear right here.
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {session.transactions.map((t) => (
                    <div key={t.id} className={`flex items-center justify-between text-xs rounded-xl px-4 py-2.5 border ${txColor(t.type)}`}>
                      <div className="flex items-center gap-2.5">
                        <TxIcon type={t.type} />
                        <span className="font-bold">{txLabel(t.type)}</span>
                        <span className="text-slate-400">· {t.description || new Date(t.created_at).toLocaleTimeString()}</span>
                      </div>
                      <span className="font-black text-sm">{fmt(t.amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
                <AlertCircle size={20} />
              </div>
              <div>
                <p className="font-bold text-amber-900 text-sm">Cash Drawer is Currently Closed</p>
                <p className="text-xs text-amber-700">Open your cash drawer float so that POS sales can be properly tracked for this shift.</p>
              </div>
            </div>
            <button
              onClick={() => setShowAutoOpen(true)}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors shrink-0 shadow-sm"
            >
              Open Drawer
            </button>
          </div>
        )}
      </div>

      {/* ── Operational Shortcut Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Link
          to="/sales"
          className="group relative flex flex-col justify-between rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl text-white"
          style={{ background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)' }}
        >
          <div>
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4 border border-white/30">
              <ShoppingCart size={22} className="text-white" />
            </div>
            <h3 className="font-black text-xl mb-1">Point of Sale (POS)</h3>
            <p className="text-blue-100 text-xs leading-relaxed">Fast bottle checkout, walk-in sales & print receipts</p>
          </div>
          <div className="mt-6 flex items-center text-white font-bold text-sm">
            Launch POS <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          to="/orders"
          className="group relative flex flex-col justify-between rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl text-white"
          style={{ background: 'linear-gradient(135deg, #d97706 0%, #dc2626 100%)' }}
        >
          <div>
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
                <ClipboardList size={22} className="text-white" />
              </div>
              {pendingOrders.length > 0 && (
                <span className="bg-white text-red-600 text-xs font-black px-2.5 py-1 rounded-full animate-pulse">
                  {pendingOrders.length} Pending
                </span>
              )}
            </div>
            <h3 className="font-black text-xl mb-1">Incoming Orders</h3>
            <p className="text-amber-100 text-xs leading-relaxed">Review & fulfill customer bottle orders</p>
          </div>
          <div className="mt-6 flex items-center text-white font-bold text-sm">
            View Orders <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          to="/inventory"
          className="group relative flex flex-col justify-between rounded-3xl p-6 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl text-white"
          style={{ background: 'linear-gradient(135deg, #059669 0%, #0891b2 100%)' }}
        >
          <div>
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4 border border-white/30">
              <Package size={22} className="text-white" />
            </div>
            <h3 className="font-black text-xl mb-1">Bottle Inventory</h3>
            <p className="text-emerald-100 text-xs leading-relaxed">Check real-time stock levels of all bottle sizes</p>
          </div>
          <div className="mt-6 flex items-center text-white font-bold text-sm">
            Check Stock <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>
      </div>

      {/* ── Modals ── */}
      <AutoOpenDrawerModal
        isOpen={showAutoOpen}
        onOpen={handleOpenDrawer}
        onClose={session ? () => setShowAutoOpen(false) : null}
        loading={busy}
      />

      {showClose && session && (
        <CloseDrawerModal
          session={session}
          onClose={handleCloseDrawer}
          onCancel={() => setShowClose(false)}
          loading={busy}
        />
      )}

      {txModal && (
        <AddTxModal
          type={txModal}
          onAdd={handleTransaction}
          onCancel={() => setTxModal(null)}
          loading={busy}
        />
      )}
    </div>
  );
};

export default CashierDashboard;
