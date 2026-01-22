"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import {
  Wallet,
  Search,
  Plus,
  Loader2,
  ArrowUpRight,
  Receipt,
  FileText, // Added as per instruction, assuming it's for "stale types" or future use
  Eye // Added as per instruction, assuming it's for "stale types" or future use
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";
import { format } from "date-fns";
import { formatCurrency, cn } from "@/lib/utils";

export default function SupplierPaymentsPage() {
  const { activeStore } = useStore();
  
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [selectedPurchase, setSelectedPurchase] = useState<any>(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("CASH");
  const [ref, setRef] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/purchases/payments");
      setPayments(res.data);
    } catch {
      toast.error("Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  const fetchDuePurchases = async () => {
      try {
          const res = await axios.get("/api/purchases");
          // Filter purchases with balance due > 0
          setPurchases(res.data.filter((p: any) => (p.balanceDue === undefined || p.balanceDue > 0)));
      } catch {
          toast.error("Failed to fetch pending invoices");
      }
  };

  const handleOpenModal = () => {
      fetchDuePurchases();
      setShowModal(true);
  };

  const handleSubmit = async () => {
      if(!selectedPurchase || !amount) {
          toast.error("Please fill all required fields");
          return;
      }

      setIsSubmitting(true);
      try {
          await axios.post("/api/purchases/payments", {
              purchaseId: selectedPurchase.id,
              amount: parseFloat(amount),
              paymentMethod: method,
              reference: ref
          });
          toast.success("Payment recorded successfully");
          setShowModal(false);
          setAmount("");
          setRef("");
          setSelectedPurchase(null);
          fetchPayments();
      } catch (e) {
          toast.error("Failed to record payment");
      } finally {
          setIsSubmitting(false);
      }
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Supplier Payments" 
        description="Reconcile and track settlements with your vendor network."
        action={
            <button 
                onClick={handleOpenModal}
                className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-emerald-600 dark:hover:bg-emerald-500 hover:text-white transition-all shadow-xl active:scale-95"
            >
                <Plus className="h-4 w-4" /> Record Payment
            </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Summary Cards */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative group">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform">
                  <Wallet className="h-16 w-16" />
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Total Paid Out</p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-1 tracking-tight">
                  {formatCurrency(payments.reduce((acc, p) => acc + p.amount, 0))}
              </h3>
          </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden min-h-[50vh]">
          <div className="p-10 border-b flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="relative max-w-sm w-full">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input 
                    className="w-full pl-14 pr-6 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs font-bold outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500/20 transition-all uppercase tracking-tight"
                    placeholder="Search by reference..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
              </div>
          </div>

          {loading ? (
             <div className="py-40 flex flex-col items-center justify-center space-y-4">
                <Loader2 className="h-10 w-10 text-emerald-600 animate-spin" />
                <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] animate-pulse">Syncing Settlements...</p>
             </div>
          ) : payments.length === 0 ? (
              <div className="py-40 text-center px-10">
                 <div className="inline-flex h-20 w-20 items-center justify-center rounded-[2rem] bg-slate-50 dark:bg-slate-800 mb-6 font-black opacity-30 text-slate-400">
                    <Receipt className="h-10 w-10" />
                 </div>
                 <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">No Payment History</h2>
                 <p className="text-slate-400 text-sm font-medium">Clear your vendor dues to see recorded transactions here.</p>
              </div>
          ) : (
              <div className="overflow-x-auto">
                  <table className="w-full text-left">
                      <thead>
                          <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                              <th className="px-10 py-6">Timestamp</th>
                              <th className="px-10 py-6">Purchase ID</th>
                              <th className="px-10 py-6">Method</th>
                              <th className="px-10 py-6">Reference</th>
                              <th className="px-10 py-6 text-right">Amount</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {payments.filter(p => !search || p.reference?.toLowerCase().includes(search.toLowerCase())).map((p) => (
                              <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                                  <td className="px-10 py-8">
                                      <p className="font-black text-sm text-slate-900 dark:text-white uppercase">
                                          {format(new Date(p.createdAt), "dd MMM yyyy")}
                                      </p>
                                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                                          {format(new Date(p.createdAt), "HH:mm")}
                                      </p>
                                  </td>
                                  <td className="px-10 py-8">
                                      <p className="font-black text-xs text-slate-700 dark:text-slate-200">#{p.purchase?.invoiceNumber}</p>
                                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Amt: {formatCurrency(p.purchase?.totalAmount)}</p>
                                  </td>
                                  <td className="px-10 py-8">
                                      <span className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-full text-[9px] font-black uppercase tracking-widest">
                                          {p.paymentMethod}
                                      </span>
                                  </td>
                                  <td className="px-10 py-8 font-bold text-sm text-slate-500">
                                      {p.reference || "-"}
                                  </td>
                                  <td className="px-10 py-8 text-right font-black text-emerald-600">
                                      {formatCurrency(p.amount)}
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          )}
      </div>

      {showModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-[3rem] border border-slate-200/50 dark:border-slate-800/50 shadow-2xl flex flex-col p-10 animate-in zoom-in-95 duration-300">
                  <div className="flex justify-between items-start mb-8">
                      <div>
                          <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Record Supplier Payment</h3>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Settle outstanding procurement dues</p>
                      </div>
                      <button onClick={() => setShowModal(false)} className="h-10 w-10 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors font-black text-slate-400">✕</button>
                  </div>
                  
                  <div className="space-y-6">
                      <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">Select Invoice</label>
                          <select 
                            className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500/20"
                            onChange={(e) => {
                                const purchase = purchases.find(p => p.id === e.target.value);
                                setSelectedPurchase(purchase);
                                if(purchase) setAmount((purchase.balanceDue || purchase.totalAmount).toString());
                            }}
                          >
                              <option value="">-- Select Pending Invoice --</option>
                              {purchases.map(p => (
                                  <option key={p.id} value={p.id}>
                                      #{p.invoiceNumber} - Due: {formatCurrency(p.balanceDue || p.totalAmount)} ({p.supplier?.name})
                                  </option>
                              ))}
                          </select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">Payment Amount</label>
                            <input 
                                type="number"
                                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500/20"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="0.00"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">Payment Method</label>
                            <select 
                                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500/20"
                                value={method}
                                onChange={(e) => setMethod(e.target.value)}
                            >
                                <option value="CASH">CASH</option>
                                <option value="BANK">BANK TRANSFER</option>
                                <option value="CARD">CARD</option>
                                <option value="UPI">UPI</option>
                                <option value="CHEQUE">CHEQUE</option>
                            </select>
                          </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">Reference / Transaction ID</label>
                        <input 
                            className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500/20"
                            value={ref}
                            onChange={(e) => setRef(e.target.value)}
                            placeholder="TXN123456..."
                        />
                      </div>

                      <button 
                        onClick={handleSubmit}
                        disabled={isSubmitting || !selectedPurchase || !amount}
                        className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black shadow-2xl shadow-emerald-600/20 hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-[10px] active:scale-95 disabled:opacity-50"
                      >
                         {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpRight className="h-4 w-4" />}
                         Record Settlement
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}