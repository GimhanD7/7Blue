import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  ShoppingCart,
  CheckCircle2,
  Clock,
  Package,
  ArrowRight,
  Droplets,
  Star,
  TrendingUp,
  XCircle,
  MapPin
} from "lucide-react";
import { api } from "../../services/api";

const StatusPill = ({ status }) => {
  const map = {
    pending: { label: 'Pending', cls: 'bg-amber-100 text-amber-700' },
    accepted: { label: 'Accepted', cls: 'bg-blue-100 text-blue-700' },
    completed: { label: 'Delivered', cls: 'bg-emerald-100 text-emerald-700' },
    cancelled: { label: 'Cancelled', cls: 'bg-red-100 text-red-600' },
  };
  const s = map[status] || { label: status, cls: 'bg-slate-100 text-slate-600' };
  return (
    <span className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${s.cls}`}>
      {s.label}
    </span>
  );
};

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get("/orders/");
        setOrders(response.data);
      } catch (err) {
        console.error("Failed to load customer orders", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const completedOrders = orders.filter(o => o.status === 'completed');
  const cancelledOrders = orders.filter(o => o.status === 'cancelled');

  return (
    <div className="w-full font-sans space-y-8">

      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 50%, #4f46e5 100%)' }}>
        <div className="absolute inset-0">
          <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/20 to-transparent" />
          {/* Decorative water drops */}
          <div className="absolute top-4 right-8 opacity-20">
            <Droplets size={120} className="text-white" />
          </div>
        </div>

        <div className="relative z-10 p-8 md:p-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="text-blue-200 font-medium text-sm mb-1 tracking-wide uppercase">{greeting}!</p>
              <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-2">{user?.username}</h1>
              <p className="text-blue-100 text-sm max-w-sm">
                Here's a summary of your water delivery account.
              </p>
            </div>

            <Link
              to="/place-order"
              className="flex items-center gap-3 bg-white text-blue-600 font-bold px-6 py-4 rounded-2xl hover:bg-blue-50 transition-all hover:scale-105 shadow-xl shadow-black/20 shrink-0 group"
            >
              <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                <ShoppingCart size={18} />
              </div>
              Order New Water
            </Link>
          </div>

          {/* Stats row inside hero */}
          <div className="flex flex-wrap gap-4 mt-8">
            <div className="bg-white/15 border border-white/20 backdrop-blur-sm rounded-2xl px-5 py-3 flex items-center gap-3">
              <Clock size={18} className="text-amber-300" />
              <div>
                <p className="text-xl font-black text-white">{loading ? '—' : pendingOrders.length}</p>
                <p className="text-blue-200 text-xs font-medium">Pending</p>
              </div>
            </div>
            <div className="bg-white/15 border border-white/20 backdrop-blur-sm rounded-2xl px-5 py-3 flex items-center gap-3">
              <CheckCircle2 size={18} className="text-emerald-300" />
              <div>
                <p className="text-xl font-black text-white">{loading ? '—' : completedOrders.length}</p>
                <p className="text-blue-200 text-xs font-medium">Delivered</p>
              </div>
            </div>
            <div className="bg-white/15 border border-white/20 backdrop-blur-sm rounded-2xl px-5 py-3 flex items-center gap-3">
              <TrendingUp size={18} className="text-purple-300" />
              <div>
                <p className="text-xl font-black text-white">{loading ? '—' : orders.length}</p>
                <p className="text-blue-200 text-xs font-medium">Total Orders</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Order Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Link
          to="/place-order"
          className="group relative overflow-hidden rounded-2xl p-7 flex flex-col justify-between min-h-[160px] shadow-lg hover:-translate-y-1 transition-all duration-300"
          style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)' }}
        >
          <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white/10" />
          <div>
            <div className="w-12 h-12 bg-white/20 border border-white/30 rounded-xl flex items-center justify-center mb-4">
              <ShoppingCart size={22} className="text-white" />
            </div>
            <h3 className="text-xl font-black text-white mb-1">Place New Order</h3>
            <p className="text-blue-200 text-sm">Fresh water delivered to your door.</p>
          </div>
          <div className="flex items-center text-white/80 text-sm font-semibold mt-4 group-hover:text-white transition-colors">
            Order Now <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <div
          className="rounded-2xl p-7 flex flex-col justify-between min-h-[160px] shadow-sm border"
          style={{ background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', borderColor: '#bbf7d0' }}
        >
          <div>
            <div className="w-12 h-12 bg-emerald-100 border border-emerald-200 rounded-xl flex items-center justify-center mb-4">
              <Star size={22} className="text-emerald-600" />
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-1">Total Value Ordered</h3>
            <p className="text-3xl font-black text-emerald-600 mt-2">
              {loading ? '—' : `Rs. ${orders.reduce((sum, o) => sum + o.total_amount, 0).toFixed(2)}`}
            </p>
          </div>
          <p className="text-sm text-emerald-700 font-medium mt-3">Lifetime spending on water deliveries</p>
        </div>
      </div>

      {/* Recent Orders */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-slate-900">Order History</h2>
          <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-3 py-1.5 rounded-full">
            {orders.length} total
          </span>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package size={28} className="text-blue-400" />
            </div>
            <p className="font-semibold text-slate-700 mb-1">No orders yet</p>
            <p className="text-sm text-slate-400 mb-5">Place your first order to get started!</p>
            <Link to="/place-order" className="inline-flex items-center gap-2 bg-blue-600 text-white font-bold px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors text-sm">
              <ShoppingCart size={16} /> Place First Order
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
            {orders.slice(0, 8).map((order, idx) => (
              <div
                key={order.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:px-6 sm:py-4 hover:bg-slate-50 transition-colors gap-3 ${idx < orders.length - 1 ? 'border-b border-slate-100' : ''}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    order.status === 'completed' ? 'bg-emerald-50' :
                    order.status === 'accepted' ? 'bg-blue-50' :
                    order.status === 'cancelled' ? 'bg-red-50' : 'bg-amber-50'
                  }`}>
                    {order.status === 'completed' ? <CheckCircle2 size={18} className="text-emerald-500" /> :
                     order.status === 'accepted' ? <Package size={18} className="text-blue-500" /> :
                     order.status === 'cancelled' ? <XCircle size={18} className="text-red-500" /> :
                     <Clock size={18} className="text-amber-500" />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800">Order #{order.id}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </p>
                    {order.delivery_address && (
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate max-w-xs">
                        <MapPin size={11} className="text-blue-500 shrink-0" />
                        <span className="truncate">{order.delivery_address}</span>
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4 pl-14 sm:pl-0">
                  <p className="font-bold text-slate-900">Rs. {order.total_amount.toFixed(2)}</p>
                  <StatusPill status={order.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;
