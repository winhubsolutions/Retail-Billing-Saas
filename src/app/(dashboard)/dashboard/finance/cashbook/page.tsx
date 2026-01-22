
"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  BookOpen, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Wallet,
  Calendar,
  Search,
  Loader2,
  Download
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import * as XLSX from "xlsx";

interface Transaction {
  id: string;
  type: 'SALE' | 'EXPENSE' | 'REFUND';
  description: string;
  amount: number;
  isCredit: boolean;
  date: string;
}

interface Stats {
  totalIn: number;
  totalOut: number;
  netBalance: number;
}

export default function CashbookPage() {
  const { activeStore } = useStore();
  
  const [data, setData] = useState<{ transactions: Transaction[], stats: Stats } | null>(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(format(new Date(), "yyyy-MM-01")); // First day of month
  const [endDate, setEndDate] = useState(format(new Date(), "yyyy-MM-dd"));     // Today

  useEffect(() => {
    if (activeStore) fetchData();
  }, [activeStore, startDate, endDate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/finance/cashbook?storeId=${activeStore?.id}&start=${startDate}&end=${endDate}`);
      setData(res.data);
    } catch {
      toast.error("Failed to load cashbook");
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = () => {
    if (!data) return;
    const sheetData = data.transactions.map(t => ({
        Date: format(new Date(t.date), "yyyy-MM-dd HH:mm"),
        Type: t.type,
        Description: t.description,
        "Credit (+)": t.isCredit ? t.amount : 0,
        "Debit (-)": !t.isCredit ? t.amount : 0,
    }));
    
    const ws = XLSX.utils.json_to_sheet(sheetData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Cashbook");
    XLSX.writeFile(wb, `Cashbook_${startDate}_${endDate}.xlsx`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <PageHeader 
        title="Digital Cashbook" 
        description="Track your daily cash inflow, outflow, and net balance."
        action={
             <button 
                onClick={exportExcel}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:shadow-primary/20 transition-all"
             >
                <Download className="h-4 w-4" /> Export Ledger
             </button>
        }
      />

      {/* Date Filter */}
      <div className="flex flex-col sm:flex-row items-center gap-4 bg-card p-4 rounded-2xl border shadow-sm">
         <div className="flex items-center gap-2 w-full sm:w-auto">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-black whitespace-nowrap">Date Range:</span>
         </div>
         <div className="flex items-center gap-2 w-full sm:w-auto flex-1">
            <input 
                type="date"
                className="bg-muted px-4 py-2 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-primary w-full sm:w-auto"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
            />
            <span className="text-muted-foreground font-bold">-</span>
            <input 
                type="date"
                className="bg-muted px-4 py-2 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-primary w-full sm:w-auto"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
            />
         </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl flex items-center gap-4 relative overflow-hidden">
             <div className="absolute right-0 top-0 opacity-10 p-4">
                 <ArrowUpCircle className="h-24 w-24 text-emerald-600" />
             </div>
             <div className="h-12 w-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
                 <ArrowUpCircle className="h-6 w-6" />
             </div>
             <div>
                 <p className="text-xs font-black uppercase text-emerald-700 tracking-widest">Total In</p>
                 <p className="text-2xl font-black text-emerald-700">
                    {loading ? "..." : formatCurrency(data?.stats.totalIn || 0)}
                 </p>
             </div>
         </div>

         <div className="bg-rose-50 border border-rose-100 p-6 rounded-3xl flex items-center gap-4 relative overflow-hidden">
             <div className="absolute right-0 top-0 opacity-10 p-4">
                 <ArrowDownCircle className="h-24 w-24 text-rose-600" />
             </div>
             <div className="h-12 w-12 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-600">
                 <ArrowDownCircle className="h-6 w-6" />
             </div>
             <div>
                 <p className="text-xs font-black uppercase text-rose-700 tracking-widest">Total Out</p>
                 <p className="text-2xl font-black text-rose-700">
                    {loading ? "..." : formatCurrency(data?.stats.totalOut || 0)}
                 </p>
             </div>
         </div>

         <div className="bg-card border p-6 rounded-3xl flex items-center gap-4 relative overflow-hidden shadow-sm">
             <div className="absolute right-0 top-0 opacity-5 p-4">
                 <Wallet className="h-24 w-24" />
             </div>
             <div className="h-12 w-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                 <Wallet className="h-6 w-6" />
             </div>
             <div>
                 <p className="text-xs font-black uppercase text-muted-foreground tracking-widest">Net Cash Balance</p>
                 <p className={`text-2xl font-black ${(data?.stats.netBalance || 0) >= 0 ? "text-primary" : "text-red-500"}`}>
                    {loading ? "..." : formatCurrency(data?.stats.netBalance || 0)}
                 </p>
             </div>
         </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
         <div className="p-6 border-b">
             <div className="flex items-center gap-2">
                 <BookOpen className="h-5 w-5 text-primary" />
                 <h3 className="font-black text-lg">Transaction Ledger</h3>
             </div>
         </div>

         {loading ? (
             <div className="p-20 flex flex-col items-center justify-center space-y-4">
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
                <p className="text-muted-foreground font-medium animate-pulse">Reconciling ledger...</p>
             </div>
         ) : !data?.transactions.length ? (
             <div className="p-20 text-center space-y-4">
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto opacity-50">
                   <BookOpen className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-sm font-bold text-muted-foreground">No cash transactions in this period</p>
             </div>
         ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-muted/30 border-b">
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Date</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Description</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Type</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground text-right">Credit (+)</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground text-right">Debit (-)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {data.transactions.map((t) => (
                            <tr key={t.id} className="hover:bg-muted/20">
                                <td className="px-6 py-4 text-xs font-bold text-muted-foreground">
                                    {format(new Date(t.date), "MMM dd, hh:mm a")}
                                </td>
                                <td className="px-6 py-4">
                                    <p className="text-sm font-bold">{t.description}</p>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase border ${
                                        t.type === 'SALE' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                                        t.type === 'REFUND' ? 'bg-amber-50 border-amber-100 text-amber-600' :
                                        'bg-rose-50 border-rose-100 text-rose-600'
                                    }`}>
                                        {t.type}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    {t.isCredit ? (
                                        <span className="font-black text-emerald-600">
                                            {formatCurrency(t.amount)}
                                        </span>
                                    ) : (
                                        <span className="text-muted-foreground/30">-</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    {!t.isCredit ? (
                                        <span className="font-black text-rose-600">
                                            {formatCurrency(t.amount)}
                                        </span>
                                    ) : (
                                        <span className="text-muted-foreground/30">-</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
         )}
      </div>
    </div>
  );
}