"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  Store, 
  Plus, 
  Edit, 
  Trash2, 
  MapPin, 
  Phone, 
  Mail, 
  Check, 
  X, 
  Loader2,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  ChevronRight
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { hasPermission } from "@/lib/permissions";
import { cn } from "@/lib/utils";

interface StoreData {
  id: string;
  name: string;
  code: string;
  address?: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  isDefault: boolean;
  gstin?: string;
  stateCode?: string;
  _count?: {
    products: number;
    customers: number;
    invoices: number;
  };
}

export default function StoresPage() {
  const { user } = useAuth();
  const [stores, setStores] = useState<StoreData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingStore, setEditingStore] = useState<StoreData | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    address: "",
    phone: "",
    email: "",
    isDefault: false,
    gstin: "",
    stateCode: "",
  });

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/stores");
      setStores(res.data.stores || []);
    } catch (error) {
      console.error("Failed to fetch stores", error);
      toast.error("Failed to load stores");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingStore) {
        await axios.put(`/api/stores/${editingStore.id}`, {
          ...formData,
          isActive: true,
        });
        toast.success("Store updated successfully");
      } else {
        await axios.post("/api/stores", formData);
        toast.success("Store created successfully");
      }

      setShowModal(false);
      setEditingStore(null);
      setFormData({
        name: "",
        code: "",
        address: "",
        phone: "",
        email: "",
        isDefault: false,
        gstin: "",
        stateCode: "",
      });
      fetchStores();
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || "Failed to save store";
      if (error.response?.status === 403) {
          toast.error(errorMsg, {
              description: "Consider upgrading your plan to add more stores.",
              action: {
                  label: "Upgrade",
                  onClick: () => (window as any).dispatchEvent(new CustomEvent('open-upgrade-modal'))
              }
          });
      } else {
          toast.error(errorMsg);
      }
    }
  };

  const handleEdit = (store: StoreData) => {
    setEditingStore(store);
    setFormData({
      name: store.name,
      code: store.code,
      address: store.address || "",
      phone: store.phone || "",
      email: store.email || "",
      isDefault: store.isDefault,
      gstin: store.gstin || "",
      stateCode: store.stateCode || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this store?")) return;

    try {
      await axios.delete(`/api/stores/${id}`);
      toast.success("Store deleted successfully");
      fetchStores();
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to delete store");
    }
  };

  const canCreate = user && hasPermission(user.role as any, "create:store");
  const canEdit = user && hasPermission(user.role as any, "edit:store");
  const canDelete = user && hasPermission(user.role as any, "delete:store");

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
        <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] animate-pulse">Scanning Terminal Nodes...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4 animate-in fade-in duration-700">
      <PageHeader
        title="Terminal Management"
        description="Global orchestration and configuration of your physical points-of-sale."
        action={
          canCreate && (
            <button
              onClick={() => {
                setEditingStore(null);
                setFormData({
                  name: "",
                  code: "",
                  address: "",
                  phone: "",
                  email: "",
                  isDefault: false,
                  gstin: "",
                  stateCode: "",
                });
                setShowModal(true);
              }}
              className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-3 shadow-xl active:scale-95 transition-all hover:bg-blue-600 dark:hover:bg-blue-500 hover:text-white"
            >
              <Plus className="h-4 w-4" /> Deploy New Terminal
            </button>
          )
        }
      />

      {stores.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 p-20 text-center shadow-sm flex flex-col items-center">
          <div className="h-24 w-24 bg-slate-50 dark:bg-slate-800 rounded-[2.5rem] flex items-center justify-center mb-10 border border-slate-100 dark:border-slate-800 shadow-sm animate-bounce">
            <Store className="h-10 w-10 text-slate-300" />
          </div>
          <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-2 tracking-tight uppercase">No Terminals Active</h3>
          <p className="text-slate-400 font-bold text-sm max-w-sm leading-relaxed mb-10 uppercase tracking-tight">
             Connect your first physical branch or virtual node to begin orchestrating retail operations.
          </p>
          {canCreate && (
            <button
              onClick={() => setShowModal(true)}
              className="bg-blue-600 text-white px-10 py-5 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] shadow-xl shadow-blue-600/20 active:scale-95 transition-all"
            >
              Initialize Node <Plus className="h-4 w-4 inline ml-2" />
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {stores.map((store) => (
            <div
              key={store.id}
              className="group bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 p-10 hover:shadow-2xl hover:shadow-blue-500/5 transition-all relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 dark:bg-white/5 rounded-bl-[4rem] transition-transform group-hover:scale-110 pointer-events-none" />
              
              <div className="flex items-start justify-between mb-10 relative z-10">
                <div className={cn("h-16 w-16 rounded-[1.5rem] flex items-center justify-center border transition-colors", store.isDefault ? "bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-600/20" : "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-400 group-hover:bg-white dark:group-hover:bg-slate-700")}>
                  <Zap className="h-7 w-7" />
                </div>
                <div className="flex gap-2">
                  {canEdit && (
                    <button
                      onClick={() => handleEdit(store)}
                      className="h-11 w-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all shadow-sm"
                    >
                      <Edit className="h-4.5 w-4.5" />
                    </button>
                  )}
                  {canDelete && !store.isDefault && (
                    <button
                      onClick={() => handleDelete(store.id)}
                      className="h-11 w-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-rose-600 transition-all shadow-sm"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-6 relative z-10">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-black text-xl text-slate-900 dark:text-white tracking-tight uppercase line-clamp-1">{store.name}</h3>
                    {store.isDefault && (
                      <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-black uppercase rounded-lg border border-emerald-100 dark:border-emerald-800">
                        PRIMARY
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                    NODE # {store.code}
                  </p>
                </div>

                <div className="space-y-3 font-sans">
                    {store.address && (
                    <div className="flex items-start gap-4 text-xs font-bold text-slate-500 uppercase tracking-tighter">
                        <MapPin className="h-4 w-4 text-slate-300 mt-0.5" />
                        <span className="flex-1 line-clamp-2">{store.address}</span>
                    </div>
                    )}

                    {store.phone && (
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                        <Phone className="h-4 w-4 text-slate-200" />
                        <span>{store.phone}</span>
                    </div>
                    )}
                </div>

                <div className="pt-8 border-t border-slate-50 dark:border-slate-800 grid grid-cols-3 gap-4">
                  <div className="text-left">
                    <p className="text-xl font-black text-slate-900 dark:text-white">
                      {store._count?.products || 0}
                    </p>
                    <p className="text-[8px] text-slate-400 uppercase tracking-widest font-black mt-1">
                      Assets
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="text-xl font-black text-slate-900 dark:text-white">
                      {store._count?.customers || 0}
                    </p>
                    <p className="text-[8px] text-slate-400 uppercase tracking-widest font-black mt-1">
                      Identity
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="text-xl font-black text-blue-600 dark:text-blue-400">
                      {store._count?.invoices || 0}
                    </p>
                    <p className="text-[8px] text-slate-400 uppercase tracking-widest font-black mt-1">
                      Ledger
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Store Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-xl p-4 animate-in fade-in duration-500">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 flex items-center justify-between">
              <div className="flex items-center gap-6">
                 <div className="h-14 w-14 bg-blue-600 rounded-[1.25rem] flex items-center justify-center shadow-xl shadow-blue-600/20">
                    <Store className="h-8 w-8 text-white" />
                 </div>
                 <div>
                    <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">
                        {editingStore ? "Refine Terminal" : "Initialize Terminal"}
                    </h2>
                    <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em]">Asset Configuration Unit</p>
                 </div>
              </div>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingStore(null);
                }}
                className="h-12 w-12 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl flex items-center justify-center transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-10 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Terminal Alias</label>
                  <input
                    required
                    className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300 uppercase tracking-tight"
                    placeholder="e.g. Ground Floor Node"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Terminal SKU Mapping</label>
                  <input
                    required
                    className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300 uppercase font-mono"
                    placeholder="NODE-001"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  />
                </div>

                <div className="space-y-3 md:col-span-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Physical Location Geometry</label>
                  <textarea
                    rows={2}
                    className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs font-black text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300 resize-none uppercase"
                    placeholder="Full Registered Address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Communication Line</label>
                  <input
                    className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs font-black text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300"
                    placeholder="+91 XXXXX XXXXX"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Data Terminal Email</label>
                  <input
                    type="email"
                    className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs font-black text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300"
                    placeholder="terminal@enterprise.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Tax ID (GSTIN)</label>
                  <input
                    className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs font-black text-slate-700 dark:text-slate-300 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all uppercase placeholder:text-slate-300"
                    placeholder="Tax Registration"
                    value={formData.gstin}
                    onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">State Protocol Code</label>
                  <input
                    maxLength={2}
                    className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs font-black text-slate-700 dark:text-slate-300 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300"
                    placeholder="e.g. 27"
                    value={formData.stateCode}
                    onChange={(e) => setFormData({ ...formData, stateCode: e.target.value.replace(/\D/g, '') })}
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 p-8 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-[2rem]">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={formData.isDefault}
                  onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                  className="h-6 w-6 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500 transition-all cursor-pointer"
                />
                <label htmlFor="isDefault" className="flex-1 cursor-pointer">
                  <p className="font-black text-sm uppercase tracking-tight text-slate-900 dark:text-white">Primary Deployment</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Set as the default target node for this business portfolio</p>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] font-black text-sm uppercase tracking-[0.3em] flex items-center justify-center gap-4 shadow-2xl active:scale-[0.98] transition-all"
              >
                 {editingStore ? "Synchronize Updates" : "Deploy Node Architecture"} <ArrowUpRight className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
