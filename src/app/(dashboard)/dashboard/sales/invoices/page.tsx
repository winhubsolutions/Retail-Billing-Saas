"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  FileText, 
  Search, 
  Download, 
  Loader2, 
  Calendar, 
  User,
  ArrowUpRight,
  Filter,
  Printer
} from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import { format } from "date-fns";
import axios from "axios";
import Link from "next/link";

interface Invoice {
  id: string;
  invoiceNumber: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
  customer?: {
    name: string;
  };
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const res = await axios.get("/api/sales/invoices");
        setInvoices(res.data);
      } catch {
        console.error("Failed to fetch invoices");
      } finally {
        setLoading(false);
      }
    };
    fetchInvoices();
  }, []);

  const filteredInvoices = invoices.filter((inv) => 
    inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
    (inv.customer?.name || "Walk-in Guest").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4">
      <PageHeader 
        title="Revenue Ledger" 
        description="Monitor and reconcile all storefront transactions."
        action={
          <button className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-blue-600 dark:hover:bg-blue-500 hover:text-white transition-all shadow-xl shadow-slate-900/10 dark:shadow-none active:scale-95">
            <Download className="h-4 w-4" /> Export Ledger
          </button>
        }
      />

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden min-h-[60vh]">
        <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="relative max-w-md w-full group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Filter by ID or Customer..." 
              className="w-full pl-14 pr-6 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs font-bold outline-none ring-offset-background placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all uppercase tracking-tight"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-3">
             <button className="h-12 px-6 flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-white dark:hover:bg-slate-700 transition-all">
                <Filter className="h-4 w-4" /> 
                <span>Advanced View</span>
             </button>
          </div>
        </div>

        {loading ? (
          <div className="py-40 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
            <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] animate-pulse">Synchronizing Records...</p>
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="py-40 text-center px-10">
            <div className="inline-flex h-24 w-24 items-center justify-center rounded-[2rem] bg-slate-50 dark:bg-slate-800 mb-8 border border-slate-100 dark:border-slate-700 shadow-sm">
              <FileText className="h-10 w-10 text-slate-300" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Zero Invoices Found</h2>
            <p className="text-slate-400 text-sm font-medium max-w-sm mx-auto leading-relaxed">
              Initiate your first sale through the terminal to generate active ledger entries and thermal receipts.
            </p>
            <Link href="/dashboard/pos" className="mt-8 inline-flex items-center gap-2 text-blue-600 text-[11px] font-black uppercase tracking-widest hover:underline">
               Go to POS Terminal <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                  <th className="px-10 py-6">Control ID</th>
                  <th className="px-10 py-6">Guest / Customer</th>
                  <th className="px-10 py-6">Timestamp</th>
                  <th className="px-10 py-6">Volume</th>
                  <th className="px-10 py-6">Verification</th>
                  <th className="px-10 py-6 text-right">Channel</th>
                  <th className="px-10 py-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors group">
                    <td className="px-10 py-8">
                      <Link href={`/dashboard/sales/invoices/${inv.id}`} className="group-hover:text-blue-600 transition-colors">
                        <p className="font-black text-sm text-slate-900 dark:text-white">#{inv.invoiceNumber}</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Audit Ready</p>
                      </Link>
                    </td>
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-100 dark:border-slate-700">
                          <User className="h-4 w-4 text-slate-400" />
                        </div>
                        <div>
                           <p className="font-black text-sm text-slate-700 dark:text-slate-200">{inv.customer?.name || "Walk-in Guest"}</p>
                           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Direct Purchase</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-2 text-slate-500 font-bold text-xs">
                        <Calendar className="h-3.5 w-3.5 text-slate-300" />
                        {format(new Date(inv.createdAt), "dd MMM, yyyy")}
                      </div>
                    </td>
                    <td className="px-10 py-8">
                      <p className="font-black text-md text-slate-900 dark:text-white">{formatCurrency(inv.totalAmount)}</p>
                    </td>
                    <td className="px-10 py-8">
                      <span className={cn(
                        "px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border",
                        inv.status === 'PAID' 
                        ? "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900"
                        : "bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-900"
                      )}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-10 py-8 text-right">
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{inv.paymentMethod}</p>
                    </td>
                    <td className="px-10 py-8 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="h-10 w-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all">
                           <Printer className="h-4 w-4" />
                        </button>
                        <Link 
                           href={`/dashboard/sales/invoices/${inv.id}`}
                           className="h-10 w-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all"
                        >
                           <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        
        <div className="p-10 bg-slate-50/50 dark:bg-slate-800/30 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
               End of Records Ledger - {filteredInvoices.length} Entries Synchronized
            </p>
        </div>
      </div>
    </div>
  );
}
