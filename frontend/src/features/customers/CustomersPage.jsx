import React, { useState, useEffect } from "react";
import { getCustomers, createCustomer } from "../../services/customerService";
import { Users, Plus, Phone, Mail, X } from "lucide-react";

const CustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: "", phone: "", email: "" });

  const fetchCustomers = async () => {
    try {
      const data = await getCustomers();
      setCustomers(data);
    } catch (err) {
      alert("Failed to load customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCustomers(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        phone: formData.phone || null,
        email: formData.email || null
      };
      await createCustomer(payload);
      setShowModal(false);
      setFormData({ name: "", phone: "", email: "" });
      fetchCustomers();
    } catch (err) {
      alert("Error saving customer");
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto font-sans">
      <div className="mb-6 flex justify-between items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            <Users className="text-blue-600" />
            Customers (CRM)
          </h1>
          <p className="text-slate-500 mt-2">Manage regular buyers and wholesale clients.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
          <Plus size={18} /> Add Customer
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
              <th className="px-6 py-4 font-semibold">Name</th>
              <th className="px-6 py-4 font-semibold">Contact Info</th>
              <th className="px-6 py-4 font-semibold text-center">Orders</th>
              <th className="px-6 py-4 font-semibold text-right">Total Spent</th>
              <th className="px-6 py-4 font-semibold">Member Since</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {loading ? <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-400">Loading...</td></tr> : null}
            {!loading && customers.length === 0 ? <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-400">No customers found.</td></tr> : null}
            
            {customers.map(c => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-medium text-slate-900">{c.name}</td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    {c.phone && <span className="text-slate-600 flex items-center gap-2"><Phone size={14}/> {c.phone}</span>}
                    {c.email && <span className="text-slate-600 flex items-center gap-2"><Mail size={14}/> {c.email}</span>}
                    {!c.phone && !c.email && <span className="text-slate-400 italic">No contact info</span>}
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600 font-medium text-center">
                  <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md">{c.total_orders}</span>
                </td>
                <td className="px-6 py-4 font-bold text-emerald-600 text-right">
                  LKR {(c.total_spent || 0).toFixed(2)}
                </td>
                <td className="px-6 py-4 text-slate-500">{new Date(c.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-900 text-lg">Add Customer</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name or Company</label>
                <input required type="text" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Phone Number (Optional)</label>
                <input 
                  type="tel" 
                  inputMode="numeric" 
                  pattern="[0-9]*" 
                  maxLength={15} 
                  placeholder="e.g. 0771234567"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20" 
                  value={formData.phone} 
                  onChange={e => setFormData({...formData, phone: e.target.value.replace(/[^0-9]/g, "")})} 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Email Address (Optional)</label>
                <input type="email" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className="mt-4 flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-sm">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default CustomersPage;
