import React, { useState, useEffect } from "react";
import { getInventoryItems, createInventoryItem, updateInventoryItem, adjustInventoryStock } from "../../services/inventoryService";
import { useAuth } from "../../context/AuthContext";
import { Package, Plus, Edit2, AlertTriangle, RefreshCw, X, TrendingUp, TrendingDown, DollarSign, Layers } from "lucide-react";

const InventoryPage = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Modal states
  const [showItemModal, setShowItemModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  
  // Form states
  const initialFormState = { 
    name: "", quantity: 0, low_stock_threshold: 10, 
    selling_price: 0, cost_price: 0, category: "Finished Good", unit_type: "Bottle", image_url: "" 
  };
  const [formData, setFormData] = useState(initialFormState);
  const [adjustData, setAdjustData] = useState({ quantity_change: 0, reason: "" });

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await getInventoryItems();
      setItems(data);
      setError("");
    } catch (err) {
      setError("Failed to load inventory items.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const openAddItem = () => {
    setFormData(initialFormState);
    setCurrentItem(null);
    setShowItemModal(true);
  };

  const openEditItem = (item) => {
    setFormData({ 
      name: item.name, 
      quantity: item.quantity, 
      low_stock_threshold: item.low_stock_threshold,
      selling_price: item.selling_price || 0,
      cost_price: item.cost_price || 0,
      category: item.category || "",
      unit_type: item.unit_type || "",
      image_url: item.image_url || ""
    });
    setCurrentItem(item);
    setShowItemModal(true);
  };

  const openAdjustStock = (item) => {
    setAdjustData({ quantity_change: 0, reason: "" });
    setCurrentItem(item);
    setShowAdjustModal(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    try {
      // Clean up empty numbers to null if needed, or leave as is
      const dataToSave = { ...formData };
      if (currentItem) {
        await updateInventoryItem(currentItem.id, dataToSave);
      } else {
        await createInventoryItem(dataToSave);
      }
      setShowItemModal(false);
      fetchItems();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    try {
      await adjustInventoryStock(currentItem.id, parseInt(adjustData.quantity_change, 10), adjustData.reason);
      setShowAdjustModal(false);
      fetchItems();
    } catch (err) {
      alert(err.message);
    }
  };

  // Calculations for analytics
  const totalItems = items.length;
  const totalStock = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalValue = items.reduce((sum, item) => sum + (item.quantity * (item.cost_price || 0)), 0);

  return (
    <div className="w-full max-w-7xl mx-auto font-sans">
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            <Package className="text-blue-600" />
            Inventory & Asset Tracking
          </h1>
          <p className="text-slate-500 mt-2">Manage products, raw materials, and view total inventory value.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={fetchItems}
            disabled={loading}
            className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 hover:text-blue-600 transition-colors shadow-sm disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          {user?.role === 'admin' && (
            <button 
              onClick={openAddItem}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Plus size={18} />
              Add Item
            </button>
          )}
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Layers size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Unique Items</p>
            <p className="text-2xl font-bold text-slate-900">{totalItems}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Package size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Units in Stock</p>
            <p className="text-2xl font-bold text-slate-900">{totalStock}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Est. Inventory Value (Avg. Cost)</p>
            <p className="text-2xl font-bold text-slate-900">LKR {totalValue.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 shadow-sm">
          {error}
        </div>
      )}

      {/* Main Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                <th className="px-6 py-4 font-semibold">Item & Category</th>
                <th className="px-6 py-4 font-semibold">Stock Level</th>
                <th className="px-6 py-4 font-semibold">Avg. Cost / Sell</th>
                <th className="px-6 py-4 font-semibold">Total Value</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading && items.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-400">
                    <RefreshCw className="animate-spin mx-auto mb-3" size={24} />
                    Loading inventory...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                    No items found. Admin can add new items.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const isLowStock = item.quantity <= item.low_stock_threshold;
                  const itemTotalValue = item.quantity * (item.cost_price || 0);
                  
                  return (
                    <tr key={item.id} className={`hover:bg-slate-50 transition-colors ${isLowStock ? 'bg-red-50/30' : ''}`}>
                      <td className="px-6 py-4 font-medium text-slate-800">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center bg-slate-100 border border-slate-200 shrink-0">
                            {item.image_url ? (
                              <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                            ) : (
                              <Package size={20} className="text-slate-400" />
                            )}
                          </div>
                          <div>
                            {item.name}
                            <div className="text-xs text-slate-500 font-normal mt-1 flex items-center gap-2">
                              <span className="bg-slate-100 px-2 py-0.5 rounded">{item.category || 'Uncategorized'}</span>
                              <span>Unit: {item.unit_type || 'N/A'}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-lg font-bold ${isLowStock ? 'text-red-600' : 'text-slate-900'}`}>
                            {item.quantity}
                          </span>
                          {isLowStock && <AlertTriangle size={16} className="text-red-500" />}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">Min: {item.low_stock_threshold}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-slate-900">Avg. Cost: <span className="font-medium">LKR {(item.cost_price || 0).toFixed(2)}</span></div>
                        <div className="text-slate-500 text-xs mt-1">Sell: LKR {(item.selling_price || 0).toFixed(2)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-emerald-700">LKR {itemTotalValue.toFixed(2)}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => openAdjustStock(item)}
                            className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
                          >
                            <TrendingUp size={14} /> / <TrendingDown size={14} /> Adjust
                          </button>
                          {user?.role === 'admin' && (
                            <button 
                              onClick={() => openEditItem(item)}
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Edit Item"
                            >
                              <Edit2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Item Modal (Add/Edit) */}
      {showItemModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0 z-10">
              <h3 className="font-bold text-slate-900 text-lg">
                {currentItem ? "Edit Inventory Item" : "Add New Inventory Item"}
              </h3>
              <button onClick={() => setShowItemModal(false)} className="text-slate-400 hover:text-slate-700">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveItem} className="p-6">
              
              <div className="mb-6">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b pb-2">Basic Info</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="col-span-1 md:col-span-2">
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Item Name</label>
                    <input 
                      type="text" required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                      value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Category</label>
                    <select 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                      value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                    >
                      <option value="Finished Good">Finished Good</option>
                      <option value="Raw Material">Raw Material</option>
                      <option value="Packaging">Packaging</option>
                      <option value="Equipment">Equipment</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Unit Type</label>
                    <input 
                      type="text" placeholder="e.g. Bottle, Pack, Gallon"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                      value={formData.unit_type} onChange={e => setFormData({...formData, unit_type: e.target.value})}
                    />
                  </div>
                  <div className="col-span-1 md:col-span-2">
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Image URL</label>
                    <input 
                      type="text" placeholder="/images/products/bottle.png or https://..."
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                      value={formData.image_url} onChange={e => setFormData({...formData, image_url: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b pb-2">Stock & Pricing</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {!currentItem && (
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Initial Quantity</label>
                      <input 
                        type="number" min="0" required
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                        value={formData.quantity} onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Low Stock Threshold</label>
                    <input 
                      type="number" min="0" required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                      value={formData.low_stock_threshold} onChange={e => setFormData({...formData, low_stock_threshold: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1">
                      Avg. Cost Price (LKR)
                      <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-normal" title="Calculated automatically when new deliveries are logged via Suppliers">Auto-calculated</span>
                    </label>
                    <input 
                      type="number" step="0.01" min="0"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                      value={formData.cost_price} onChange={e => setFormData({...formData, cost_price: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Selling Price (LKR)</label>
                    <input 
                      type="number" step="0.01" min="0"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                      value={formData.selling_price} onChange={e => setFormData({...formData, selling_price: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowItemModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-sm flex items-center gap-2">
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Adjust Stock Modal */}
      {showAdjustModal && currentItem && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-900 text-lg">Adjust Stock: {currentItem.name}</h3>
              <button onClick={() => setShowAdjustModal(false)} className="text-slate-400 hover:text-slate-700">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAdjustStock} className="p-6">
              <div className="mb-4 bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center">
                <span className="text-slate-600 font-medium">Current Quantity:</span>
                <span className="text-xl font-bold text-slate-900">{currentItem.quantity}</span>
              </div>
              <div className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Quantity Change (+ or -)</label>
                  <input 
                    type="number" required placeholder="e.g. 10 or -5"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none font-medium"
                    value={adjustData.quantity_change} 
                    onChange={e => setAdjustData({...adjustData, quantity_change: e.target.value})}
                  />
                  <p className="text-xs text-slate-500 mt-1">Use a negative number to record sales/spillage.</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Reason for Adjustment</label>
                  <input 
                    type="text" required placeholder="e.g. Restock delivery, Sale, Damaged"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                    value={adjustData.reason} onChange={e => setAdjustData({...adjustData, reason: e.target.value})}
                  />
                </div>
              </div>
              <div className="mt-8 flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowAdjustModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-sm">
                  Apply Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryPage;
