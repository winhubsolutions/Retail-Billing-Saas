"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  FileText, 
  BarChart3, 
  TrendingUp, 
  ShoppingBag, 
  Zap, 
  Activity,
  Box,
  ShieldCheck,
  Grid,
  Table,
  Loader2,
  DollarSign
} from "lucide-react";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import { formatCurrency, cn } from "@/lib/utils";
import axios, { AxiosError } from "axios";
import { generatePDFReport } from "@/lib/report-engine";
import { format } from "date-fns";

/** -----------------------------
 * ✅ Types
 * ------------------------------*/
interface StatsSummary {
  totalRevenue: number;
  todayRevenue: number;
  totalInvoices: number;
  todayInvoices: number;
}

interface TrendDay {
  day: string;
  revenue: number;
}

interface TopProduct {
  name: string;
  category: string;
  quantity: number;
}

interface StatsResponse {
  summary: StatsSummary;
  trend: TrendDay[];
  topProducts: TopProduct[];
}

interface Invoice {
  invoiceNumber: string;
  createdAt: string | Date;
  customer?: { name: string | null } | null;
  totalAmount: number;
  taxAmount?: number | null;
  paymentMethod?: string | null;
  status?: string | null;
}

interface Product {
  name: string;
  sku: string | null;
  stock: number;
  minStock: number | null;
  price: number;
  categoryId: string | null;
}

export default function ReportsPage() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get<StatsResponse>("/api/stats");
        setStats(res.data);
      } catch (error) {
        console.error("Failed to fetch reports", error);
        toast.error("Failed to fetch reports");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const handleExportSalesReport = async (formatType: 'EXCEL' | 'PDF') => {
    try {
      setExporting(`sales_${formatType}`);
      const res = await axios.get<Invoice[]>("/api/sales/invoices");
      const invoices = res.data ?? [];

      if (formatType === 'EXCEL') {
        const data = invoices.map((inv) => ({
          "Invoice #": inv.invoiceNumber,
          Date: format(new Date(inv.createdAt), 'PP'),
          Customer: inv.customer?.name || "Walk-in",
          "Total Amount": inv.totalAmount,
          "Tax Amount": inv.taxAmount ?? 0,
          Method: inv.paymentMethod ?? "-",
          Status: inv.status ?? "-",
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Sales Audit");
        XLSX.writeFile(wb, `sales_audit_${format(new Date(), 'yyyyMMdd')}.xlsx`);
      } else {
        const columns = ["Invoice #", "Date", "Customer", "Amount", "Tax", "Method", "Status"];
        const rows = invoices.map(inv => [
          inv.invoiceNumber,
          format(new Date(inv.createdAt), 'dd/MM/yy'),
          inv.customer?.name || "Walk-in",
          formatCurrency(inv.totalAmount),
          formatCurrency(inv.taxAmount || 0),
          inv.paymentMethod || "-",
          inv.status || "-"
        ]);
        generatePDFReport({
          title: "Sales Ledger Audit",
          businessName: "Retail Enterprise",
          period: `As of ${format(new Date(), 'PPP')}`
        }, columns, rows);
      }
      toast.success(`Sales report generated in ${formatType} format`);
    } catch (error: unknown) {
      const message = error instanceof AxiosError ? error.response?.data?.message : "Failed to generate sales report";
      toast.error(message || "Failed to generate sales report");
    } finally {
      setExporting(null);
    }
  };

  const handleExportInventoryReport = async (formatType: 'EXCEL' | 'PDF') => {
    try {
      setExporting(`inventory_${formatType}`);
      const res = await axios.get<Product[]>("/api/catalog/products");
      const products = res.data ?? [];

      if (formatType === 'EXCEL') {
        const data = products.map(p => ({
          "SKU/Name": p.name,
          "ID": p.sku || "N/A",
          "Current On-Hand": p.stock,
          "Minimum Threshold": p.minStock || 0,
          "Unit Price": p.price,
          "Inventory Value": p.stock * p.price
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Inventory Audit");
        XLSX.writeFile(wb, `inventory_audit_${format(new Date(), 'yyyyMMdd')}.xlsx`);
      } else {
        const columns = ["Product Name", "SKU", "On-Hand", "Threshold", "Price", "Value"];
        const rows = products.map(p => [
          p.name,
          p.sku || "N/A",
          p.stock.toString(),
          (p.minStock || 0).toString(),
          formatCurrency(p.price),
          formatCurrency(p.stock * p.price)
        ]);
        generatePDFReport({
          title: "Global Inventory Health",
          businessName: "Retail Enterprise",
          period: `Live Snapshot: ${format(new Date(), 'p')}`
        }, columns, rows);
      }
      toast.success("Inventory audit completed");
    } catch (error: unknown) {
      const message = error instanceof AxiosError ? error.response?.data?.message : "Cloud synchronization failure for inventory";
      toast.error(message || "Cloud synchronization failure for inventory");
    } finally {
      setExporting(null);
    }
  };

  const handleExportExpenseReport = async (formatType: 'PDF' | 'EXCEL') => {
    try {
      setExporting(`expenses_${formatType}`);
      const res = await axios.get("/api/finance/expenses");
      const expenses = res.data;

      if (formatType === 'EXCEL') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data = expenses.map((e: any) => ({
          "Date": format(new Date(e.createdAt), 'PPP'),
          "Title": e.title || e.description,
          "Category": e.category || "General",
          "Amount": e.amount,
          "Status": e.status,
          "Payment Method": e.paymentMethod || "N/A"
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Fiscal Outflows");
        XLSX.writeFile(wb, `expense_audit_${format(new Date(), 'yyyyMMdd')}.xlsx`);
      } else {
        const columns = ["Date", "Description", "Category", "Method", "Status", "Amount"];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rows = expenses.map((e: any) => [
          format(new Date(e.createdAt), 'MMM dd'),
          e.title || e.description || "Unlabeled",
          e.category || "General",
          e.paymentMethod || "N/A",
          e.status,
          formatCurrency(e.amount)
        ]);
        generatePDFReport({
          title: "Operational Fiscal Outflows",
          businessName: "Retail Enterprise",
          period: `Full Audit Ledger: ${format(new Date(), 'PPP')}`
        }, columns, rows);
      }
      toast.success("Expense audit completed");
    } catch (error: unknown) {
      const message = error instanceof AxiosError ? error.response?.data?.message : "Cloud synchronization failure for expenses";
      toast.error(message || "Cloud synchronization failure for expenses");
    } finally {
      setExporting(null);
    }
  };


  if (loading || !stats) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center space-y-6">
        <div className="relative">
            <div className="h-20 w-20 rounded-[2rem] border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
                <Activity className="h-8 w-8 text-blue-500 animate-pulse" />
            </div>
        </div>
        <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.4em] animate-pulse">Aggregating Cross-Functional Enterprise Data...</p>
      </div>
    );
  }

  const maxRevenue = Math.max(...stats.trend.map((d) => d.revenue), 1);

  return (
    <div className="space-y-12 pb-20 max-w-7xl mx-auto px-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
      <PageHeader
        title="Intelligence Reports"
        description="Extract high-fidelity insights and regulatory audits from your commercial infrastructure."
      />

      {/* Real-time KPI Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Gross Cumulative", val: formatCurrency(stats.summary.totalRevenue), icon: DollarSign, color: "blue" },
          { label: "Daily Propagation", val: formatCurrency(stats.summary.todayRevenue), icon: TrendingUp, color: "emerald" },
          { label: "Transaction Volume", val: stats.summary.totalInvoices, icon: ShoppingBag, color: "indigo" },
          { label: "Active Terminal Ops", val: stats.summary.todayInvoices, icon: Zap, color: "amber" }
        ].map((kpi, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 px-8 py-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 relative group overflow-hidden">
             <div className={cn("absolute top-0 right-0 w-24 h-24 blur-[40px] rounded-full -mr-12 -mt-12 transition-colors", `bg-${kpi.color}-500/5 group-hover:bg-${kpi.color}-500/10`)} />
             <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center mb-6", `bg-${kpi.color}-50 dark:bg-${kpi.color}-900/20`)}>
                <kpi.icon className={cn("h-6 w-6", `text-${kpi.color}-600`)} />
             </div>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">{kpi.label}</p>
             <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter leading-none">{kpi.val}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Trajectory Heatmap */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative">
           <div className="flex items-center justify-between mb-12">
             <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Financial Trajectory</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">7-Day revenue propagation cycles</p>
             </div>
             <div className="h-12 w-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-blue-500" />
             </div>
           </div>

           <div className="h-72 flex items-end justify-between items-stretch gap-4 px-4">
             {stats.trend.map((day, i) => {
               const height = (day.revenue / maxRevenue) * 100;
               return (
                 <div key={i} className="flex-1 flex flex-col justify-end group cursor-pointer">
                   <div className="relative flex flex-col items-center justify-end h-full">
                     <div className="absolute -top-10 bg-slate-900 text-white text-[9px] font-black px-3 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 shadow-xl">
                        {formatCurrency(day.revenue)}
                     </div>
                     <div
                        className="w-full bg-slate-50 dark:bg-slate-800 rounded-[1rem] group-hover:bg-blue-600 transition-all duration-700 relative overflow-hidden"
                        style={{ height: `${Math.max(height, 8)}%` }}
                     >
                        <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent" />
                     </div>
                   </div>
                   <p className="text-center text-[9px] font-black uppercase text-slate-300 dark:text-slate-600 mt-6 tracking-widest group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                     {day.day}
                   </p>
                 </div>
               );
             })}
           </div>
        </div>

        {/* Global Distribution */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden">
           <div className="mb-10">
             <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Elite Catalog</h3>
             <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Dominant SKU vectors</p>
           </div>

           <div className="space-y-8">
             {stats.topProducts.map((product, i) => (
               <div key={i} className="flex items-center justify-between group">
                 <div className="flex items-center gap-6">
                    <div className="h-12 w-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center font-black text-xs text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all group-hover:scale-110">
                      0{i + 1}
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">{product.name}</p>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">
                        {product.category || 'GENERIC'}
                      </p>
                    </div>
                 </div>
                 <div className="text-right">
                    <p className="text-sm font-black text-blue-600">{product.quantity}</p>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Units Sold</p>
                 </div>
               </div>
             ))}
           </div>
        </div>
      </div>

      {/* Automated Audit Generation Hub */}
      <div className="bg-slate-900 dark:bg-slate-950 rounded-[3.5rem] p-16 text-white relative overflow-hidden group">
         <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 blur-[120px] rounded-full -mr-32 -mt-32 transition-transform group-hover:scale-110" />
         
         <div className="relative z-10">
            <div className="flex items-center gap-8 mb-16">
               <div className="h-20 w-20 bg-blue-600 rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-blue-500/20">
                  <ShieldCheck className="h-10 w-10 text-white" />
               </div>
               <div>
                  <h2 className="text-3xl font-black tracking-tighter mb-2">Audit Synchronization Node</h2>
                  <p className="text-slate-400 font-medium max-w-xl">Initialize high-fidelity extraction of historical transaction records, stock topology, and fiscal outflows in regulatory-compliant formats.</p>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
               {[
                 { 
                   title: "Daily Sales Audit", 
                   desc: "Complete ledger of individual commercial trades and tax liabilities", 
                   icon: FileText, 
                   onPdf: () => handleExportSalesReport('PDF'),
                   onExcel: () => handleExportSalesReport('EXCEL'),
                   id: 'sales'
                 },
                 { 
                   title: "Inventory Topology", 
                   desc: "Global warehouse snapshot including attrition alerts and total equity", 
                   icon: Box, 
                   onPdf: () => handleExportInventoryReport('PDF'),
                   onExcel: () => handleExportInventoryReport('EXCEL'),
                   id: 'inventory'
                 },
                 { 
                   title: "Fiscal Outflows", 
                   desc: "Summary of operational overheads and strategic asset procurement", 
                   icon: Activity, 
                   onPdf: () => handleExportExpenseReport('PDF'),
                   onExcel: () => handleExportExpenseReport('EXCEL'),
                   id: 'expenses'
                 }
               ].map((audit) => (
                 <div key={audit.id} className="bg-white/5 border border-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 hover:bg-white/10 transition-all group/audit">
                     <div className="h-12 w-12 bg-white/10 rounded-2xl flex items-center justify-center mb-8 text-blue-400 group-hover/audit:scale-110 transition-transform">
                        <audit.icon className="h-6 w-6" />
                     </div>
                    <h4 className="text-xl font-black mb-3 tracking-tight">{audit.title}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed mb-10 min-h-[40px] opacity-60">{audit.desc}</p>
                    
                    <div className="flex gap-4">
                       <button 
                         onClick={audit.onPdf}
                         disabled={!!exporting}
                         className="flex-1 bg-white text-slate-900 h-14 rounded-2xl font-black text-[9px] uppercase tracking-widest flex items-center justify-center gap-2 hover:scale-105 transition-all disabled:opacity-30"
                       >
                          {exporting === `${audit.id}_PDF` ? <Loader2 className="h-3 w-3 animate-spin" /> : <Grid className="h-3 w-3" />}
                          PDF Audit
                       </button>
                       <button 
                         onClick={audit.onExcel}
                         disabled={!!exporting}
                         className="flex-1 bg-blue-600/10 border border-blue-500/20 text-blue-400 h-14 rounded-2xl font-black text-[9px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-blue-600/20 transition-all disabled:opacity-30"
                       >
                          {exporting === `${audit.id}_EXCEL` ? <Loader2 className="h-3 w-3 animate-spin" /> : <Table className="h-3 w-3" />}
                          Excel Grid
                       </button>
                    </div>
                 </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
}
