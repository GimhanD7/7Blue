import React, { useState, useEffect } from "react";
import { getInventoryItems } from "../../services/inventoryService";
import { getCustomers, createCustomer } from "../../services/customerService";
import { createSale } from "../../services/salesService";
import { ShoppingCart, Plus, Minus, Trash2, CreditCard, Banknote, RefreshCw, CheckCircle2 } from "lucide-react";

const SalesPage = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [completedSale, setCompletedSale] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");
  const [newCustomerEmail, setNewCustomerEmail] = useState("");
  const [customerSearchQuery, setCustomerSearchQuery] = useState("");
  const [isCustomerDropdownOpen, setIsCustomerDropdownOpen] = useState(false);

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(customerSearchQuery.toLowerCase()) || 
    (c.phone && c.phone.includes(customerSearchQuery))
  );
  
  // Fetch available inventory and customers
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const items = await getInventoryItems();
      const sellableItems = items.filter(item => item.selling_price > 0);
      setProducts(sellableItems);
      
      const custData = await getCustomers();
      setCustomers(custData);
    } catch (err) {
      setError("Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Cart operations
  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      if (existingItem.cartQty >= product.quantity) {
        alert("Cannot add more than available stock!");
        return;
      }
      setCart(cart.map(item => 
        item.id === product.id 
          ? { ...item, cartQty: item.cartQty + 1, subtotal: (item.cartQty + 1) * item.selling_price } 
          : item
      ));
    } else {
      if (product.quantity <= 0) {
        alert("This item is out of stock!");
        return;
      }
      setCart([...cart, { ...product, cartQty: 1, subtotal: product.selling_price }]);
    }
  };

  const updateCartQty = (productId, delta) => {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    
    const newQty = item.cartQty + delta;
    if (newQty <= 0) {
      removeFromCart(productId);
      return;
    }
    if (newQty > item.quantity) {
      alert("Cannot add more than available stock!");
      return;
    }
    
    setCart(cart.map(i => 
      i.id === productId 
        ? { ...i, cartQty: newQty, subtotal: newQty * i.selling_price } 
        : i
    ));
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.subtotal, 0);

  // Checkout
  const handleCheckout = async (paymentMethod) => {
    if (cart.length === 0) return;
    setIsProcessing(true);
    try {
      let finalCustomerId = selectedCustomer ? (selectedCustomer === "NEW" ? null : parseInt(selectedCustomer)) : null;
      let finalCustomerName = "Walk-in Customer";
      
      if (selectedCustomer === "NEW") {
        if (!newCustomerName.trim()) {
          throw new Error("Please enter a name for the new customer.");
        }
        const newCust = await createCustomer({
          name: newCustomerName,
          phone: newCustomerPhone || null,
          email: newCustomerEmail || null
        });
        finalCustomerId = newCust.id;
        finalCustomerName = newCust.name;
      } else if (selectedCustomer) {
        finalCustomerName = customers.find(c => c.id == selectedCustomer)?.name || "Walk-in Customer";
      }

      const saleData = {
        payment_method: paymentMethod,
        customer_id: finalCustomerId,
        items: cart.map(item => ({
          inventory_item_id: item.id,
          quantity: item.cartQty
        }))
      };
      const res = await createSale(saleData);
      
      setCompletedSale({
        id: res.id || Math.floor(Math.random() * 1000000),
        total: cartTotal,
        paymentMethod: paymentMethod,
        items: [...cart],
        date: new Date().toLocaleString(),
        customer: finalCustomerName
      });
      
      setShowSuccess(true);
      setCart([]);
      setNewCustomerName("");
      setNewCustomerPhone("");
      setNewCustomerEmail("");
      if (selectedCustomer === "NEW") {
        setSelectedCustomer("");
      }
      setCustomerSearchQuery("");
      setIsCustomerDropdownOpen(false);
      fetchProducts(); // Refresh inventory
    } catch (err) {
      alert(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (showSuccess && completedSale) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center font-sans">
        
        {/* Printable Area */}
        <div id="printable-receipt" className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 max-w-sm w-full mb-6">
          <div className="text-center mb-6 border-b border-dashed border-slate-300 pb-6">
            <img src="/logo.jpeg" alt="7BLUE" className="h-10 w-auto mx-auto mb-2" />
            <p className="text-sm text-slate-500 mt-1">Receipt #{completedSale.id}</p>
            <p className="text-sm text-slate-500">{completedSale.date}</p>
          </div>
          
          <div className="mb-4">
            <p className="text-sm text-slate-600 font-medium">Customer: <span className="text-slate-900">{completedSale.customer}</span></p>
            <p className="text-sm text-slate-600 font-medium">Payment: <span className="text-slate-900">{completedSale.paymentMethod}</span></p>
          </div>

          <table className="w-full text-sm mb-6">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="text-left py-2 font-medium">Item</th>
                <th className="text-center py-2 font-medium">Qty</th>
                <th className="text-right py-2 font-medium">Price</th>
              </tr>
            </thead>
            <tbody>
              {completedSale.items.map((item, idx) => (
                <tr key={idx} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 text-slate-800 font-medium">{item.name}</td>
                  <td className="py-3 text-slate-600 text-center">{item.cartQty}</td>
                  <td className="py-3 text-slate-800 text-right">LKR {(item.selling_price * item.cartQty).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-slate-800 pt-4 flex justify-between items-center">
            <span className="font-bold text-slate-600 uppercase tracking-wider text-sm">Total</span>
            <span className="text-2xl font-black text-slate-900">LKR {completedSale.total.toFixed(2)}</span>
          </div>
          
          <div className="text-center mt-8 pt-6 border-t border-dashed border-slate-300">
            <p className="text-sm text-slate-500 font-medium">Thank you for your business!</p>
          </div>
        </div>

        {/* Action Buttons (Not Printed) */}
        <div className="flex gap-4 no-print">
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-all shadow-lg"
          >
            <Banknote size={20} /> Print Receipt
          </button>
          
          <button 
            onClick={() => {
              setShowSuccess(false);
              setCompletedSale(null);
            }} 
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-lg"
          >
            <Plus size={20} /> New Sale
          </button>
        </div>
        
      </div>
    );
  }

  return (
    <div className="w-full h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-6 font-sans">
      
      {/* Left Pane: Product Catalog */}
      <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="font-bold text-slate-900 text-lg">Products</h2>
          <button onClick={fetchProducts} className="text-slate-400 hover:text-blue-600 transition-colors">
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1 bg-slate-50/50">
          {error && <div className="text-red-500 mb-4">{error}</div>}
          
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {products.map(product => {
              const inStock = product.quantity > 0;
              return (
                <div 
                  key={product.id}
                  onClick={() => inStock && addToCart(product)}
                  className={`relative p-4 rounded-xl border ${inStock ? 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-md cursor-pointer' : 'border-slate-200 bg-slate-100 opacity-60 cursor-not-allowed'} transition-all flex flex-col items-center text-center`}
                >
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 mb-3 overflow-hidden">
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <ShoppingCart size={28} />
                    )}
                  </div>
                  <h3 className="font-semibold text-slate-800 text-sm mb-1">{product.name}</h3>
                  <p className="text-blue-600 font-bold">LKR {product.selling_price.toFixed(2)}</p>
                  
                  <div className="mt-3 text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-md w-full">
                    Stock: {product.quantity}
                  </div>
                  
                  {!inStock && (
                    <div className="absolute inset-0 bg-white/40 flex items-center justify-center rounded-xl backdrop-blur-[1px]">
                      <span className="bg-red-100 text-red-700 font-bold text-xs px-3 py-1 rounded-full border border-red-200">OUT OF STOCK</span>
                    </div>
                  )}
                </div>
              );
            })}
            
            {!loading && products.length === 0 && (
              <div className="col-span-full text-center py-12 text-slate-400">
                No sellable products found. Add selling prices to inventory items.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Pane: Cart & Checkout */}
      <div className="w-full md:w-96 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden shrink-0">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
          <ShoppingCart size={20} className="text-blue-600" />
          <h2 className="font-bold text-slate-900 text-lg">Current Sale</h2>
          <span className="ml-auto bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
            {cart.length} items
          </span>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-slate-50/30">
          {cart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-3">
              <ShoppingCart size={48} className="opacity-20" />
              <p>Cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.name} className="w-8 h-8 rounded object-cover border border-slate-200 shrink-0" />
                    ) : (
                      <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-400 border border-slate-200 shrink-0">
                        <ShoppingCart size={14} />
                      </div>
                    )}
                    <span className="font-semibold text-slate-800 text-sm leading-tight">{item.name}</span>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="flex justify-between items-end">
                  <div className="flex items-center gap-3 bg-slate-50 rounded-lg p-1 border border-slate-100">
                    <button onClick={() => updateCartQty(item.id, -1)} className="w-6 h-6 flex items-center justify-center text-slate-500 hover:bg-white rounded hover:shadow-sm">
                      <Minus size={14} />
                    </button>
                    <span className="font-semibold text-slate-700 text-sm min-w-[1rem] text-center">{item.cartQty}</span>
                    <button onClick={() => updateCartQty(item.id, 1)} className="w-6 h-6 flex items-center justify-center text-slate-500 hover:bg-white rounded hover:shadow-sm">
                      <Plus size={14} />
                    </button>
                  </div>
                  <span className="font-bold text-slate-900">LKR {item.subtotal.toFixed(2)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Checkout Section */}
        <div className="border-t border-slate-200 p-6 bg-white">
          <div className="mb-4">
            <div className="relative mb-3">
              <input
                type="text"
                placeholder="Search customer by name or phone..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 text-sm text-slate-700 font-medium"
                value={isCustomerDropdownOpen ? customerSearchQuery : (selectedCustomer === "NEW" ? "+ Create New Customer" : (selectedCustomer ? customers.find(c => c.id == selectedCustomer)?.name : "Walk-in Customer"))}
                onChange={(e) => {
                  setCustomerSearchQuery(e.target.value);
                  setIsCustomerDropdownOpen(true);
                  if (!e.target.value) setSelectedCustomer("");
                }}
                onFocus={() => {
                  setIsCustomerDropdownOpen(true);
                  setCustomerSearchQuery("");
                }}
                onBlur={() => setTimeout(() => setIsCustomerDropdownOpen(false), 200)}
              />
              {isCustomerDropdownOpen && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  <div 
                    className="px-3 py-2 text-sm text-slate-700 hover:bg-blue-50 cursor-pointer"
                    onMouseDown={() => { setSelectedCustomer(""); setCustomerSearchQuery("Walk-in Customer"); setIsCustomerDropdownOpen(false); }}
                  >
                    Walk-in Customer
                  </div>
                  {filteredCustomers.map(c => (
                    <div 
                      key={c.id} 
                      className="px-3 py-2 text-sm text-slate-700 hover:bg-blue-50 cursor-pointer flex justify-between"
                      onMouseDown={() => { setSelectedCustomer(c.id); setCustomerSearchQuery(c.name); setIsCustomerDropdownOpen(false); }}
                    >
                      <span>{c.name}</span>
                      {c.phone && <span className="text-slate-400 text-xs">{c.phone}</span>}
                    </div>
                  ))}
                  <div 
                    className="px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 cursor-pointer border-t border-slate-100"
                    onMouseDown={() => { setSelectedCustomer("NEW"); setCustomerSearchQuery("+ Create New Customer"); setIsCustomerDropdownOpen(false); }}
                  >
                    + Create New Customer
                  </div>
                </div>
              )}
            </div>
            
            {selectedCustomer === "NEW" && (
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col gap-2 mb-3">
                <input 
                  type="text" 
                  placeholder="Customer Name *" 
                  className="w-full px-3 py-2 border border-slate-200 rounded outline-none focus:border-blue-500 text-sm"
                  value={newCustomerName}
                  onChange={(e) => setNewCustomerName(e.target.value)}
                />
                <input 
                  type="tel" 
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={15}
                  placeholder="Phone Number (numbers only, optional)" 
                  className="w-full px-3 py-2 border border-slate-200 rounded outline-none focus:border-blue-500 text-sm"
                  value={newCustomerPhone}
                  onChange={(e) => setNewCustomerPhone(e.target.value.replace(/[^0-9]/g, ""))}
                />
                <input 
                  type="email" 
                  placeholder="Email Address (Optional)" 
                  className="w-full px-3 py-2 border border-slate-200 rounded outline-none focus:border-blue-500 text-sm"
                  value={newCustomerEmail}
                  onChange={(e) => setNewCustomerEmail(e.target.value)}
                />
              </div>
            )}
          </div>
          
          <div className="flex justify-between items-center mb-6">
            <span className="text-slate-500 font-medium">Grand Total</span>
            <span className="text-3xl font-bold text-blue-600">LKR {cartTotal.toFixed(2)}</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => handleCheckout("Cash")}
              disabled={cart.length === 0 || isProcessing}
              className="w-full py-3 flex items-center justify-center gap-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-xl font-bold transition-colors disabled:opacity-50"
            >
              <Banknote size={20} /> Cash
            </button>
            <button 
              onClick={() => handleCheckout("Card")}
              disabled={cart.length === 0 || isProcessing}
              className="w-full py-3 flex items-center justify-center gap-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 rounded-xl font-bold transition-colors disabled:opacity-50"
            >
              <CreditCard size={20} /> Card
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesPage;
