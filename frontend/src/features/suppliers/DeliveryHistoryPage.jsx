import React, { useState, useEffect } from "react";
import { getPurchaseBatches, getSuppliers } from "../../services/supplierService";
import { getInventoryItems } from "../../services/inventoryService";
import { History, PackagePlus } from "lucide-react";
import { Link } from "react-router-dom";

const DeliveryHistoryPage = () => {
  const [batches, setBatches] = useState([]);
  const [suppliers, setSuppliers] = useState({});
  const [inventory, setInventory] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [batchesData, suppliersData, inventoryData] = await Promise.all([
        getPurchaseBatches(),
        getSuppliers(),
        getInventoryItems()
      ]);
      
      // Sort batches by newest first
      const sortedBatches = batchesData.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setBatches(sortedBatches);
      
      const supMap = {};
      suppliersData.forEach(s => supMap[s.id] = s.name);
      setSuppliers(supMap);
      
      const invMap = {};
      inventoryData.forEach(i => invMap[i.id] = i.name);
      setInventory(invMap);
    } catch (err) {
      alert("Failed to load delivery history data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  return (
    <div className="w-full max-w-7xl mx-auto font-sans">
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            <History className="text-blue-600" />
            Delivery History
          </h1>
          <p className="text-slate-500 mt-2">View log of all incoming purchase batches and deliveries.</p>
        </div>
        <div>
          <Link to="/suppliers" className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors shadow-sm font-medium">
            <PackagePlus size={18} /> Log New Delivery
          </Link>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                <th className="px-6 py-4 font-semibold">Date & Time</th>
                <th className="px-6 py-4 font-semibold">Supplier</th>
                <th className="px-6 py-4 font-semibold">Item</th>
                <th className="px-6 py-4 font-semibold text-right">Qty</th>
                <th className="px-6 py-4 font-semibold text-right">Unit Cost</th>
                <th className="px-6 py-4 font-semibold text-right">Total Cost</th>
                <th className="px-6 py-4 font-semibold">Reference / Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr><td colSpan="7" className="px-6 py-8 text-center text-slate-400">Loading data...</td></tr>
              ) : batches.length === 0 ? (
                <tr><td colSpan="7" className="px-6 py-8 text-center text-slate-400">No deliveries logged yet.</td></tr>
              ) : (
                batches.map(b => (
                  <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                      <div className="font-medium text-slate-900">{new Date(b.created_at).toLocaleDateString()}</div>
                      <div className="text-xs">{new Date(b.created_at).toLocaleTimeString()}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {suppliers[b.supplier_id] || `Unknown (${b.supplier_id})`}
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {inventory[b.inventory_item_id] || `Unknown (${b.inventory_item_id})`}
                    </td>
                    <td className="px-6 py-4 text-slate-900 font-semibold text-right">
                      {b.quantity}
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-right">
                      LKR {b.unit_cost.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-slate-900 font-bold text-right bg-slate-50/50">
                      LKR {(b.quantity * b.unit_cost).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {b.reference_number || <span className="italic text-slate-400">None</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default DeliveryHistoryPage;
