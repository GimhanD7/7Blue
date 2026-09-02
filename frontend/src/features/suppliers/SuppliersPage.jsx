import React, { useState, useEffect } from "react";
import { getSuppliers, createSupplier, createPurchaseBatch } from "../../services/supplierService";
import { getInventoryItems } from "../../services/inventoryService";
import { Truck, Plus, X, PackagePlus, History, Search, RefreshCw, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";

const SuppliersPage = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [modalError, setModalError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  const [supplierForm, setSupplierForm] = useState({ name: "", contact_info: "" });
  const [batchForm, setBatchForm] = useState({ supplier_id: "", inventory_item_id: "", quantity: "", unit_cost: "", reference_number: "" });

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [suppliersData, inventoryData] = await Promise.all([
        getSuppliers(),
        getInventoryItems()
      ]);
      setSuppliers(suppliersData);
      setInventory(inventoryData);
    } catch (err) {
      console.error("Failed to load suppliers data:", err);
      setError(err.message || "Failed to load supplier records. Please check your backend connection or log in again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveSupplier = async (e) => {
    e.preventDefault();
    setModalError(null);
    setSubmitting(true);
    try {
      await createSupplier(supplierForm);
      setShowSupplierModal(false);
      setSupplierForm({ name: "", contact_info: "" });
      fetchData();
    } catch (err) {
      setModalError(err.message || "Error saving supplier");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveBatch = async (e) => {
    e.preventDefault();
    setModalError(null);
    setSubmitting(true);
    try {
      await createPurchaseBatch({
        ...batchForm,
        supplier_id: parseInt(batchForm.supplier_id),
        inventory_item_id: parseInt(batchForm.inventory_item_id),
        quantity: parseInt(batchForm.quantity),
        unit_cost: parseFloat(batchForm.unit_cost)
      });
      setShowBatchModal(false);
      setBatchForm({ supplier_id: "", inventory_item_id: "", quantity: "", unit_cost: "", reference_number: "" });
      fetchData();
    } catch (err) {
      setModalError(err.message || "Failed to log delivery batch");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredSuppliers = suppliers.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.contact_info && s.contact_info.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="w-full max-w-7xl mx-auto font-sans">
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            <Truck className="text-blue-600" />
            Suppliers & Deliveries
          </h1>
          <p className="text-slate-500 mt-2">Manage vendors, restock batches, and track incoming shipments.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => { setModalError(null); setShowSupplierModal(true); }} 
            className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors shadow-sm font-medium cursor-pointer"
          >
            <Plus size={18} /> Add Supplier
          </button>
          <Link to="/delivery-history" className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors shadow-sm font-medium">
            <History size={18} /> View History
          </Link>
          <button 
            onClick={() => { setModalError(null); setShowBatchModal(true); }} 
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors shadow-sm font-medium cursor-pointer"
          >
            <PackagePlus size={18} /> Log Delivery
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-2xl border border-red-200 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="text-red-600 shrink-0" size={20} />
            <span className="text-sm font-medium">{error}</span>
          </div>
          <button 
            onClick={fetchData} 
            className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg text-xs font-bold transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Search Header */}
      <div className="bg-white border border-slate-200 border-b-0 rounded-t-2xl p-4 flex justify-between items-center shadow-sm">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search suppliers by name or contact..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          title="Refresh List"
        >
          <RefreshCw size={16} className={loading ? "animate-spin text-blue-600" : ""} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-b-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
              <th className="px-6 py-4 font-semibold">Supplier Name</th>
              <th className="px-6 py-4 font-semibold">Contact Info</th>
              <th className="px-6 py-4 font-semibold">Added On</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {loading ? (
              <tr>
                <td colSpan="3" className="px-6 py-12 text-center text-slate-400">
                  <RefreshCw className="animate-spin mx-auto mb-2 text-blue-600" size={24} />
                  Loading suppliers...
                </td>
              </tr>
            ) : filteredSuppliers.length === 0 ? (
              <tr>
                <td colSpan="3" className="px-6 py-8 text-center text-slate-400">
                  {searchTerm ? "No suppliers match your search." : "No suppliers registered yet."}
                </td>
              </tr>
            ) : (
              filteredSuppliers.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-900">{s.name}</td>
                  <td className="px-6 py-4 text-slate-600">{s.contact_info || <span className="text-slate-400 italic">None</span>}</td>
                  <td className="px-6 py-4 text-slate-500">{new Date(s.created_at).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Supplier Modal */}
      {showSupplierModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-900 text-lg">Add Supplier</h3>
              <button onClick={() => setShowSupplierModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer"><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveSupplier} className="p-6 flex flex-col gap-4">
              {modalError && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs border border-red-200">
                  {modalError}
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Company / Vendor Name</label>
                <input required type="text" placeholder="e.g. Acme Supplies Pvt Ltd" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 text-sm" value={supplierForm.name} onChange={e => setSupplierForm({...supplierForm, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Contact Details (Phone/Email/Address)</label>
                <textarea rows="3" placeholder="e.g. +94 77 123 4567, contact@vendor.com" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 text-sm" value={supplierForm.contact_info} onChange={e => setSupplierForm({...supplierForm, contact_info: e.target.value})} />
              </div>
              <div className="mt-4 flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowSupplierModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer text-sm">Cancel</button>
                <button type="submit" disabled={submitting} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-sm cursor-pointer text-sm disabled:opacity-60">
                  {submitting ? "Saving..." : "Save Supplier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Delivery Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-900 text-lg">Log Incoming Delivery</h3>
              <button onClick={() => setShowBatchModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer"><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveBatch} className="p-6 flex flex-col gap-4">
              {modalError && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs border border-red-200">
                  {modalError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Supplier</label>
                  <select required className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 text-sm cursor-pointer" value={batchForm.supplier_id} onChange={e => setBatchForm({...batchForm, supplier_id: e.target.value})}>
                    <option value="">-- Select Supplier --</option>
                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Inventory Item</label>
                  <select required className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 text-sm cursor-pointer" value={batchForm.inventory_item_id} onChange={e => setBatchForm({...batchForm, inventory_item_id: e.target.value})}>
                    <option value="">-- Select Item --</option>
                    {inventory.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Quantity Received</label>
                  <input required type="number" min="1" placeholder="e.g. 50" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 text-sm" value={batchForm.quantity} onChange={e => setBatchForm({...batchForm, quantity: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Unit Cost (LKR)</label>
                  <input required type="number" step="0.01" min="0" placeholder="e.g. 150.00" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 text-sm" value={batchForm.unit_cost} onChange={e => setBatchForm({...batchForm, unit_cost: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Invoice / Reference Number <span className="text-slate-400 font-normal">(Optional)</span></label>
                <input type="text" placeholder="e.g. INV-2026-089" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 text-sm" value={batchForm.reference_number} onChange={e => setBatchForm({...batchForm, reference_number: e.target.value})} />
              </div>
              <div className="mt-4 flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowBatchModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer text-sm">Cancel</button>
                <button type="submit" disabled={submitting} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-sm cursor-pointer text-sm disabled:opacity-60">
                  {submitting ? "Processing..." : "Log Delivery"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuppliersPage;
