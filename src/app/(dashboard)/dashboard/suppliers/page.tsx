"use client";

import { useState, useEffect, useCallback } from "react";
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Truck, 
  Mail, 
  Phone, 
  Loader2,
  ArrowRight,
  ShieldCheck,
  Building2,
  X
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";

interface Supplier {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  _count: {
    products: number;
    purchases: number;
  };
  createdAt: string;
}

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  
  // Form State
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: ""
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchSuppliers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/suppliers");
      setSuppliers(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load supplier network");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      setSubmitting(true);
      if (editingSupplier) {
        await axios.patch(`/api/suppliers/${editingSupplier.id}`, formData);
        toast.success("Supplier profile updated");
      } else {
        await axios.post("/api/suppliers", formData);
        toast.success("New supplier onboarded");
      }
      setIsModalOpen(false);
      setFormData({ name: "", email: "", phone: "", address: "" });
      setEditingSupplier(null);
      fetchSuppliers();
    } catch (err: unknown) {
      const message = err instanceof AxiosError ? err.response?.data?.message : "Operation failed";
      toast.error(message || "Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(id);
      await axios.delete(`/api/suppliers/${id}`);
      toast.success("Supplier profile terminated");
      fetchSuppliers();
    } catch (err: unknown) {
      const message = err instanceof AxiosError ? err.response?.data?.message : "Termination failed";
      toast.error(message || "Termination failed");
    } finally {
      setIsDeleting(null);
    }
  };

  const openEdit = (s: Supplier) => {
    setEditingSupplier(s);
    setFormData({
      name: s.name,
      email: s.email || "",
      phone: s.phone || "",
      address: s.address || ""
    });
    setIsModalOpen(true);
  };

  const filtered = suppliers.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (s.email && s.email.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
      <PageHeader 
        title="Supply Network" 
        description="Oversee your strategic logistics partners and global procurement nodes"
        action={
          <button 
            onClick={() => { setEditingSupplier(null); setFormData({ name: "", email: "", phone: "", address: "" }); setIsModalOpen(true); }}
            className="flex items-center gap-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all active:scale-95 shadow-xl shadow-slate-900/10"
          >
            <Plus className="h-4 w-4" /> Recruit Partner
          </button>
        }
      />

      {/* Analytics & Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-8 relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          <input
            type="text"
            placeholder="Search supply nodes by name or credentials..."
            className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[1.5rem] pl-14 pr-6 py-4 placeholder:text-slate-400 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none transition-all font-bold text-sm uppercase tracking-tight"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="md:col-span-4 flex items-center gap-6 bg-slate-900 dark:bg-white p-2 rounded-[1.5rem] shadow-xl">
           <div className="h-10 w-10 bg-white/10 dark:bg-slate-900/10 rounded-xl flex items-center justify-center ml-2">
              <Truck className="h-4 w-4 text-white dark:text-slate-900" />
           </div>
           <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 dark:text-slate-600">Active Supply Clusters: {suppliers.length}</p>
        </div>
      </div>

      {/* Supplier Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading ? (
             Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-64 bg-slate-100 dark:bg-slate-800 rounded-[2.5rem] animate-pulse" />
             ))
        ) : filtered.length === 0 ? (
            <div className="col-span-full py-40 text-center opacity-30">
                <div className="h-24 w-24 bg-slate-100 dark:bg-slate-800 rounded-[2.5rem] mx-auto flex items-center justify-center mb-6">
                    <Building2 className="h-10 w-10 text-slate-400" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">No Logistics Matches Found</p>
            </div>
        ) : (
            filtered.map((supplier) => (
                <div 
                    key={supplier.id} 
                    className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-[2.5rem] hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-500 relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-blue-500/10 transition-colors" />
                    
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-8">
                            <div className="h-14 w-14 bg-slate-50 dark:bg-slate-800 rounded-[1.2rem] flex items-center justify-center border border-slate-100 dark:border-slate-700 group-hover:scale-110 transition-transform duration-500 text-blue-600">
                                <Building2 className="h-6 w-6" />
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => openEdit(supplier)} className="h-10 w-10 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all">
                                    <Edit2 className="h-4 w-4" />
                                </button>
                                <button 
                                    onClick={() => handleDelete(supplier.id)} 
                                    className="h-10 w-10 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center justify-center text-slate-400 hover:text-rose-600 transition-all"
                                    disabled={isDeleting === supplier.id}
                                >
                                    {isDeleting === supplier.id ? <Loader2 className="h-4 w-4 animate-spin text-rose-500" /> : <Trash2 className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-6 line-clamp-1">
                            {supplier.name}
                        </h3>
                        
                        <div className="space-y-4 mb-8">
                            <div className="flex items-center gap-3 text-slate-400">
                                <Mail className="h-3.5 w-3.5" />
                                <span className="text-[10px] font-bold uppercase tracking-tight">{supplier.email || 'NO_ENCRYPTED_EMAIL'}</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-400">
                                <Phone className="h-3.5 w-3.5" />
                                <span className="text-[10px] font-bold uppercase tracking-tight">{supplier.phone || 'COMMS_OFFLINE'}</span>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-slate-50 dark:border-slate-800/50">
                            <div>
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Catalog Ties</span>
                                <span className="text-xs font-black text-slate-700 dark:text-slate-300">{supplier._count.products} SKUs</span>
                            </div>
                            <div className="text-right">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Purchase Volume</span>
                                <span className="text-xs font-black text-slate-700 dark:text-slate-300">{supplier._count.purchases} Orders</span>
                            </div>
                        </div>
                    </div>
                </div>
            ))
        )}
      </div>

      {/* Onboarding Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
            <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3.5rem] p-12 shadow-2xl relative border border-slate-100 dark:border-slate-800 animate-in zoom-in-95 duration-400">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[80px] rounded-full -mr-32 -mt-32" />
                
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-10">
                        <div className="flex items-center gap-6">
                            <div className="h-16 w-16 bg-slate-900 dark:bg-white rounded-[1.5rem] flex items-center justify-center shadow-2xl">
                                <ShieldCheck className="h-8 w-8 text-white dark:text-slate-900" />
                            </div>
                            <div>
                                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600 mb-1">Logistics Protocol</h4>
                                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                                    {editingSupplier ? "Update Node" : "Initialize Partner"}
                                </h2>
                            </div>
                        </div>
                        <button onClick={() => setIsModalOpen(false)} className="h-12 w-12 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl flex items-center justify-center transition-colors">
                            <X className="h-6 w-6" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Entity Nomenclature</label>
                                <input
                                    autoFocus
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    placeholder="Global Logistics Corp"
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-[1.2rem] px-6 py-5 text-sm font-bold placeholder:text-slate-300 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Comms Protocol (Phone)</label>
                                <input
                                    value={formData.phone}
                                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                    placeholder="+1 800 555 LOGI"
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-[1.2rem] px-6 py-5 text-sm font-bold placeholder:text-slate-300 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secure Email Endpoint</label>
                            <input
                                value={formData.email}
                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                                placeholder="partners@glc.enterprise"
                                className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-[1.2rem] px-6 py-5 text-sm font-bold placeholder:text-slate-300 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                            />
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Geospatial Coordinates (Address)</label>
                            <textarea
                                value={formData.address}
                                onChange={(e) => setFormData({...formData, address: e.target.value})}
                                placeholder="HQ - Sector 7G, Cyber City"
                                rows={3}
                                className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-[1.2rem] px-6 py-5 text-sm font-bold placeholder:text-slate-300 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all resize-none"
                            />
                        </div>

                        <button 
                            type="submit"
                            disabled={submitting || !formData.name.trim()}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-2xl font-black text-xs uppercase tracking-[0.3em] flex items-center justify-center gap-4 shadow-2xl shadow-blue-500/20 active:scale-95 transition-all disabled:opacity-50"
                        >
                            {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                                <>
                                    {editingSupplier ? "Sync Profile" : "Onboard Partner"}
                                    <ArrowRight className="h-4 w-4" />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}
