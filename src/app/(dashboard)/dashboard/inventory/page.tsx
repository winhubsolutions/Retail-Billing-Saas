"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  Plus, 
  Loader2, 
  TrendingUp, 
  TrendingDown, 
  Package, 
  AlertTriangle, 
  ArrowRight, 
  X,
  History,
  Box,
  ChevronRight,
  ArrowUpRight,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const STOCK_LOG_TYPES = [
  { value: "PURCHASE", label: "Stock Induction", icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { value: "SALE", label: "Inventory Outflow", icon: TrendingDown, color: "text-blue-500", bg: "bg-blue-500/10" },
  { value: "ADJUSTMENT", label: "Manual Re-sync", icon: Package, color: "text-amber-500", bg: "bg-amber-500/10" },
  { value: "RETURN", label: "Reverse Logistics", icon: TrendingUp, color: "text-indigo-500", bg: "bg-indigo-500/10" },
  { value: "DAMAGE", label: "Unit Attrition", icon: AlertTriangle, color: "text-rose-500", bg: "bg-rose-500/10" }
];

interface Product {
  id: string;
  name: string;
  sku: string | null;
  stock: number;
  minStock: number | null;
}

interface StockLog {
  id: string;
  productId: string;
  type: "PURCHASE" | "SALE" | "ADJUSTMENT" | "RETURN" | "DAMAGE";
  quantity: number;
  reason: string | null;
  createdAt: string;
  product: {
    name: string;
    sku: string | null;
  };
}

export default function InventoryPage() {
  const [logs, setLogs] = useState<StockLog[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    productId: "",
    type: "PURCHASE" as StockLog["type"],
    quantity: 0,
    reason: ""
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [logsRes, productsRes] = await Promise.all([
        axios.get("/api/inventory/stock-logs"),
        axios.get("/api/catalog/products")
      ]);
      setLogs(logsRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      console.error(error);
      toast.error("Cloud synchronization failure");
    } finally {
      setLoading(false);
    }
  };

  const getTypeConfig = (type: string) => {
    return STOCK_LOG_TYPES.find(t => t.value === type) || STOCK_LOG_TYPES[0];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.productId) {
      toast.error("Please specify a target SKU");
      return;
    }
    try {
      await axios.post("/api/inventory/stock-logs", formData);
      toast.success("Inventory node updated");
      setShowModal(false);
      setFormData({ productId: "", type: "PURCHASE", quantity: 0, reason: "" });
      fetchData();
    } catch (error) {
      console.error(error);
      toast.error("Adjustment protocol failed");
    }
  };

  const lowStockProducts = products.filter(p => p.minStock !== null && p.stock <= (p.minStock || 0));

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
        <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] animate-pulse">Parsing Warehouse Topology...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4 animate-in fade-in duration-700">
      <PageHeader 
        title="Stock Logistics" 
        description="Monitor unit flow and global inventory health across your enterprise clusters."
        action={
          <button 
            onClick={() => setShowModal(true)}
            className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-3 shadow-xl active:scale-95 transition-all hover:bg-blue-600 dark:hover:bg-blue-500 hover:text-white"
          >
            <Plus className="h-4 w-4" /> Log Adjustment
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Operational Feed */}
        <div className="lg:col-span-8 space-y-8">
           <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden min-h-[50vh]">
              <div className="p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 flex items-center justify-between">
                 <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-4 uppercase">
                    <History className="h-6 w-6 text-blue-600" />
                    Movement Ledger
                 </h3>
                 <div className="flex items-center gap-2">
                    <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Live Grid Feed</span>
                 </div>
              </div>

              <div className="overflow-x-auto scroller-hide">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                       <th className="px-10 py-6">Asset SKU</th>
                       <th className="px-10 py-6">Event Type</th>
                       <th className="px-10 py-6">Volume</th>
                       <th className="px-10 py-6">Delta Log</th>
                       <th className="px-10 py-6 text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-sans">
                    {logs.slice(0, 15).map((log) => {
                      const config = getTypeConfig(log.type);
                      return (
                        <tr key={log.id} className="group hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors">
                          <td className="px-10 py-8">
                             <div className="flex flex-col">
                                <span className="font-black text-sm text-slate-900 dark:text-white uppercase tracking-tight line-clamp-1">{log.product.name}</span>
                                <span className="text-[9px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest mt-1">{log.product.sku || 'SERIAL-PENDING'}</span>
                             </div>
                          </td>
                          <td className="px-10 py-8">
                             <div className={cn("inline-flex items-center gap-2 px-3 py-1 rounded-xl border border-transparent transition-all group-hover:bg-white dark:group-hover:bg-slate-800 group-hover:border-slate-100 dark:group-hover:border-slate-700", config.bg)}>
                                <config.icon className={cn("h-3 w-3", config.color)} />
                                <span className={cn("text-[9px] font-black uppercase tracking-widest", config.color)}>{config.label}</span>
                             </div>
                          </td>
                          <td className="px-10 py-8">
                             <span className={cn("text-lg font-black tracking-tighter transition-all", log.quantity > 0 ? "text-slate-900 dark:text-white" : "text-rose-500")}>
                                {log.quantity > 0 ? `+${log.quantity}` : log.quantity}
                             </span>
                          </td>
                          <td className="px-10 py-8 max-w-xs">
                             <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter leading-snug line-clamp-1">
                                {log.reason || 'Operational Normal'}
                             </p>
                          </td>
                          <td className="px-10 py-8 text-right">
                             <p className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                                {format(new Date(log.createdAt), "HH:mm:ss")}
                             </p>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {logs.length === 0 && (
                   <div className="p-20 text-center flex flex-col items-center">
                      <Box className="h-12 w-12 text-slate-200 mb-6" />
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Zero event traffic in ledger</p>
                   </div>
                )}
              </div>
           </div>
        </div>

        {/* Right: Critical Alerts */}
        <div className="lg:col-span-4 space-y-10">
           <div className="bg-rose-600 rounded-[3rem] p-10 text-white shadow-2xl shadow-rose-600/20 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-[4rem] transition-transform group-hover:scale-110" />
              <AlertCircle className="h-10 w-10 text-rose-200 mb-8" />
              <h3 className="text-2xl font-black uppercase tracking-tighter leading-none mb-2">Critical Attrition</h3>
              <p className="text-[10px] font-black text-rose-200 uppercase tracking-[0.2em] opacity-80 mb-10">Inventory units below threshold</p>
              
              <div className="space-y-4 max-h-[400px] overflow-y-auto scroller-hide pr-2">
                 {lowStockProducts.map(p => (
                   <div key={p.id} className="flex flex-col gap-2 p-5 bg-white/5 border border-white/5 backdrop-blur-md rounded-2.5rem group-hover:bg-white/10 transition-colors">
                      <div className="flex justify-between items-start">
                         <p className="text-[10px] font-black uppercase tracking-widest line-clamp-1">{p.name}</p>
                         <span className="text-[10px] font-black text-rose-300 px-2 py-0.5 rounded-lg bg-rose-500/20">{p.stock} Units</span>
                      </div>
                      <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                         <div className="h-full bg-white rounded-full" style={{ width: `${Math.max(10, Math.min(100, (p.stock / (p.minStock || 1)) * 100))}%` }} />
                      </div>
                   </div>
                 ))}
                 {lowStockProducts.length === 0 && (
                   <p className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-300 text-center p-10">All sectors stabilized</p>
                 )}
              </div>

              <button className="w-full mt-10 py-5 bg-white text-rose-600 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:-translate-y-1 transition-all shadow-xl">
                 Initialize Restock Node
              </button>
           </div>

           <div className="bg-slate-900 dark:bg-slate-950 rounded-[3rem] p-10 text-white border border-white/5 shadow-2xl relative overflow-hidden">
              <div className="flex items-center gap-4 mb-8">
                 <div className="h-10 w-10 bg-white/10 rounded-xl flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-emerald-400" />
                 </div>
                 <div>
                    <h4 className="font-black text-[11px] uppercase tracking-widest leading-none">Induction Rate</h4>
                    <p className="text-2xl font-black tracking-tighter mt-1">84.2%</p>
                 </div>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden mb-4">
                 <div className="h-full bg-emerald-400 rounded-full w-[84%]" />
              </div>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Optimized throughput detected in cluster B</p>
           </div>
        </div>
      </div>

      {/* Adjustment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-xl p-4 animate-in fade-in duration-500">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in duration-300">
             <div className="p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 flex items-center justify-between">
                <div className="flex items-center gap-6">
                   <div className="h-14 w-14 bg-slate-900 dark:bg-white rounded-[1.25rem] flex items-center justify-center shadow-xl">
                      <Package className="h-8 w-8 text-white dark:text-slate-900" />
                   </div>
                   <div>
                      <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">Delta Calibration</h2>
                      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em]">Asset Unit Adjuster</p>
                   </div>
                </div>
                <button onClick={() => setShowModal(false)} className="h-12 w-12 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl flex items-center justify-center transition-colors">
                   <X className="h-6 w-6" />
                </button>
             </div>

             <form onSubmit={handleSubmit} className="p-10 space-y-10">
                <div className="space-y-4">
                   <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Asset SKU</label>
                   <select 
                      className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-800 border-none rounded-2.5rem text-sm font-black text-slate-900 dark:text-white focus:ring-4 focus:ring-blue-500/10 appearance-none uppercase tracking-widest cursor-pointer"
                      value={formData.productId}
                      onChange={(e) => setFormData({...formData, productId: e.target.value})}
                   >
                      <option value="">SCAN OR SELECT UNIT</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({p.stock} ON-HAND)</option>
                      ))}
                   </select>
                </div>

                <div className="grid grid-cols-2 gap-8">
                   <div className="space-y-4">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Calibration Vector</label>
                      <select 
                        className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-800 border-none rounded-2.5rem text-[10px] font-black text-slate-900 dark:text-white appearance-none uppercase tracking-widest cursor-pointer"
                        value={formData.type}
                        onChange={(e) => setFormData({...formData, type: e.target.value as StockLog["type"]})}
                      >
                         {STOCK_LOG_TYPES.map(t => (
                           <option key={t.value} value={t.value}>{t.label}</option>
                         ))}
                      </select>
                   </div>
                   <div className="space-y-4">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Unit Magnitude</label>
                      <input 
                        type="number"
                        className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-800 border-none rounded-2.5rem text-sm font-black text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 text-center"
                        value={formData.quantity}
                        onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value)})}
                      />
                   </div>
                </div>

                <div className="space-y-4">
                   <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Orchestration Rationale</label>
                   <textarea 
                     className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-800 border-none rounded-2.5rem text-xs font-bold text-slate-500 outline-none focus:ring-4 focus:ring-blue-500/10 resize-none uppercase"
                     placeholder="State the reason for adjustment..."
                     rows={3}
                     value={formData.reason}
                     onChange={(e) => setFormData({...formData, reason: e.target.value})}
                   />
                </div>

                <button 
                  className="w-full py-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] font-black text-sm uppercase tracking-[0.3em] flex items-center justify-center gap-4 shadow-2xl active:scale-[0.98] transition-all"
                >
                   Finalize Calibration <ArrowUpRight className="h-5 w-5" />
                </button>
             </form>
          </div>
        </div>
      )}
    </div>
  );
}
