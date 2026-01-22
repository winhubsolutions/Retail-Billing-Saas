"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  Users, 
  Search, 
  Mail, 
  Phone, 
  Loader2, 
  Edit, 
  Trash2, 
  Receipt,
  UserPlus,
  Gift
} from "lucide-react";
import axios from "axios";
import { format } from "date-fns";
import { toast } from "sonner";
import { cn, formatCurrency } from "@/lib/utils";
import { CustomerFormModal, Customer as CustomerInterface } from "@/components/customers/CustomerFormModal";
import { useStore } from "@/context/StoreContext";

interface Customer extends CustomerInterface {
  createdAt: string;
  loyaltyPts?: number;
  rewardTier?: string;
  _count?: {
    invoices: number;
  };
}

export default function CustomersPage() {
  const { activeStore } = useStore();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const fetchCustomers = useCallback(async () => {
    if (!activeStore) return;
    try {
      setLoading(true);
      const res = await axios.get("/api/customers", { params: { storeId: activeStore.id } });
      setCustomers(res.data);
    } catch {
      console.error("Failed to fetch customers");
    } finally {
      setLoading(false);
    }
  }, [activeStore]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this customer? This will fail if they have order history.")) return;
    try {
        await axios.delete(`/api/customers/${id}`);
        toast.success("Customer deleted successfully");
        fetchCustomers();
    } catch (err: unknown) {
        const msg = axios.isAxiosError(err) ? err.response?.data?.message : "Failed to delete customer";
        toast.error(msg || "Failed to delete customer");
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCustomer(null);
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => 
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone?.includes(search) ||
        c.email?.toLowerCase().includes(search.toLowerCase())
      );
  }, [customers, search]);

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
      <PageHeader 
        title="Member Management" 
        description="Configure your customer database and loyalty relationships."
        action={
          <button 
            onClick={() => {
                setEditingCustomer(null);
                setIsModalOpen(true);
            }}
            className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-3 shadow-xl shadow-slate-900/10 dark:shadow-none hover:bg-blue-600 dark:hover:bg-blue-500 hover:text-white transition-all active:scale-95"
          >
            <UserPlus className="h-4 w-4" /> Expand Database
          </button>
        }
      />

      <CustomerFormModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        onSuccess={fetchCustomers} 
        initialData={editingCustomer}
      />

      <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative group min-h-[60vh]">
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-50/50 dark:bg-blue-900/10 rounded-bl-[5rem] transition-transform group-hover:scale-110 pointer-events-none" />
        
        <div className="p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="relative max-w-md w-full group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Lookup Name, Phone or Email..." 
                className="w-full pl-16 pr-6 py-5 bg-white dark:bg-slate-800 border-none rounded-2xl text-xs font-bold font-sans outline-none ring-2 ring-slate-100 dark:ring-slate-700 focus:ring-blue-500/50 transition-all uppercase tracking-tight placeholder:text-slate-300"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
               <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-emerald-500 rounded-full" />
                  <span>{customers.length} Members Active</span>
               </div>
               <div className="h-4 w-px bg-slate-200 dark:bg-slate-700" />
               <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-blue-500 rounded-full" />
                  <span>Cloud Synchronized</span>
               </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-40 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
            <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] animate-pulse">Filtering Ledger...</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="py-40 text-center px-10">
            <div className="inline-flex h-24 w-24 items-center justify-center rounded-[2.5rem] bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 mb-8 shadow-sm">
              <Users className="h-10 w-10 text-slate-200 dark:text-slate-700" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Access Denied: No Records</h2>
            <p className="text-slate-400 text-sm font-medium max-w-sm mx-auto leading-relaxed uppercase tracking-tight">
              Begin by cataloging your first customer or guest checkout to build historical volume.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-800/20 text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">
                  <th className="px-10 py-6">Identity Profile</th>
                  <th className="px-10 py-6">Communication</th>
                  <th className="px-10 py-6">Engagement</th>
                  <th className="px-10 py-6">Enrolled On</th>
                  <th className="px-10 py-6 text-right">Contextual Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors group">
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-5">
                        <div className="h-12 w-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 flex items-center justify-center font-black text-blue-600 text-sm shadow-sm group-hover:scale-110 transition-transform">
                          {customer.name.charAt(0)}
                        </div>
                        <div>
                           <p className="font-black text-sm text-slate-900 dark:text-white uppercase tracking-tight">{customer.name}</p>
                           <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">#{customer.id.slice(-6)} Member</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-8">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-400">
                           <Phone className="h-3.5 w-3.5 text-slate-300" />
                           {customer.phone || "UNLISTED"}
                        </div>
                        {customer.email && (
                          <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
                             <Mail className="h-3.5 w-3.5 text-slate-200" />
                             {customer.email.toLowerCase()}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-10 py-8">
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                           <div className="px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-800 inline-flex items-center gap-2">
                               <Receipt className="h-4 w-4 text-emerald-600" />
                               <span className="text-xs font-black text-emerald-700 dark:text-emerald-400">{customer._count?.invoices || 0} Sales</span>
                           </div>
                           <div className="px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800 inline-flex items-center gap-2">
                               <Gift className="h-4 w-4 text-blue-600" />
                               <span className="text-xs font-black text-blue-700 dark:text-blue-400">{customer.loyaltyPts || 0} Pts</span>
                           </div>
                        </div>
                        <div className="flex items-center gap-2 ml-1">
                           <span className={cn(
                             "text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border",
                             customer.rewardTier === 'PLATINUM' ? "bg-slate-900 text-white border-slate-900" :
                             customer.rewardTier === 'GOLD' ? "bg-amber-100 text-amber-600 border-amber-200" :
                             customer.rewardTier === 'SILVER' ? "bg-slate-100 text-slate-500 border-slate-200" :
                             "bg-orange-50 text-orange-600 border-orange-100"
                           )}>
                             {customer.rewardTier || 'BRONZE'} TIER
                           </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-8">
                       <p className="text-xs font-bold text-slate-500 uppercase tracking-tighter">
                          {format(new Date(customer.createdAt), "MMM dd, yyyy")}
                       </p>
                    </td>
                    <td className="px-10 py-8 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleEdit(customer)}
                          className="h-11 w-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all shadow-sm" title="Edit Profile"
                        >
                           <Edit className="h-4.5 w-4.5" />
                        </button>
                        <button 
                          onClick={() => handleDelete(customer.id)}
                          className="h-11 w-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-rose-600 transition-all shadow-sm" title="Delete Profile"
                        >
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
      
      <div className="text-center p-10">
         <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">
            End of Intelligence Database Ledger
         </p>
      </div>
    </div>
  );
}
