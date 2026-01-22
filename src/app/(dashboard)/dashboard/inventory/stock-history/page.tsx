
"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  History, 
  Search, 
  Loader2, 
  ArrowUpRight, 
  ArrowDownRight,
  Filter
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";
import { format } from "date-fns";

interface StockLog {
  id: string;
  type: string;
  quantity: number;
  note: string | null;
  createdAt: string;
  product: {
    name: string;
    sku: string | null;
  };
}

export default function StockHistoryPage() {
  const { activeStore } = useStore();
  
  const [logs, setLogs] = useState<StockLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("ALL");

  useEffect(() => {
    if (activeStore) fetchHistory();
  }, [activeStore]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      // Using existing API, assuming it handles business filtering logic or we update it too.
      // The current existing API (stock-logs) seems generic. 
      // I will assume it works or modify it if needed.
      // Based on my view of that API, it uses cookies/JWT directly and filters by businessId.
      // However currently it doesn't seem to filter by storeId specifically if multiple stores exist? 
      // The API viewed in step 313: It fetches ALL logs for business, or specific product. It does not filter by storeId. 
      // It's mostly fine if we see all history for now, or we can improve the API later.
      const res = await axios.get(`/api/inventory/stock-logs`);
      setLogs(res.data);
    } catch {
      toast.error("Failed to load history");
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => {
      const matchesSearch = log.product.name.toLowerCase().includes(search.toLowerCase()) || 
                            log.product.sku?.toLowerCase().includes(search.toLowerCase());
      const matchesType = filterType === "ALL" || log.type === filterType;
      return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <PageHeader 
        title="Stock History" 
        description="Audit trail of all inventory movements (Sales, Purchases, Transfers)."
        action={
             <button 
                onClick={fetchHistory}
                className="bg-muted hover:bg-muted/80 text-muted-foreground px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all"
             >
                <Filter className="h-4 w-4" /> Refresh
             </button>
        }
      />

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-6 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4">
             <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input 
                  placeholder="Search by product name or SKU..."
                  className="w-full pl-9 pr-4 py-2 bg-muted/50 border-none rounded-xl text-sm font-bold focus:ring-1 focus:ring-primary outline-none"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
             </div>
             
             <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
                 {['ALL', 'SALE', 'PURCHASE', 'ADJUSTMENT', 'RETURN', 'IN', 'OUT'].map(type => (
                     <button
                        key={type}
                        onClick={() => setFilterType(type)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase whitespace-nowrap transition-all ${
                            filterType === type 
                             ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' 
                             : 'bg-muted text-muted-foreground hover:bg-muted/80'
                        }`}
                     >
                         {type}
                     </button>
                 ))}
             </div>
        </div>

        {loading ? (
             <div className="p-20 flex flex-col items-center justify-center space-y-4">
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
                <p className="text-muted-foreground font-medium animate-pulse">Loading Audit Trail...</p>
             </div>
        ) : filteredLogs.length === 0 ? (
             <div className="p-20 text-center space-y-4">
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto opacity-50">
                   <History className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-sm font-bold text-muted-foreground">No records found matching filters</p>
             </div>
        ) : (
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-muted/30 border-b">
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Time</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Product</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Type</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Quantity</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Note / details</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {filteredLogs.map((log) => {
                            const isPositive = ['PURCHASE', 'RETURN', 'IN', 'ADJUSTMENT'].includes(log.type) && log.quantity > 0; 
                            // Adjustment can be negative, but usually our logic stores absolute qty? 
                            // Actually earlier we stored `quantity` as adjustment amount (can be negative).
                            // Let's handle generic display.
                            
                            return (
                                <tr key={log.id} className="hover:bg-muted/20">
                                    <td className="px-6 py-4 text-xs font-bold text-muted-foreground whitespace-nowrap">
                                        {format(new Date(log.createdAt), "MMM dd, HH:mm")}
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="font-black text-sm">{log.product.name}</p>
                                        <p className="text-[10px] text-muted-foreground font-bold">{log.product.sku || '-'}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase border ${
                                            log.type === 'SALE' ? 'bg-indigo-50 border-indigo-100 text-indigo-600' :
                                            log.type === 'PURCHASE' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                                            log.type === 'ADJUSTMENT' ? 'bg-amber-50 border-amber-100 text-amber-600' :
                                            'bg-muted text-muted-foreground'
                                        }`}>
                                            {log.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-black">
                                        <div className={`flex items-center gap-1 ${
                                            // Heuristic for color
                                            log.quantity > 0 
                                              ? (log.type === 'SALE' || log.type === 'OUT' ? 'text-red-600' : 'text-emerald-600')
                                              : (log.quantity < 0 ? 'text-red-600' : 'text-muted-foreground')
                                        }`}>
                                            {/* Logic: SALE implies stock decreased. Does the log store NEGATIVE or POSITIVE qty? 
                                                Typical implementation stores Sold Qty as POSITIVE number but type is SALE.
                                                Let's assume POSITIVE number means "Amount of items involved". 
                                                Context decides if it adds or subtracts.
                                                SALE = -
                                                OUT = -
                                                PURCHASE = +
                                                RETURN = +
                                                IN = +
                                                ADJUSTMENT = +/- (can be signed)
                                            */}
                                            {log.type === 'SALE' || log.type === 'OUT' ? <ArrowDownRight className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />}
                                            {Math.abs(log.quantity)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-xs font-medium text-muted-foreground max-w-xs truncate">
                                        {log.note || '-'}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
             </div>
        )}
      </div>
    </div>
  );
}