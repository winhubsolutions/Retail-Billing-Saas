"use client";

import { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  Truck, 
  Search, 
  Plus, 
  Phone, 
  Mail, 
  Loader2, 
  X, 
  Edit, 
  Trash2, 
  Package,
  ArrowUpRight,
  TrendingUp,
  ShieldCheck
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  gstin?: string;
}

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: "",
    gstin: ""
  });

  const fetchSuppliers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/purchases/suppliers");
      setSuppliers(res.data);
    } catch {
      toast.error("Failed to fetch suppliers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (editingSupplier) {
        await axios.put(`/api/purchases/suppliers/${editingSupplier.id}`, formData);
        toast.success("Supplier updated");
      } else {
        await axios.post("/api/purchases/suppliers", formData);
        toast.success("Supplier added");
      }
      setShowModal(false);
      fetchSuppliers();
    } catch {
      toast.error("Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name,
      contactPerson: supplier.contactPerson || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
      gstin: supplier.gstin || ""
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure? This will not work if there are associated purchases.")) return;
    try {
      await axios.delete(`/api/purchases/suppliers/${id}`);
      toast.success("Supplier removed");
      fetchSuppliers();
    } catch {
      toast.error("Failed to delete supplier");
    }
  };

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.contactPerson?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
      <PageHeader 
        title="Supply Intelligence" 
        description="Manage your upstream vendors and procurement partners."
        action={
          <button 
            onClick={() => {
                setEditingSupplier(null);
                setFormData({ name: "", contactPerson: "", email: "", phone: "", address: "", gstin: "" });
                setShowModal(true);
            }}
            className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-3 shadow-xl shadow-slate-900/10 dark:shadow-none hover:bg-blue-600 dark:hover:bg-blue-500 hover:text-white transition-all active:scale-95"
          >
            <Plus className="h-4 w-4" /> Onboard Supplier
          </button>
        }
      />

      {/* Stats Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 dark:bg-blue-900/10 rounded-bl-[2.5rem] transition-transform group-hover:scale-110" />
            <TrendingUp className="h-8 w-8 text-blue-500 mb-6" />
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Total Partners</h4>
            <p className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">{suppliers.length}</p>
         </div>
         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 dark:bg-emerald-900/10 rounded-bl-[2.5rem] transition-transform group-hover:scale-110" />
            <ShieldCheck className="h-8 w-8 text-emerald-500 mb-6" />
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Verified Vendors</h4>
            <p className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">{suppliers.filter(s => s.gstin).length}</p>
         </div>
         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 dark:bg-indigo-900/10 rounded-bl-[2.5rem] transition-transform group-hover:scale-110" />
            <Package className="h-8 w-8 text-indigo-500 mb-6" />
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Active Shipments</h4>
            <p className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">0</p>
         </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden min-h-[50vh]">
        <div className="p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="relative max-w-md w-full group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Filter Partners or Reps..." 
                className="w-full pl-16 pr-6 py-5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs font-bold outline-none ring-offset-background placeholder:text-slate-300 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all uppercase tracking-tight"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-3">
               <button className="h-12 px-6 flex items-center gap-2 bg-slate-100 dark:bg-slate-800 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 active:scale-95 transition-all">
                  Export Directory
               </button>
            </div>
        </div>

        {loading ? (
          <div className="py-40 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
            <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] animate-pulse">Syncing Vendor Grid...</p>
          </div>
        ) : filteredSuppliers.length === 0 ? (
          <div className="py-40 text-center px-10">
            <div className="inline-flex h-24 w-24 items-center justify-center rounded-[2.5rem] bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 mb-8 shadow-sm">
              <Truck className="h-10 w-10 text-slate-200" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Supply Chain Empty</h2>
            <p className="text-slate-400 text-sm font-medium max-w-sm mx-auto leading-relaxed uppercase tracking-tight">
              Onboard your first upstream supplier to begin managing procurement and inventory inflows.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                  <th className="px-10 py-6">Partner Entity</th>
                  <th className="px-10 py-6">Representative</th>
                  <th className="px-10 py-6">Contact / Channel</th>
                  <th className="px-10 py-6">Compliance</th>
                  <th className="px-10 py-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors group">
                    <td className="px-10 py-8">
                       <div className="flex items-center gap-5">
                          <div className="h-12 w-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 flex items-center justify-center text-blue-600 shadow-sm group-hover:scale-110 transition-transform">
                             <Truck className="h-5 w-5" />
                          </div>
                          <div>
                             <p className="font-black text-sm text-slate-900 dark:text-white uppercase tracking-tight">{supplier.name}</p>
                             <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5 tracking-widest truncate max-w-[150px]">{supplier.address || 'Address Unset'}</p>
                          </div>
                       </div>
                    </td>
                    <td className="px-10 py-8">
                       <p className="text-xs font-black text-slate-700 dark:text-slate-200 uppercase tracking-tight">{supplier.contactPerson || 'Direct Entity'}</p>
                    </td>
                    <td className="px-10 py-8">
                       <div className="space-y-1.5">
                          <div className="flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-400">
                             <Phone className="h-3.5 w-3.5 text-slate-300" />
                             {supplier.phone || 'N/A'}
                          </div>
                          {supplier.email && (
                            <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
                               <Mail className="h-3.5 w-3.5 text-slate-300" />
                               {supplier.email.toLowerCase()}
                            </div>
                          )}
                       </div>
                    </td>
                    <td className="px-10 py-8">
                       <span className={cn(
                         "px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border",
                         supplier.gstin 
                         ? "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900" 
                         : "bg-slate-50 text-slate-400 border-slate-100 dark:bg-slate-800 dark:text-slate-500 dark:border-slate-700"
                       )}>
                          {supplier.gstin ? `GST: ${supplier.gstin}` : 'UNREGISTERED'}
                       </span>
                    </td>
                    <td className="px-10 py-8 text-right">
                       <div className="flex items-center justify-end gap-2">
                          <button onClick={() => handleEdit(supplier)} className="h-11 w-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all shadow-sm">
                             <Edit className="h-4.5 w-4.5" />
                          </button>
                          <button onClick={() => handleDelete(supplier.id)} className="h-11 w-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-rose-600 transition-all shadow-sm">
                             <Trash2 className="h-4.5 w-4.5" />
                          </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-xl p-4 animate-in fade-in duration-500">
           <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in duration-300">
              <div className="p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 flex items-center justify-between">
                 <div className="flex items-center gap-6">
                    <div className="h-14 w-14 bg-indigo-600 rounded-[1.25rem] flex items-center justify-center shadow-xl shadow-indigo-600/20">
                        <Truck className="h-7 w-7 text-white" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">{editingSupplier ? 'Refine Partner' : 'Catalog New Partner'}</h2>
                        <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em]">Procurement Logistics Unit</p>
                    </div>
                 </div>
                 <button onClick={() => setShowModal(false)} className="h-12 w-12 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl flex items-center justify-center transition-colors">
                    <X className="h-6 w-6" />
                 </button>
              </div>

              <form onSubmit={handleSubmit} className="p-10 space-y-10">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="md:col-span-2 space-y-3">
                       <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Legal Entity Name</label>
                       <input 
                         required 
                         className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300 uppercase tracking-tight"
                         placeholder="e.g. Reliance Retail Ltd."
                         value={formData.name}
                         onChange={(e) => setFormData({...formData, name: e.target.value})}
                       />
                    </div>

                    <div className="space-y-3">
                       <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Contact Representative</label>
                       <input 
                         className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs font-black text-slate-700 dark:text-slate-300 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300 uppercase"
                         placeholder="Point of Contact"
                         value={formData.contactPerson}
                         onChange={(e) => setFormData({...formData, contactPerson: e.target.value})}
                       />
                    </div>

                    <div className="space-y-3">
                       <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">GSTIN Number</label>
                       <input 
                         className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs font-black text-slate-700 dark:text-slate-300 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all placeholder:text-slate-300 uppercase"
                         placeholder="Tax Registration ID"
                         value={formData.gstin}
                         onChange={(e) => setFormData({...formData, gstin: e.target.value})}
                       />
                    </div>

                    <div className="space-y-3">
                       <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Direct Phone</label>
                       <input 
                         className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs font-black text-slate-700 dark:text-slate-300 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300"
                         placeholder="+91 XXXXX XXXXX"
                         value={formData.phone}
                         onChange={(e) => setFormData({...formData, phone: e.target.value})}
                       />
                    </div>

                    <div className="space-y-3">
                       <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Terminal</label>
                       <input 
                         type="email"
                         className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs font-black text-slate-700 dark:text-slate-300 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300"
                         placeholder="vendor@domain.com"
                         value={formData.email}
                         onChange={(e) => setFormData({...formData, email: e.target.value})}
                       />
                    </div>

                    <div className="md:col-span-2 space-y-3">
                       <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Registered Address</label>
                       <textarea 
                         rows={2}
                         className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs font-black text-slate-700 dark:text-slate-300 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300 uppercase"
                         placeholder="Headquarters location"
                         value={formData.address}
                         onChange={(e) => setFormData({...formData, address: e.target.value})}
                       />
                    </div>
                 </div>

                 <button 
                   disabled={submitting}
                   className="w-full py-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] font-black text-sm uppercase tracking-[0.3em] flex items-center justify-center gap-4 shadow-2xl active:scale-[0.98] transition-all disabled:opacity-30"
                 >
                    {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                       <>
                          Finalize Partner Profile <ArrowUpRight className="h-5 w-5" />
                       </>
                    )}
                 </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
}
