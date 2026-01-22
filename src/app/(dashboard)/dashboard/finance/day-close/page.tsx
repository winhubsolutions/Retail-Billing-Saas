"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  Unlock, 
  Lock, 
  DollarSign, 
  CreditCard, 
  Smartphone, 
  History, 
  Printer, 
  Loader2,
  CircleDollarSign,
  Store
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/utils";

interface DaySession {
  id: string;
  openedAt: string;
  openingCash: number;
  status: "OPEN" | "CLOSED";
  date: string;
}

interface LiveStats {
  totalSales: number;
  totalInvoices: number;
  cashSales: number;
  cardSales: number;
  upiSales: number;
  onlineSales: number;
}

interface ZReport {
  id: string;
  date: string;
  totalSales: number;
  totalInvoices: number;
  cashVariance: number;
}

export default function DayClosePage() {
  const { activeStore } = useStore();
  
  const [openSession, setOpenSession] = useState<DaySession | null>(null);
  const [liveStats, setLiveStats] = useState<LiveStats | null>(null);
  const [history, setHistory] = useState<ZReport[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [openingCash, setOpeningCash] = useState("0");
  const [actualCash, setActualCash] = useState("");
  const [notes, setNotes] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (activeStore) {
        fetchSessionData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStore?.id]);

  const fetchSessionData = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/finance/day-close?storeId=${activeStore?.id}`);
      setOpenSession(res.data.openSession);
      setLiveStats(res.data.currentStats);
      setHistory(res.data.history || []);
    } catch (error: unknown) {
      console.error(error);
      toast.error("Failed to load register data");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDay = async () => {
    if (!activeStore) return;
    setIsProcessing(true);
    try {
      await axios.post("/api/finance/day-close", {
        openingCash,
        storeId: activeStore.id
      });
      toast.success("Register opened successfully!");
      fetchSessionData();
    } catch (error: unknown) {
      let message = "Failed to open register";
      if (axios.isAxiosError(error)) {
        message = error.response?.data?.error || message;
      }
      toast.error(message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCloseDay = async () => {
    if (!openSession || !liveStats || !actualCash) {
       toast.error("Please enter actual cash counted");
       return;
    }
    setIsProcessing(true);
    try {
      await axios.put("/api/finance/day-close", {
        id: openSession.id,
        actualCash: parseFloat(actualCash),
        stats: liveStats,
        notes
      });
      toast.success("Day closed successfully!");
      setActualCash("");
      setNotes("");
      fetchSessionData();
    } catch (error: unknown) {
      let message = "Failed to close register";
      if (axios.isAxiosError(error)) {
        message = error.response?.data?.error || message;
      }
      toast.error(message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading && activeStore) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
        <p className="text-slate-500 text-sm font-medium">Loading session details...</p>
      </div>
    );
  }

  if (!activeStore) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4 text-center p-6 bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
        <div className="h-16 w-16 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-2 shadow-sm border border-slate-100 dark:border-slate-700">
            <Store className="h-8 w-8 text-blue-500" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">No Store Selected</h3>
        <p className="text-slate-500 text-sm max-w-xs">Please select a store from the top switcher to manage its register session.</p>
      </div>
    );
  }

  const expectedCashTotal = openSession ? (openSession.openingCash + (liveStats?.cashSales || 0)) : 0;
  const variance = actualCash ? (parseFloat(actualCash) - expectedCashTotal) : 0;

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4">
      <PageHeader 
        title="Register Session" 
        description="Daily reconciliation and register management" 
      />

      {!openSession ? (
        <div className="max-w-2xl mx-auto py-12">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center shadow-lg shadow-slate-200/20 dark:shadow-none">
                <div className="h-20 w-20 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-8">
                    <Unlock className="h-10 w-10 text-blue-600" />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Register is Currently Closed</h2>
                <p className="text-slate-500 text-sm mt-3 mb-10 max-w-md mx-auto">Set your starting drawer amount to begin the daily session for {activeStore?.name}.</p>

                <div className="max-w-sm mx-auto space-y-8">
                    <div className="space-y-4 text-left">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Opening Drawer Amount</label>
                        <div className="relative group">
                            <input 
                                type="number" 
                                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl px-14 py-5 text-2xl font-bold text-center focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all shadow-sm group-hover:border-blue-200"
                                value={openingCash}
                                placeholder="0"
                                onChange={(e) => setOpeningCash(e.target.value)}
                            />
                            <DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-300 group-hover:text-blue-500 transition-colors" />
                        </div>
                    </div>

                    <button 
                        disabled={isProcessing}
                        onClick={handleOpenDay}
                        className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm uppercase tracking-widest shadow-xl shadow-blue-500/20 hover:shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-50"
                    >
                        {isProcessing ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : "Initiate Session"}
                    </button>
                </div>
            </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-10">
                {/* Active Session Card */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
                    <div className="flex items-center justify-between mb-10">
                        <div className="flex items-center gap-5">
                            <div className="h-14 w-14 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center border border-emerald-100 dark:border-emerald-800">
                                <Lock className="h-7 w-7 text-emerald-600" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Active Register</h3>
                                <p className="text-sm text-slate-500">Session started at {format(new Date(openSession.openedAt), "hh:mm a")}</p>
                            </div>
                        </div>
                        <div className="px-4 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-widest rounded-full animate-pulse border border-emerald-100 dark:border-emerald-800">
                           Live Terminal
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                        <div className="p-6 bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Initial Cash</p>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">{formatCurrency(openSession.openingCash)}</p>
                        </div>
                        <div className="p-6 bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Net Sales</p>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">{formatCurrency(liveStats?.totalSales || 0)}</p>
                        </div>
                        <div className="p-6 bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-900">
                            <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">Expected Balance</p>
                            <p className="text-2xl font-bold text-blue-700 dark:text-blue-300 mt-2">{formatCurrency(expectedCashTotal)}</p>
                        </div>
                    </div>

                    <div className="mt-10 pt-10 border-t border-slate-100 dark:border-slate-800">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-8">Revenue Channels</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                           <div className="flex items-center gap-5 p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                              <div className="h-10 w-10 rounded-full bg-slate-50 dark:bg-slate-700 flex items-center justify-center">
                                <CircleDollarSign className="h-5 w-5 text-slate-500" />
                              </div>
                              <div className="flex-1">
                                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cash</p>
                                 <p className="text-lg font-bold text-slate-900 dark:text-white">{formatCurrency(liveStats?.cashSales || 0)}</p>
                              </div>
                           </div>
                           <div className="flex items-center gap-5 p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                              <div className="h-10 w-10 rounded-full bg-slate-50 dark:bg-slate-700 flex items-center justify-center">
                                <CreditCard className="h-5 w-5 text-slate-500" />
                              </div>
                              <div className="flex-1">
                                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cards</p>
                                 <p className="text-lg font-bold text-slate-900 dark:text-white">{formatCurrency(liveStats?.cardSales || 0)}</p>
                              </div>
                           </div>
                           <div className="flex items-center gap-5 p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                              <div className="h-10 w-10 rounded-full bg-slate-50 dark:bg-slate-700 flex items-center justify-center">
                                <Smartphone className="h-5 w-5 text-slate-500" />
                              </div>
                              <div className="flex-1">
                                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Digital</p>
                                 <p className="text-lg font-bold text-slate-900 dark:text-white">{formatCurrency((liveStats?.upiSales || 0) + (liveStats?.onlineSales || 0))}</p>
                              </div>
                           </div>
                        </div>
                    </div>
                </div>

                {/* History Section */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                            <History className="h-6 w-6 text-slate-400" />
                            Recent Closures
                        </h3>
                        <button className="text-xs font-bold text-blue-600 hover:underline uppercase tracking-widest">View All</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       {history.slice(0, 4).map((item) => (
                          <div key={item.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 hover:shadow-md transition-all group">
                                <div className="flex items-center justify-between mb-4">
                                   <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 dark:bg-slate-800 px-3 py-1 rounded-full">
                                      {format(new Date(item.date), "MMM dd, yyyy")}
                                   </div>
                                   <Printer className="h-4 w-4 text-slate-300 group-hover:text-blue-500 transition-colors cursor-pointer" />
                                </div>
                                <div className="flex items-end justify-between">
                                   <div>
                                      <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(item.totalSales)}</p>
                                      <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-widest">{item.totalInvoices} Invoices Issued</p>
                                   </div>
                                   <div className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${
                                      item.cashVariance >= 0 
                                      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400" 
                                      : "bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400"
                                   }`}>
                                      {item.cashVariance === 0 ? "Balanced" : `${item.cashVariance > 0 ? '+' : ''}${item.cashVariance}`}
                                   </div>
                                </div>
                          </div>
                       ))}
                    </div>
                </div>
            </div>

            {/* Closure Sideband */}
            <div className="lg:col-span-4 space-y-8">
               <div className="bg-slate-900 dark:bg-slate-950 rounded-[2.5rem] p-10 space-y-10 sticky top-8 shadow-2xl overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 blur-[60px] rounded-full -mr-16 -mt-16" />
                  
                  <h3 className="text-2xl font-bold text-white relative z-10">End Daily Session</h3>
                  
                  <div className="space-y-8 relative z-10">
                      <div className="space-y-4">
                         <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Physical Cash Count</label>
                         <div className="relative group">
                            <input 
                                type="number" 
                                className="w-full bg-slate-800/50 border border-slate-800 rounded-2xl px-12 py-5 text-3xl font-bold text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-700"
                                placeholder="0.00"
                                value={actualCash}
                                onChange={(e) => setActualCash(e.target.value)}
                            />
                            <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-600 group-focus-within:text-blue-500" />
                         </div>
                      </div>

                      {actualCash && (
                         <div className={`p-6 rounded-2xl flex items-center justify-between animate-in slide-in-from-top-2 duration-300 ${
                            variance === 0
                             ? "bg-emerald-500/10 border border-emerald-500/20"
                             : "bg-rose-500/10 border border-rose-500/20"
                         }`}>
                            <div>
                               <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Drawer Variance</p>
                               <p className={`text-2xl font-bold mt-1 ${
                                 variance >= 0 ? "text-emerald-400" : "text-rose-400"
                               }`}>
                                 {variance > 0 ? "+" : ""}{variance.toFixed(2)}
                               </p>
                            </div>
                            <div className="text-right">
                                {variance === 0 ? (
                                   <div className="bg-emerald-500/20 text-emerald-500 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-emerald-500/20">Synced</div>
                                ) : (
                                   <div className="bg-rose-500/20 text-rose-500 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-rose-500/20">Delta Detected</div>
                                )}
                            </div>
                         </div>
                      )}

                      <div className="space-y-4">
                         <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Internal Notes</label>
                         <textarea 
                           className="w-full bg-slate-800/50 border border-slate-800 rounded-2xl px-5 py-4 text-sm text-slate-300 outline-none focus:ring-2 focus:ring-blue-500 resize-none h-32 placeholder:text-slate-700"
                           placeholder="Describe any shortages or excess..."
                           value={notes}
                           onChange={(e) => setNotes(e.target.value)}
                         />
                      </div>

                      <button 
                         disabled={isProcessing || !actualCash}
                         onClick={handleCloseDay}
                         className="w-full py-5 bg-white text-slate-900 hover:bg-slate-100 rounded-2xl font-bold text-sm uppercase tracking-widest transition-all active:scale-95 disabled:opacity-30 flex items-center justify-center gap-3 shadow-lg shadow-white/5"
                      >
                         {isProcessing ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                            <>
                               <Lock className="h-4 w-4" />
                               Generate Z-Report
                            </>
                         )}
                      </button>

                      <p className="text-[10px] text-slate-600 text-center leading-relaxed font-bold tracking-tight uppercase">
                         Closing will archive today&apos;s transactions <br/>and hard-reset the live metrics.
                      </p>
                  </div>
               </div>
            </div>
        </div>
      )}
    </div>
  );
}
