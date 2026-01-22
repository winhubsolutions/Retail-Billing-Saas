"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  Plus, 
  Loader2, 
  Edit, 
  Trash2, 
  X,
  UserCheck,
  UserCog,
  ShieldCheck,
  ArrowUpRight,
  Mail,
  Store as StoreIcon,
  ChevronRight,
  UserPlus
} from "lucide-react";
import axios from "axios";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Role, canAccessRoute } from "@/lib/permissions";

interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  businessId: string;
  userStores?: { storeId: string; store?: { name: string } }[];
}

interface Store {
    id: string;
    name: string;
}

export default function TeamPage() {
  const { user: currentUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const [team, setTeam] = useState<User[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({ 
    name: "", 
    email: "", 
    password: "", 
    role: "CASHIER" as Role,
    storeIds: [] as string[]
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && currentUser) {
        if (!canAccessRoute(currentUser.role as Role, "/dashboard/settings/users")) {
            toast.error("Access Denied: Insufficient Permissions");
            router.push("/dashboard");
            return;
        }
        fetchData();
    }
  }, [currentUser, authLoading, router]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [teamRes, storesRes] = await Promise.all([
          axios.get("/api/users"),
          axios.get("/api/stores")
      ]);
      setTeam(teamRes.data);
      const storesData = storesRes.data.stores || storesRes.data;
      setStores(Array.isArray(storesData) ? storesData : []);
    } catch (error) {
      console.error("Failed to fetch data", error);
      toast.error("Failed to load team data");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (u: User) => {
     setEditingUser(u);
     setFormData({
         name: u.name,
         email: u.email,
         password: "",
         role: u.role,
         storeIds: u.userStores?.map(us => us.storeId) || []
     });
     setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
      if (id === currentUser?.id) {
          toast.error("Cannot remove your own identity from the network.");
          return;
      }
      if (!confirm("Decommission this identity node permanently?")) return;
      try {
          await axios.delete(`/api/users/${id}`);
          toast.success("Identity node decommissioned.");
          fetchData();
      } catch {
          toast.error("Failed to remove node.");
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.role === 'CASHIER' && (formData.storeIds?.length || 0) === 0) {
        toast.error("Cashier role requires at least one assigned terminal cluster.");
        return;
    }

    setIsSaving(true);
    try {
      if (editingUser) {
        await axios.put(`/api/users/${editingUser.id}`, formData);
        toast.success("Intelligence profile updated");
      } else {
        await axios.post("/api/users", formData);
        toast.success("New intelligence node onboarded");
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
        toast.error(error.response?.data?.error || "Protocol failure");
    } finally {
      setIsSaving(false);
    }
  };

  const handleStoreToggle = (id: string) => {
      setFormData(prev => ({
          ...prev,
          storeIds: prev.storeIds.includes(id) 
            ? prev.storeIds.filter(sId => sId !== id)
            : [...prev.storeIds, id]
      }));
  };

  if (loading || authLoading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
        <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] animate-pulse">Synchronizing Personnel Grid...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4 animate-in fade-in duration-700">
      <PageHeader 
        title="Personnel Intelligence" 
        description="Manage identity nodes and access privileges across your terminal network."
        action={
          <button 
            onClick={() => {
                setEditingUser(null);
                setFormData({ name: "", email: "", password: "", role: "CASHIER", storeIds: [] });
                setIsModalOpen(true);
            }}
            className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-3 shadow-xl active:scale-95 transition-all hover:bg-blue-600 dark:hover:bg-blue-500 hover:text-white"
          >
            <UserPlus className="h-4 w-4" /> Onboard Specialist
          </button>
        }
      />

      <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden min-h-[50vh]">
        <div className="p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 flex items-center justify-between">
           <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-4">
              <ShieldCheck className="h-6 w-6 text-blue-600" />
              Active Operator Ledger
           </h3>
           <div className="flex items-center gap-2">
              <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{team.length} Operating Nodes</span>
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                 <th className="px-10 py-6">Operator Identity</th>
                 <th className="px-10 py-6">Privilege Tier</th>
                 <th className="px-10 py-6">Assigned Clusters</th>
                 <th className="px-10 py-6">Commissioned On</th>
                 <th className="px-10 py-6 text-right">Node Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-sans">
              {team.map((node) => (
                <tr key={node.id} className="group hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors">
                  <td className="px-10 py-8">
                     <div className="flex items-center gap-5">
                        <div className="h-12 w-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 flex items-center justify-center text-blue-600 font-black text-xs shadow-sm group-hover:scale-110 transition-transform">
                           {node.name.charAt(0)}
                        </div>
                        <div>
                           <p className="font-black text-sm text-slate-900 dark:text-white uppercase tracking-tight">{node.name}</p>
                           <p className="text-[10px] font-bold text-slate-400 lowercase">{node.email}</p>
                        </div>
                     </div>
                  </td>
                  <td className="px-10 py-8">
                     <span className={cn(
                       "px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border",
                       node.role === 'ADMIN' 
                       ? "bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-900" 
                       : node.role === 'MANAGER'
                       ? "bg-indigo-50 text-indigo-600 border-indigo-100 dark:bg-indigo-900/20 dark:text-indigo-400 dark:border-indigo-900"
                       : "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-900"
                     )}>
                        {node.role}
                     </span>
                  </td>
                  <td className="px-10 py-8">
                     <div className="flex flex-wrap gap-2">
                        {node.role === 'ADMIN' ? (
                          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest bg-slate-50 dark:bg-slate-800 px-3 py-1 rounded-lg border border-slate-100 dark:border-slate-700">Omni-Channel Access</span>
                        ) : node.userStores && node.userStores.length > 0 ? (
                          node.userStores.map(us => (
                             <span key={us.storeId} className="px-3 py-1 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg text-[9px] font-black uppercase tracking-tight text-slate-600 dark:text-slate-300">
                               {us.store?.name}
                             </span>
                          ))
                        ) : (
                          <span className="text-[10px] font-bold text-rose-400 uppercase italic">Unassigned Terminal</span>
                        )}
                     </div>
                  </td>
                  <td className="px-10 py-8">
                     <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">
                        {format(new Date(node.createdAt), "MMM dd, yyyy")}
                     </p>
                  </td>
                  <td className="px-10 py-8 text-right">
                     <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleEdit(node)} className="h-11 w-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all shadow-sm">
                           <Edit className="h-4.5 w-4.5" />
                        </button>
                        <button onClick={() => handleDelete(node.id)} className="h-11 w-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-rose-600 transition-all shadow-sm">
                           <Trash2 className="h-4.5 w-4.5" />
                        </button>
                     </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-xl p-4 animate-in fade-in duration-500">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in duration-300">
             <div className="p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 flex items-center justify-between">
                <div className="flex items-center gap-6">
                   <div className="h-14 w-14 bg-slate-900 dark:bg-white rounded-[1.25rem] flex items-center justify-center shadow-xl shadow-slate-900/20">
                      <UserCog className="h-7 w-7 text-white dark:text-slate-900" />
                   </div>
                   <div>
                      <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">{editingUser ? 'Sync Node Profile' : 'Catalog New Operator'}</h2>
                      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em]">Personnel Logistics Unit</p>
                   </div>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="h-12 w-12 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl flex items-center justify-center transition-colors">
                   <X className="h-6 w-6" />
                </button>
             </div>

             <form onSubmit={handleSubmit} className="p-10 space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-3">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Identity Display Alias</label>
                      <input 
                         required 
                         className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300 uppercase tracking-tight"
                         placeholder="Legal Name or Call-sign"
                         value={formData.name}
                         onChange={(e) => setFormData({...formData, name: e.target.value})}
                      />
                   </div>
                   <div className="space-y-3">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Access Terminal Email</label>
                      <input 
                         required 
                         type="email"
                         className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300"
                         placeholder="operator@enterprise.com"
                         value={formData.email}
                         onChange={(e) => setFormData({...formData, email: e.target.value})}
                      />
                   </div>
                   <div className="space-y-3">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">{editingUser ? 'Credential Refresh (Optional)' : 'Security Seed (Password)'}</label>
                      <input 
                         required={!editingUser}
                         type="password"
                         className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300"
                         placeholder="••••••••"
                         value={formData.password}
                         onChange={(e) => setFormData({...formData, password: e.target.value})}
                      />
                   </div>
                   <div className="space-y-3">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Privilege Classification</label>
                      <select 
                        className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 rounded-2xl text-xs font-black text-slate-700 dark:text-slate-300 outline-none ring-2 ring-slate-100 dark:ring-slate-700 focus:ring-blue-500/50 appearance-none uppercase tracking-widest"
                        value={formData.role}
                        onChange={(e) => setFormData({...formData, role: e.target.value as Role})}
                      >
                         <option value="ADMIN">System Administrator (L3)</option>
                         <option value="MANAGER">Branch Operations (L2)</option>
                         <option value="CASHIER">Terminal Operator (L1)</option>
                      </select>
                   </div>
                </div>

                <div className="space-y-4">
                   <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Terminal Cluster Authorization</label>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {stores.map(store => (
                         <div 
                           key={store.id} 
                           onClick={() => handleStoreToggle(store.id)}
                           className={cn(
                             "flex items-center justify-between p-6 rounded-2xl border transition-all cursor-pointer group",
                             formData.storeIds.includes(store.id) 
                             ? "bg-slate-900 border-slate-900 dark:bg-white dark:border-white shadow-xl" 
                             : "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 hover:border-blue-500/30"
                           )}
                         >
                            <div className="flex items-center gap-4">
                               <StoreIcon className={cn("h-4 w-4", formData.storeIds.includes(store.id) ? "text-white dark:text-slate-900" : "text-slate-300 group-hover:text-blue-500")} />
                               <span className={cn("text-[10px] font-black uppercase tracking-widest", formData.storeIds.includes(store.id) ? "text-white dark:text-slate-900" : "text-slate-400 group-hover:text-slate-600")}>{store.name}</span>
                            </div>
                            {formData.storeIds.includes(store.id) && <UserCheck className="h-4 w-4 text-emerald-400" />}
                         </div>
                      ))}
                   </div>
                   {stores.length === 0 && (
                     <p className="text-[10px] font-bold text-rose-400 uppercase tracking-widest italic p-4 bg-rose-50 dark:bg-rose-900/10 rounded-xl border border-rose-100 dark:border-rose-900 text-center">No terminal clusters available for mapping.</p>
                   )}
                </div>

                <button 
                  disabled={isSaving}
                  className="w-full py-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] font-black text-sm uppercase tracking-[0.3em] flex items-center justify-center gap-4 shadow-2xl active:scale-[0.98] transition-all disabled:opacity-30"
                >
                   {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                      <>
                         Finalize Personnel Onboarding <ArrowUpRight className="h-5 w-5" />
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
