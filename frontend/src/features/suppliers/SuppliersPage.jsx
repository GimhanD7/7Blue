import React, { useState, useEffect } from "react";
import { getSuppliers, createSupplier, createPurchaseBatch } from "../../services/supplierService";
import { getInventoryItems } from "../../services/inventoryService";
import { Truck, Plus, X, PackagePlus, History } from "lucide-react";
import { Link } from "react-router-dom";

const SuppliersPage = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  
  const [supplierForm, setSupplierForm] = useState({ name: "", contact_info: "" });
  const [batchForm, setBatchForm] = useState({ supplier_id: "", inventory_item_id: "", quantity: 0, unit_cost: 0, reference_number: "" });

  const fetchData = async () => {
    try {
      setSuppliers(await getSuppliers());
      setInventory(await getInventoryItems());
    } catch (err) {
      alert("Failed to load data");
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSaveSupplier = async (e) => {
    e.preventDefault();
    try {
      await createSupplier(supplierForm);
      setShowSupplierModal(false);
      fetchData();
    } catch (err) { alert("Error saving supplier"); }
  };

  const handleSaveBatch = async (e) => {
    e.preventDefault();
    try {
      await createPurchaseBatch({
        ...batchForm,
        supplier_id: parseInt(batchForm.supplier_id),
        inventory_item_id: parseInt(batchForm.inventory_item_id),
        quantity: parseInt(batchForm.quantity),
        unit_cost: parseFloat(batchForm.unit_cost)
      });
      setShowBatchModal(false);
      alert("Delivery logged! Inventory stock has been automatically increased.");
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="w-full max-w-7xl mx-auto font-sans">
      <div className="mb-6 flex justify-between items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            <Truck className="text-blue-600" />
            Suppliers & Deliveries
          </h1>
          <p className="text-slate-500 mt-2">Manage vendors and log incoming purchase batches.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowSupplierModal(true)} className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors shadow-sm">
            <Plus size={18} /> Add Supplier
          </button>
          <Link to="/delivery-history" className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors shadow-sm font-medium">
            <History size={18} /> View History
          </Link>
          <button onClick={() => setShowBatchModal(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium">
            <PackagePlus size={18} /> Log Delivery
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
              <th className="px-6 py-4 font-semibold">Supplier Name</th>
              <th className="px-6 py-4 font-semibold">Contact Info</th>
              <th className="px-6 py-4 font-semibold">Added On</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {suppliers.length === 0 ? <tr><td colSpan="3" className="px-6 py-8 text-center text-slate-400">No suppliers found.</td></tr> : null}
            {suppliers.map(s => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-bold text-slate-900">{s.name}</td>
                <td className="px-6 py-4 text-slate-600">{s.contact_info || <span className="text-slate-400 italic">None</span>}</td>
                <td className="px-6 py-4 text-slate-500">{new Date(s.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showSupplierModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-900 text-lg">Add Supplier</h3>
              <button onClick={() => setShowSupplierModal(false)} className="text-slate-400 hover:text-slate-700"><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveSupplier} className="p-6 flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Company Name</label>
                <input required type="text" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20" value={supplierForm.name} onChange={e => setSupplierForm({...supplierForm, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Contact Info (Phone/Email/Address)</label>
                <textarea className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20" value={supplierForm.contact_info} onChange={e => setSupplierForm({...supplierForm, contact_info: e.target.value})} />
              </div>
              <div className="mt-4 flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowSupplierModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-sm">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showBatchModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-900 text-lg">Log Incoming Delivery</h3>
              <button onClick={() => setShowBatchModal(false)} className="text-slate-400 hover:text-slate-700"><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveBatch} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Supplier</label>
                  <select required className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20" value={batchForm.supplier_id} onChange={e => setBatchForm({...batchForm, supplier_id: e.target.value})}>
                    <option value="">-- Select --</option>
                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Inventory Item</label>
                  <select required className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20" value={batchForm.inventory_item_id} onChange={e => setBatchForm({...batchForm, inventory_item_id: e.target.value})}>
                    <option value="">-- Select --</option>
                    {inventory.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Quantity Received</label>
                  <input required type="number" min="1" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20" value={batchForm.quantity} onChange={e => setBatchForm({...batchForm, quantity: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Total Unit Cost (LKR)</label>
                  <input required type="number" step="0.01" min="0" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20" value={batchForm.unit_cost} onChange={e => setBatchForm({...batchForm, unit_cost: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Reference Number / Invoice (Optional)</label>
                <input type="text" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20" value={batchForm.reference_number} onChange={e => setBatchForm({...batchForm, reference_number: e.target.value})} />
              </div>
              <div className="mt-4 flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowBatchModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-sm">Log Delivery</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default SuppliersPage;
