"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Loader2, 
  X, 
  ArrowUpRight, 
  Wallet,
  Calendar,
  Receipt,
  FileText,
  TrendingDown,
  ChevronDown
} from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import axios from "axios";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";
import { format } from "date-fns";

interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  paymentMethod: string;
  reference?: string;
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { activeStore } = useStore();

  const [formData, setFormData] = useState({
    amount: "",
    category: "",
    description: "",
    date: format(new Date(), "yyyy-MM-dd"),
    paymentMethod: "CASH",
    reference: ""
  });

  const fetchExpenses = useCallback(async () => {
    if (!activeStore) return;
    try {
      setLoading(true);
      const res = await axios.get("/api/finance/expenses", { params: { storeId: activeStore.id } });
      setExpenses(res.data);
    } catch {
      toast.error("Failed to fetch expenses");
    } finally {
      setLoading(false);
    }
  }, [activeStore]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStore) return;
    try {
      setSubmitting(true);
      if (editingExpense) {
        await axios.put(`/api/finance/expenses/${editingExpense.id}`, { ...formData, storeId: activeStore.id });
        toast.success("Expense updated");
      } else {
        await axios.post("/api/finance/expenses", { ...formData, storeId: activeStore.id });
        toast.success("Expense recorded");
      }
      setShowModal(false);
      fetchExpenses();
    } catch {
      toast.error("Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setFormData({
      amount: expense.amount.toString(),
      category: expense.category,
      description: expense.description,
      date: format(new Date(expense.date), "yyyy-MM-dd"),
      paymentMethod: expense.paymentMethod,
      reference: expense.reference || ""
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this ledger entry permanently?")) return;
    try {
      await axios.delete(`/api/finance/expenses/${id}`);
      toast.success("Entry removed");
      fetchExpenses();
    } catch {
      toast.error("Failed to delete");
    }
  };

  const totalExpenses = useMemo(() => expenses.reduce((sum, e) => sum + e.amount, 0), [expenses]);
  const categories = ["Rent", "Electricity", "Supplies", "Marketing", "Wages", "Maintenance", "Others"];

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
      <PageHeader 
        title="Expense Tracking" 
        description="Monitor operational burn and financial outflows."
        action={
          <button 
            onClick={() => {
                setEditingExpense(null);
                setFormData({ amount: "", category: "", description: "", date: format(new Date(), "yyyy-MM-dd"), paymentMethod: "CASH", reference: "" });
                setShowModal(true);
            }}
            className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-3 shadow-xl shadow-slate-900/10 dark:shadow-none hover:bg-rose-600 dark:hover:bg-rose-500 hover:text-white transition-all active:scale-95"
          >
            <Plus className="h-4 w-4" /> Audit Expense
          </button>
        }
      />

      {/* Burn Rate Overview */}
      <div className="bg-slate-900 dark:bg-slate-950 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden">
         <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-rose-500/10 blur-[100px] rounded-full -mr-40 -mt-40 animate-pulse" />
         
         <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-10">
            <div>
               <p className="text-[10px] font-black uppercase tracking-[0.4em] text-rose-400 mb-6">Total Operational Outflow</p>
               <h2 className="text-6xl font-black tracking-tighter leading-none mb-4">
                  {formatCurrency(totalExpenses)}
               </h2>
               <div className="flex items-center gap-3 text-slate-400 font-bold uppercase text-[10px] tracking-widest bg-white/5 border border-white/5 px-4 py-2 rounded-xl inline-flex">
                  <TrendingDown className="h-4 w-4 text-rose-400" />
                  Burn Rate: 12% increase vs Last Month
               </div>
            </div>
            
            <div className="flex gap-4">
               <div className="bg-white/5 p-6 rounded-3xl border border-white/5 backdrop-blur-md">
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Total Ledger Entries</p>
                  <p className="text-2xl font-black">{expenses.length}</p>
               </div>
               <div className="bg-white/5 p-6 rounded-3xl border border-white/5 backdrop-blur-md">
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Primary Leakage</p>
                  <p className="text-2xl font-black">Electricity</p>
               </div>
            </div>
         </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative group min-h-[50vh]">
        <div className="p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                <Receipt className="h-5 w-5 text-rose-500" />
                Ledger History
            </h3>
            <div className="flex items-center gap-4">
               <div className="h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl px-5 border border-slate-200 dark:border-slate-700 flex items-center gap-3 text-[10px] font-black tracking-widest uppercase text-slate-500">
                  <Calendar className="h-4 w-4" />
                  Monthly View
                  <ChevronDown className="h-3 w-3" />
               </div>
            </div>
        </div>

        {loading ? (
          <div className="py-40 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-10 w-10 text-rose-500 animate-spin" />
            <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] animate-pulse">Scanning Outflow Ledger...</p>
          </div>
        ) : expenses.length === 0 ? (
          <div className="py-40 text-center px-10 grayscale">
            <div className="inline-flex h-24 w-24 items-center justify-center rounded-[2.5rem] bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 mb-8 shadow-sm">
              <Wallet className="h-10 w-10 text-slate-300" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight line-through">Zero Burn Detected</h2>
            <p className="text-slate-400 text-sm font-medium max-w-sm mx-auto leading-relaxed uppercase tracking-tight">
               Your terminal has not recorded any operational expenses yet. Audit a new entry to begin tracking.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                  <th className="px-10 py-6">Ledger Entry</th>
                  <th className="px-10 py-6">Allocation</th>
                  <th className="px-10 py-6">Financial Volume</th>
                  <th className="px-10 py-6">Timestamp</th>
                  <th className="px-10 py-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 uppercase tracking-tighter">
                {expenses.map((expense) => (
                  <tr key={expense.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors group">
                    <td className="px-10 py-8">
                       <p className="font-black text-sm text-slate-900 dark:text-white uppercase tracking-tight line-clamp-1">{expense.description}</p>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Ref: {expense.reference || 'NONE'}</p>
                    </td>
                    <td className="px-10 py-8">
                       <span className="px-4 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                          {expense.category}
                       </span>
                    </td>
                    <td className="px-10 py-8">
                       <p className="text-lg font-black text-rose-600 dark:text-rose-400">{formatCurrency(expense.amount)}</p>
                       <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">{expense.paymentMethod} Payment</p>
                    </td>
                    <td className="px-10 py-8">
                       <p className="text-xs font-bold text-slate-500">{format(new Date(expense.date), "dd MMM, yyyy")}</p>
                    </td>
                    <td className="px-10 py-8 text-right">
                       <div className="flex items-center justify-end gap-2">
                          <button onClick={() => handleEdit(expense)} className="h-11 w-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all shadow-sm">
                             <Edit className="h-4.5 w-4.5" />
                          </button>
                          <button onClick={() => handleDelete(expense.id)} className="h-11 w-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-rose-600 transition-all shadow-sm">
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
           <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in duration-300">
              <div className="p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 flex items-center justify-between">
                 <div className="flex items-center gap-6">
                    <div className="h-14 w-14 bg-rose-600 rounded-[1.25rem] flex items-center justify-center shadow-xl shadow-rose-600/20">
                        <Wallet className="h-7 w-7 text-white" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">{editingExpense ? 'Modify Entry' : 'Audit New Burn'}</h2>
                        <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em]">Financial Intelligence Unit</p>
                    </div>
                 </div>
                 <button onClick={() => setShowModal(false)} className="h-12 w-12 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl flex items-center justify-center transition-colors">
                    <X className="h-6 w-6" />
                 </button>
              </div>

              <form onSubmit={handleSubmit} className="p-10 space-y-10">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="md:col-span-2 space-y-3">
                       <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Allocation Detail</label>
                       <input 
                         required 
                         className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-black text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300 uppercase tracking-tight"
                         placeholder="Description (e.g. Office Electricity Bill)"
                         value={formData.description}
                         onChange={(e) => setFormData({...formData, description: e.target.value})}
                       />
                    </div>
                    
                    <div className="space-y-3">
                       <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Outflow Amount</label>
                       <div className="relative">
                          <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-slate-300">₹</span>
                          <input 
                            required 
                            type="number" 
                            className="w-full pl-12 pr-6 py-5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-xl font-black text-rose-600 dark:text-rose-400 outline-none ring-2 ring-slate-100 dark:ring-slate-700 focus:ring-rose-500/50 transition-all font-sans"
                            value={formData.amount}
                            onChange={(e) => setFormData({...formData, amount: e.target.value})}
                          />
                       </div>
                    </div>

                    <div className="space-y-3">
                       <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Classification</label>
                       <select 
                         className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 rounded-2xl text-xs font-black text-slate-700 dark:text-slate-300 outline-none ring-2 ring-slate-100 dark:ring-slate-700 focus:ring-blue-500/50 appearance-none uppercase tracking-widest"
                         value={formData.category}
                         onChange={(e) => setFormData({...formData, category: e.target.value})}
                         required
                       >
                          <option value="">Select Category</option>
                          {categories.map(c => <option key={c} value={c}>{c}</option>)}
                       </select>
                    </div>

                    <div className="space-y-3">
                       <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Date of Liability</label>
                       <input 
                         type="date"
                         className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 rounded-2xl text-xs font-black text-slate-700 dark:text-slate-300 outline-none ring-2 ring-slate-100 dark:ring-slate-700 focus:ring-blue-500/50 uppercase tracking-widest font-sans"
                         value={formData.date}
                         onChange={(e) => setFormData({...formData, date: e.target.value})}
                         required
                       />
                    </div>

                    <div className="space-y-3">
                       <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Payment Channel</label>
                       <select 
                         className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 rounded-2xl text-xs font-black text-slate-700 dark:text-slate-300 outline-none ring-2 ring-slate-100 dark:ring-slate-700 focus:ring-blue-500/50 appearance-none uppercase tracking-widest"
                         value={formData.paymentMethod}
                         onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
                       >
                          <option value="CASH">Liquid Cash</option>
                          <option value="CARD">Bank Card</option>
                          <option value="UPI">Digital Wallet / UPI</option>
                          <option value="BANK_TRANSFER">Direct Transfer</option>
                       </select>
                    </div>
                 </div>

                 <button 
                   disabled={submitting}
                   className="w-full py-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[1.5rem] font-black text-sm uppercase tracking-[0.3em] flex items-center justify-center gap-4 shadow-2xl active:scale-[0.98] transition-all disabled:opacity-30"
                 >
                    {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                       <>
                          Finalize Audit Entry <ArrowUpRight className="h-5 w-5" />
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
