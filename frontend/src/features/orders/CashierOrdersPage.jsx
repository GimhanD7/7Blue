import React, { useState, useEffect, useCallback } from "react";
import {
  ClipboardList,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Package,
  User,
  ChevronRight,
  X,
  Search,
  Filter,
  TrendingUp,
  AlertCircle,
  AlertTriangle,
  Layers,
  Check,
  MapPin,
  Phone,
  FileText
} from "lucide-react";
import { api } from "../../services/api";

/* ─── Status helpers ─────────────────────────────────────── */
const STATUS_CONFIG = {
  pending:   { label: "Pending",   dot: "bg-amber-400",  badge: "bg-amber-100 text-amber-700",   icon: Clock },
  completed: { label: "Completed", dot: "bg-emerald-500", badge: "bg-emerald-100 text-emerald-700", icon: CheckCircle2 },
  cancelled: { label: "Cancelled", dot: "bg-red-400",    badge: "bg-red-100 text-red-600",       icon: XCircle },
};

const StatusBadge = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${cfg.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};

/* ─── Stat card ──────────────────────────────────────────── */
const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="bg-white border border-slate-100 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
      <Icon size={22} />
    </div>
    <div>
      <p className="text-2xl font-black text-slate-900">{value}</p>
      <p className="text-xs text-slate-500 font-medium">{label}</p>
    </div>
  </div>
);

/* ─── Order Detail Drawer with Full Inventory Details ─────── */
const OrderDrawer = ({ order, onClose, onComplete, onCancel, updating }) => {
  if (!order) return null;

  const hasShortage = order.status === "pending" && order.items.some(
    item => item.inventory_item && item.inventory_item.quantity < item.quantity
  );

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40"
        onClick={onClose}
      />
      {/* Drawer Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-lg bg-white shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50">
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">Order Details & Inventory</p>
            <h2 className="text-xl font-black text-slate-900">Order #{order.id}</h2>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={order.status} />
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-600 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Customer & Delivery info */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Customer & Delivery Information</p>
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-blue-600 flex items-center justify-center font-black text-white text-base shadow-sm">
                  {(order.customer?.username || "?").charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-800 text-sm truncate">{order.customer?.username || "Guest Customer"}</p>
                  <p className="text-xs text-slate-400 truncate">{order.customer?.email || "No email registered"}</p>
                </div>
                <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2.5 py-1 rounded-full">
                  Customer
                </span>
              </div>

              {/* Delivery Address & Contact Details */}
              {(order.delivery_address || order.contact_phone || order.delivery_notes) && (
                <div className="pt-3 border-t border-slate-200/80 space-y-2 text-xs">
                  {order.delivery_address && (
                    <div className="flex items-start gap-2 text-slate-700">
                      <MapPin size={14} className="text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-slate-900">Delivery Address: </span>
                        <span>{order.delivery_address}</span>
                      </div>
                    </div>
                  )}

                  {order.contact_phone && (
                    <div className="flex items-center gap-2 text-slate-700">
                      <Phone size={14} className="text-emerald-600 shrink-0" />
                      <div>
                        <span className="font-bold text-slate-900">Contact Phone: </span>
                        <a href={`tel:${order.contact_phone}`} className="text-blue-600 hover:underline font-semibold">
                          {order.contact_phone}
                        </a>
                      </div>
                    </div>
                  )}

                  {order.delivery_notes && (
                    <div className="flex items-start gap-2 text-slate-600 bg-white p-2.5 rounded-xl border border-slate-200/60">
                      <FileText size={14} className="text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-slate-800">Delivery Note: </span>
                        <span className="italic">{order.delivery_notes}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Time */}
          <div className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3 border border-slate-100 text-xs">
            <span className="font-semibold text-slate-500">Order Timestamp</span>
            <span className="font-bold text-slate-700">
              {new Date(order.created_at).toLocaleString("en-US", {
                weekday: "short", year: "numeric", month: "short", day: "numeric",
                hour: "2-digit", minute: "2-digit"
              })}
            </span>
          </div>

          {/* Ordered Items with Inventory Stock Breakdown */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Items & Live Inventory Status ({order.items.length})
              </p>
              <span className="text-[11px] text-slate-400 font-medium">Automatic stock deduction on completion</span>
            </div>

            <div className="space-y-3">
              {order.items.map((item) => {
                const stock = item.inventory_item?.quantity ?? 0;
                const isShort = order.status === "pending" && stock < item.quantity;
                const isSufficient = stock >= item.quantity;

                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3.5 rounded-2xl p-3.5 border transition-all ${
                      isShort
                        ? "bg-red-50/40 border-red-200"
                        : "bg-white border-slate-200 shadow-sm"
                    }`}
                  >
                    {/* Bottle thumbnail */}
                    <div className="w-14 h-14 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-50 flex items-center justify-center">
                      {item.inventory_item?.image_url ? (
                        <img src={item.inventory_item.image_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Package size={22} className="text-slate-400" />
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-800 text-sm truncate">
                          {item.inventory_item?.name || `Item #${item.inventory_item_id}`}
                        </p>
                        {item.inventory_item?.category && (
                          <span className="text-[10px] font-semibold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                            {item.inventory_item.category}
                          </span>
                        )}
                      </div>

                      {/* Pricing & Qty */}
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        Qty: <strong className="text-slate-800">{item.quantity}</strong> × Rs. {item.unit_price.toFixed(2)}
                      </p>

                      {/* Stock availability badge */}
                      <div className="mt-1.5 flex items-center gap-2">
                        {order.status === "completed" ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                            <Check size={12} /> Stock Deducted ({item.quantity} units)
                          </span>
                        ) : item.inventory_item ? (
                          <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md border ${
                            isSufficient 
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                              : "bg-red-50 text-red-700 border-red-200"
                          }`}>
                            {isSufficient ? (
                              <>
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                Available Stock: {stock} units
                              </>
                            ) : (
                              <>
                                <AlertTriangle size={12} />
                                Insufficient Stock: Only {stock} available ({item.quantity - stock} short)
                              </>
                            )}
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">Inventory item info unavailable</span>
                        )}
                      </div>
                    </div>

                    {/* Subtotal */}
                    <div className="text-right shrink-0">
                      <p className="font-black text-slate-900 text-sm">
                        Rs. {item.subtotal.toFixed(2)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stock Shortage Warning */}
          {hasShortage && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl p-4 text-xs text-red-700">
              <AlertCircle size={18} className="shrink-0 text-red-600 mt-0.5" />
              <div>
                <p className="font-bold text-red-800">Inventory Shortage Alert</p>
                <p className="mt-0.5 leading-relaxed">
                  One or more items in this order exceed current stock in inventory. Please restock before completing this order.
                </p>
              </div>
            </div>
          )}

          {/* Order Total summary card */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-5 flex justify-between items-center text-white shadow-lg shadow-blue-600/10">
            <div>
              <p className="text-blue-200 text-xs font-bold uppercase tracking-wider">Total Order Value</p>
              <p className="text-xs text-blue-100 mt-0.5">{order.items.length} items total</p>
            </div>
            <p className="text-2xl font-black">Rs. {order.total_amount.toFixed(2)}</p>
          </div>
        </div>

        {/* Action Buttons */}
        {order.status === "pending" && (
          <div className="p-6 border-t border-slate-100 flex gap-3 bg-white">
            <button
              disabled={updating}
              onClick={() => onComplete(order.id)}
              className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl transition-colors shadow-lg shadow-emerald-600/20 disabled:opacity-60 text-sm"
            >
              {updating ? <RefreshCw size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
              Complete & Deduct Stock
            </button>
            <button
              disabled={updating}
              onClick={() => onCancel(order.id)}
              className="flex-1 flex items-center justify-center gap-2 border-2 border-red-200 text-red-600 font-bold py-3.5 rounded-2xl hover:bg-red-50 transition-colors disabled:opacity-60 text-sm"
            >
              <XCircle size={18} /> Cancel Order
            </button>
          </div>
        )}
      </div>
    </>
  );
};

/* ─── Main Cashier Incoming Orders Page ───────────────────── */
const CashierOrdersPage = () => {
  const [orders, setOrders]             = useState([]);
  const [loading, setLoading]           = useState(true);
  const [refreshing, setRefreshing]     = useState(false);
  const [activeTab, setActiveTab]       = useState("all");
  const [search, setSearch]             = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating]         = useState(false);

  const fetchOrders = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await api.get("/orders/");
      setOrders(res.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
    } catch (e) {
      console.error("Failed to fetch orders:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const updateStatus = async (orderId, status) => {
    setUpdating(true);
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      await fetchOrders(true);
      setSelectedOrder(prev => prev?.id === orderId ? { ...prev, status } : prev);
    } catch (e) {
      alert(e.response?.data?.detail || "Failed to update order status.");
    } finally {
      setUpdating(false);
    }
  };

  /* Filter */
  const filtered = orders.filter(o => {
    const matchTab  = activeTab === "all" || o.status === activeTab;
    const matchSearch = !search ||
      String(o.id).includes(search) ||
      (o.customer?.username || "").toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const counts = {
    all: orders.length,
    pending: orders.filter(o => o.status === "pending").length,
    completed: orders.filter(o => o.status === "completed").length,
    cancelled: orders.filter(o => o.status === "cancelled").length,
  };

  const tabs = [
    { key: "all",       label: "All Orders" },
    { key: "pending",   label: "Pending" },
    { key: "completed", label: "Completed" },
    { key: "cancelled", label: "Cancelled" },
  ];

  return (
    <div className="w-full font-sans space-y-7">

      {/* ── Page Header ── */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Incoming Customer Orders</h1>
          <p className="text-slate-500 text-sm mt-1">
            Review incoming orders, verify live inventory stock, and complete deliveries
          </p>
        </div>
        <button
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className="self-start flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl transition-colors shadow-lg shadow-blue-600/20 disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing…" : "Refresh Inventory & Orders"}
        </button>
      </div>

      {/* ── Stat Strip ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Orders"    value={counts.all}       icon={ClipboardList} color="bg-blue-50 text-blue-600" />
        <StatCard label="Pending Approval" value={counts.pending}   icon={Clock}         color={counts.pending > 0 ? "bg-amber-50 text-amber-600" : "bg-slate-50 text-slate-400"} />
        <StatCard label="Fitted & Completed" value={counts.completed} icon={CheckCircle2} color="bg-emerald-50 text-emerald-600" />
        <StatCard label="Cancelled"       value={counts.cancelled} icon={XCircle}       color="bg-red-50 text-red-500" />
      </div>

      {/* ── Filters Row ── */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* search */}
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search order ID or customer name…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
          />
        </div>

        {/* tabs */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                activeTab === t.key
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {t.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                activeTab === t.key ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-500"
              }`}>
                {counts[t.key]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Orders List ── */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => (
            <div key={i} className="h-20 bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-2xl p-16 text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ClipboardList size={28} className="text-slate-400" />
          </div>
          <p className="font-bold text-slate-700 text-lg mb-1">No orders found</p>
          <p className="text-slate-400 text-sm">
            {search ? "Try adjusting your search query." : "When customers place orders, they will appear here with live inventory verification."}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
          {/* Table header */}
          <div className="hidden md:grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 px-6 py-3 bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-widest">
            <span>Order</span>
            <span>Customer</span>
            <span>Items & Inventory</span>
            <span>Stock Status</span>
            <span>Total</span>
            <span>Status</span>
          </div>

          {/* Rows */}
          {filtered.map((order, idx) => {
            const hasShortage = order.status === "pending" && order.items.some(
              item => item.inventory_item && item.inventory_item.quantity < item.quantity
            );

            return (
              <div
                key={order.id}
                onClick={() => setSelectedOrder(order)}
                className={`grid grid-cols-1 md:grid-cols-[auto_1fr_auto_auto_auto_auto] gap-2 md:gap-4 px-6 py-4 cursor-pointer hover:bg-blue-50/50 transition-colors group ${
                  idx < filtered.length - 1 ? "border-b border-slate-100" : ""
                }`}
              >
                {/* ID + date */}
                <div className="flex flex-col justify-center min-w-[90px]">
                  <p className="font-black text-slate-800 text-sm">#{ String(order.id).padStart(4, "0") }</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    {" · "}
                    {new Date(order.created_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>

                {/* Customer */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm">
                    {(order.customer?.username || "?").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 text-sm truncate">{order.customer?.username || "Guest Customer"}</p>
                    <p className="text-xs text-slate-400 truncate">{order.customer?.email || "—"}</p>
                    {order.delivery_address && (
                      <p className="text-[11px] text-blue-600 flex items-center gap-1 mt-0.5 truncate max-w-[180px] font-medium">
                        <MapPin size={10} className="shrink-0" />
                        <span className="truncate">{order.delivery_address}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Item thumbnails & Count */}
                <div className="flex items-center gap-2 text-sm text-slate-600 justify-end md:justify-start">
                  <div className="flex -space-x-2">
                    {order.items.slice(0, 3).map(item => (
                      <div key={item.id}
                        className="w-8 h-8 rounded-xl border-2 border-white overflow-hidden bg-slate-100 flex items-center justify-center shrink-0 shadow-sm">
                        {item.inventory_item?.image_url
                          ? <img src={item.inventory_item.image_url} alt="" className="w-full h-full object-cover" />
                          : <Package size={14} className="text-slate-400" />
                        }
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <div className="w-8 h-8 rounded-xl border-2 border-white bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                        +{order.items.length - 3}
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-slate-500 font-medium">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</span>
                </div>

                {/* Stock Readiness Indicator */}
                <div className="flex items-center justify-end md:justify-start">
                  {order.status === "completed" ? (
                    <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                      Deducted
                    </span>
                  ) : hasShortage ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-100 px-2.5 py-1 rounded-full border border-red-200">
                      <AlertTriangle size={12} /> Stock Shortage
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-200">
                      <Check size={12} /> In Stock Ready
                    </span>
                  )}
                </div>

                {/* Total */}
                <div className="flex items-center justify-end md:justify-start">
                  <p className="font-black text-slate-900 text-sm">Rs. {order.total_amount.toFixed(2)}</p>
                </div>

                {/* Status + Arrow */}
                <div className="flex items-center gap-3 justify-end md:justify-start">
                  <StatusBadge status={order.status} />
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all hidden md:block" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Detail Drawer ── */}
      <OrderDrawer
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onComplete={(id) => updateStatus(id, "completed")}
        onCancel={(id) => updateStatus(id, "cancelled")}
        updating={updating}
      />
    </div>
  );
};

export default CashierOrdersPage;
