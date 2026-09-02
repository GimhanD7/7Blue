import React, { useState, useEffect } from "react";
import { 
  Package, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw,
  Search,
  Droplets,
  Layers,
  Sparkles,
  MapPin,
  Phone,
  FileText
} from "lucide-react";
import { api } from "../../services/api";

const CustomerOrderPage = () => {
  const [inventory, setInventory]         = useState([]);
  const [cart, setCart]                   = useState([]);
  const [loading, setLoading]             = useState(true);
  const [submitting, setSubmitting]       = useState(false);
  const [success, setSuccess]             = useState(false);
  const [searchQuery, setSearchQuery]     = useState("");
  const [errorMsg, setErrorMsg]           = useState("");

  // Delivery details state (with localStorage caching)
  const [deliveryAddress, setDeliveryAddress] = useState(() => localStorage.getItem("7blue_delivery_address") || "");
  const [contactPhone, setContactPhone]       = useState(() => localStorage.getItem("7blue_contact_phone") || "");
  const [deliveryNotes, setDeliveryNotes]     = useState("");

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const response = await api.get("/inventory/");
      // Only keep sellable items with positive selling price
      setInventory(response.data.filter(item => item.selling_price && item.selling_price > 0));
    } catch (error) {
      console.error("Failed to fetch inventory:", error);
    } finally {
      setLoading(false);
    }
  };

  // Filter ONLY in-stock products (quantity > 0)
  const inStockProducts = inventory.filter(item => item.quantity > 0);

  // Search filter
  const filteredProducts = inStockProducts.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.category && item.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const addToCart = (item) => {
    setErrorMsg("");
    setCart(prev => {
      const existing = prev.find(c => c.inventory_item_id === item.id);
      if (existing) {
        if (existing.quantity >= item.quantity) {
          setErrorMsg(`Cannot add more than ${item.quantity} units of '${item.name}' (available stock reached).`);
          return prev;
        }
        return prev.map(c => c.inventory_item_id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [
        ...prev,
        {
          inventory_item_id: item.id,
          name: item.name,
          price: item.selling_price || 0,
          image_url: item.image_url,
          availableStock: item.quantity,
          quantity: 1
        }
      ];
    });
  };

  const updateQuantity = (id, delta) => {
    setErrorMsg("");
    setCart(prev => prev.map(c => {
      if (c.inventory_item_id === id) {
        const itemInInv = inventory.find(i => i.id === id);
        const maxStock = itemInInv ? itemInInv.quantity : c.availableStock;
        const newQ = c.quantity + delta;

        if (newQ > maxStock) {
          setErrorMsg(`Only ${maxStock} units available in stock.`);
          return c;
        }
        return newQ > 0 ? { ...c, quantity: newQ } : c;
      }
      return c;
    }));
  };

  const removeFromCart = (id) => {
    setErrorMsg("");
    setCart(prev => prev.filter(c => c.inventory_item_id !== id));
  };

  const submitOrder = async () => {
    if (cart.length === 0) return;

    if (!deliveryAddress.trim()) {
      setErrorMsg("Please provide your delivery address to dispatch this water order.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    try {
      const orderPayload = {
        delivery_address: deliveryAddress.trim(),
        contact_phone: contactPhone.trim() || undefined,
        delivery_notes: deliveryNotes.trim() || undefined,
        items: cart.map(item => ({
          inventory_item_id: item.inventory_item_id,
          quantity: item.quantity
        }))
      };

      await api.post("/orders/", orderPayload);
      
      // Save delivery details for future convenience
      localStorage.setItem("7blue_delivery_address", deliveryAddress.trim());
      if (contactPhone.trim()) {
        localStorage.setItem("7blue_contact_phone", contactPhone.trim());
      }

      setSuccess(true);
      setCart([]);
      setDeliveryNotes("");
      fetchInventory(); // refresh current stock
      setTimeout(() => setSuccess(false), 5000);
    } catch (error) {
      console.error("Order failed:", error);
      setErrorMsg(error.response?.data?.detail || error.message || "Failed to submit order. Please verify stock.");
    } finally {
      setSubmitting(false);
    }
  };

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="w-full font-sans space-y-7 max-w-7xl mx-auto">
      
      {/* ── Hero Banner ── */}
      <div 
        className="relative rounded-3xl p-8 overflow-hidden text-white shadow-xl shadow-blue-500/10"
        style={{ background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 50%, #3b82f6 100%)' }}
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-200 bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                Pure Water Delivery
              </span>
              <span className="text-xs font-bold text-emerald-300 bg-emerald-950/40 border border-emerald-400/30 px-2.5 py-1 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live In-Stock Only
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">Order Fresh Pure Water</h1>
            <p className="text-blue-100 text-sm mt-1 max-w-lg">
              Showing only products with verified inventory stock available for immediate delivery.
            </p>
          </div>

          <div className="bg-white/15 border border-white/20 backdrop-blur-md rounded-2xl p-4 text-center min-w-[140px]">
            <p className="text-3xl font-black">{inStockProducts.length}</p>
            <p className="text-blue-200 text-xs font-semibold mt-0.5">Products in Stock</p>
          </div>
        </div>
      </div>

      {/* ── Search & Filter Bar ── */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search water bottle sizes…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all shadow-sm"
          />
        </div>

        <p className="text-xs font-semibold text-slate-500">
          Displaying <span className="text-blue-600 font-bold">{filteredProducts.length}</span> available bottle options
        </p>
      </div>

      {/* Error alert */}
      {errorMsg && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm font-medium animate-in fade-in">
          <AlertCircle size={18} className="shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* ── Catalog & Cart Grid ── */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        
        {/* Products Grid */}
        <div className="flex-1 w-full">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm h-64 animate-pulse" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-16 text-center shadow-sm">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-500">
                <Package size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">No In-Stock Products Found</h3>
              <p className="text-slate-400 text-sm max-w-sm mx-auto">
                {searchQuery ? "Try searching for a different bottle size." : "All products are currently out of stock or being replenished."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredProducts.map((item) => {
                const inCart = cart.find(c => c.inventory_item_id === item.id);
                const cartQty = inCart ? inCart.quantity : 0;
                const isMaxedOut = cartQty >= item.quantity;

                return (
                  <div 
                    key={item.id} 
                    className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      {/* Bottle Image */}
                      <div className="w-full h-44 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center mb-4 relative">
                        {item.image_url ? (
                          <img 
                            src={item.image_url} 
                            alt={item.name} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                          />
                        ) : (
                          <Package size={40} className="text-slate-300" />
                        )}
                        {/* Live Stock Badge */}
                        <div className="absolute top-3 right-3 bg-emerald-600/90 text-white backdrop-blur-sm text-xs font-black px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                          {item.quantity} in stock
                        </div>
                      </div>

                      {/* Product Name & Category */}
                      <div className="flex items-center gap-2 mb-1">
                        {item.category && (
                          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                            {item.category}
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-slate-800 text-base leading-snug mb-2">{item.name}</h3>
                    </div>

                    {/* Price and Add Button */}
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-2">
                      <div>
                        <p className="text-xs text-slate-400 font-semibold">Price per bottle</p>
                        <p className="text-xl font-black text-blue-600">
                          Rs. {(item.selling_price || 0).toFixed(2)}
                        </p>
                      </div>

                      {cartQty > 0 ? (
                        <div className="flex items-center gap-2 bg-blue-50 rounded-xl p-1 border border-blue-200">
                          <button 
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-8 h-8 flex items-center justify-center bg-white text-blue-700 rounded-lg hover:bg-blue-100 font-bold shadow-sm transition-colors"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-6 text-center font-black text-blue-900 text-sm">{cartQty}</span>
                          <button 
                            disabled={isMaxedOut}
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold shadow-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addToCart(item)}
                          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl transition-all shadow-md shadow-blue-600/20 hover:scale-105 text-sm"
                        >
                          <Plus size={16} /> Add to Order
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Order Summary Sidebar ── */}
        <div className="w-full lg:w-96 shrink-0 sticky top-6">
          <div className="bg-white p-6 rounded-3xl shadow-lg border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                <ShoppingCart className="text-blue-600" size={22} /> Your Order
              </h2>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                {cart.length} item{cart.length !== 1 ? 's' : ''}
              </span>
            </div>

            {success && (
              <div className="p-4 bg-emerald-50 text-emerald-800 rounded-2xl border border-emerald-200 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
                <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                <span>Order submitted successfully! Our team will verify and dispatch your delivery.</span>
              </div>
            )}

            {cart.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-3">
                  <ShoppingCart size={28} className="opacity-30" />
                </div>
                <p className="font-semibold text-slate-600 text-sm">Your order is empty</p>
                <p className="text-xs mt-1 text-slate-400">Add in-stock water bottles to proceed</p>
              </div>
            ) : (
              <>
                <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div 
                      key={item.inventory_item_id} 
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100 gap-3"
                    >
                      <div className="w-11 h-11 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-white flex items-center justify-center">
                        {item.image_url ? (
                          <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <Package size={16} className="text-slate-400" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-800 text-xs truncate leading-tight">{item.name}</p>
                        <p className="text-[11px] text-slate-500 font-semibold mt-0.5">Rs. {item.price.toFixed(2)} / bottle</p>
                      </div>

                      <div className="flex items-center gap-1.5 bg-white rounded-lg border border-slate-200 p-1">
                        <button 
                          onClick={() => updateQuantity(item.inventory_item_id, -1)} 
                          className="w-6 h-6 flex items-center justify-center hover:bg-slate-100 text-slate-600 rounded text-xs font-bold"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-5 text-center font-black text-xs">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.inventory_item_id, 1)} 
                          className="w-6 h-6 flex items-center justify-center hover:bg-slate-100 text-slate-600 rounded text-xs font-bold"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <button 
                        onClick={() => removeFromCart(item.inventory_item_id)} 
                        className="text-slate-300 hover:text-red-500 p-1 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* ── Delivery Details Section ── */}
                <div className="border-t border-slate-100 pt-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <MapPin size={14} className="text-blue-600" /> Delivery Details
                    </span>
                    <span className="text-[10px] text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded-full">
                      Required
                    </span>
                  </div>

                  {/* Delivery Address */}
                  <div>
                    <textarea
                      rows={2}
                      placeholder="Delivery address (e.g. No. 45, Temple Road, Colombo 03)..."
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className={`w-full p-2.5 bg-slate-50 border rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:bg-white transition-all resize-none font-medium ${
                        deliveryAddress.trim() 
                          ? "border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" 
                          : "border-amber-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                      }`}
                      required
                    />
                  </div>

                  {/* Contact Phone & Notes */}
                  <div className="grid grid-cols-1 gap-2">
                    <div className="relative">
                      <Phone size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="tel"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={15}
                        placeholder="Contact phone (numbers only, e.g. 0771234567)"
                        value={contactPhone}
                        onChange={(e) => {
                          const onlyNums = e.target.value.replace(/[^0-9]/g, "");
                          setContactPhone(onlyNums);
                        }}
                        className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
                      />
                    </div>
                    <div className="relative">
                      <FileText size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Delivery notes or landmarks (optional)"
                        value={deliveryNotes}
                        onChange={(e) => setDeliveryNotes(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2">
                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <span>Subtotal</span>
                    <span>Rs. {total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <span>Delivery</span>
                    <span className="text-emerald-600 font-bold">FREE</span>
                  </div>
                  <div className="flex justify-between items-center text-lg font-black text-slate-900 pt-2 border-t border-slate-100">
                    <span>Total Amount</span>
                    <span className="text-blue-600">Rs. {total.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={submitOrder}
                  disabled={submitting || !deliveryAddress.trim()}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 px-4 rounded-2xl shadow-lg shadow-blue-600/20 transition-all hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed flex justify-center items-center gap-2 cursor-pointer text-base"
                >
                  {submitting ? (
                    <>
                      <RefreshCw size={18} className="animate-spin" /> Placing Order…
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={18} /> Confirm & Place Order
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default CustomerOrderPage;
