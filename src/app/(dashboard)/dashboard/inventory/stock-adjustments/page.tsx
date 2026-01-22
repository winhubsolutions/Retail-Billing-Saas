
"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  ClipboardCheck, 
  Search, 
  Plus, 
  Loader2, 
  History, 
  ArrowRight,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";
import { format } from "date-fns";

interface AdjustmentLog {
  id: string;
  product: {
    name: string;
    sku: string | null;
  };
  quantity: number;
  note: string | null;
  createdAt: string;
}

interface Product {
  id: string;
  name: string;
  sku: string | null;
  stock: number;
}

interface AdjustmentItem {
  productId: string;
  name: string;
  currentStock: number;
  newStock: number;
  method: 'SET'; // Simplify for UI: user sets "New Stock"
}

export default function StockAdjustmentsPage() {
  const { activeStore } = useStore();
  
  const [logs, setLogs] = useState<AdjustmentLog[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedItems, setSelectedItems] = useState<AdjustmentItem[]>([]);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (activeStore) fetchLogs();
  }, [activeStore]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/inventory/adjustments?storeId=${activeStore?.id}`);
      setLogs(res.data);
    } catch (error) {
      toast.error("Failed to load adjustment history");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchProducts = async (query: string) => {
    setProductSearch(query);
    if (query.length < 2) {
        setProducts([]);
        return;
    }
    
    try {
        // Reuse products API
        const res = await axios.get(`/api/catalog/products?search=${query}&storeId=${activeStore?.id}`);
        setProducts(res.data);
    } catch (error) {
        console.error("Failed to search products");
    }
  };

  const addItemToAdjustment = (product: Product) => {
    if (selectedItems.find(i => i.productId === product.id)) return;
    
    setSelectedItems([...selectedItems, {
        productId: product.id,
        name: product.name,
        currentStock: product.stock,
        newStock: product.stock,
        method: 'SET'
    }]);
    setProductSearch("");
    setProducts([]);
  };

  const handleUpdateItem = (productId: string, newStock: number) => {
    setSelectedItems(prev => prev.map(item => 
        item.productId === productId ? { ...item, newStock } : item
    ));
  };

  const handleRemoveItem = (productId: string) => {
    setSelectedItems(prev => prev.filter(i => i.productId !== productId));
  };

  const handleSubmit = async () => {
     if (selectedItems.length === 0) {
         toast.error("Please add products to adjust");
         return;
     }
     
     if (!reason) {
         toast.error("Please provide a reason");
         return;
     }

     // Filter out items where stock didn't change
     const itemsToSubmit = selectedItems.filter(i => i.newStock !== i.currentStock).map(i => ({
         productId: i.productId,
         quantity: i.newStock,
         method: 'SET'
     }));

     if (itemsToSubmit.length === 0) {
         toast.error("No stock changes detected");
         return;
     }

     setIsSubmitting(true);
     try {
         await axios.post("/api/inventory/adjustments", {
             items: itemsToSubmit,
             reason,
             storeId: activeStore?.id
         });
         
         toast.success("Stock adjustments applied successfully");
         setShowModal(false);
         // Reset
         setSelectedItems([]);
         setReason("");
         fetchLogs();
     } catch (error) {
         toast.error("Failed to apply adjustments");
     } finally {
         setIsSubmitting(false);
     }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader 
        title="Stock Adjustments" 
        description="Correct inventory levels for breakage, theft, or audit discrepancies."
        action={
          <button 
            onClick={() => setShowModal(true)}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-xl font-black flex items-center gap-2 shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all"
          >
            <Plus className="h-4 w-4" /> New Adjustment
          </button>
        }
      />

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-6 border-b">
           <div className="flex items-center gap-2 font-black text-lg">
               <History className="h-5 w-5 text-primary" />
               Recent Adjustments
           </div>
        </div>

        {loading ? (
             <div className="p-20 flex flex-col items-center justify-center space-y-4">
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
                <p className="text-muted-foreground font-medium animate-pulse">Loading Logs...</p>
             </div>
        ) : logs.length === 0 ? (
             <div className="p-20 text-center space-y-4">
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto opacity-50">
                   <ClipboardCheck className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-sm font-bold text-muted-foreground">No adjustment audits found</p>
             </div>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-muted/30 border-b">
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Date</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Product</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Reason / Note</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground text-right">Adjustment</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {logs.map((log) => (
                            <tr key={log.id} className="hover:bg-muted/20">
                                <td className="px-6 py-4 text-xs font-bold text-muted-foreground">
                                    {format(new Date(log.createdAt), "MMM dd, yyyy HH:mm")}
                                </td>
                                <td className="px-6 py-4">
                                    <p className="font-black text-sm">{log.product.name}</p>
                                    <p className="text-[10px] text-muted-foreground font-bold">{log.product.sku}</p>
                                </td>
                                <td className="px-6 py-4 text-sm max-w-xs truncate">
                                    {log.note || '-'}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black ${
                                        log.quantity > 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                                    }`}>
                                        {log.quantity > 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                                        {log.quantity > 0 ? '+' : ''}{log.quantity}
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
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
             <div className="bg-card w-full max-w-3xl border rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                 <div className="p-6 border-b flex items-center justify-between bg-muted/20">
                    <div>
                        <h3 className="text-xl font-black">Stock Adjustment</h3>
                        <p className="text-sm text-muted-foreground">Audit and fix inventory levels.</p>
                    </div>
                    <button onClick={() => setShowModal(false)} className="p-2 hover:bg-muted rounded-full">
                         <span className="sr-only">Close</span>
                         <ArrowRight className="h-5 w-5 rotate-180" />
                    </button>
                 </div>

                 <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Product Search */}
                    <div className="space-y-4">
                        <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Search Product</label>
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <input 
                                autoFocus
                                placeholder="Scan barcode or type name..."
                                className="w-full pl-12 pr-4 py-3 bg-muted/50 border-none rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary"
                                value={productSearch}
                                onChange={(e) => handleSearchProducts(e.target.value)}
                            />
                        </div>

                        {/* Search Results */}
                        {products.length > 0 && (
                            <div className="mt-2 space-y-1 max-h-40 overflow-y-auto border rounded-xl p-2 bg-card">
                                {products.map(p => (
                                    <button 
                                        key={p.id}
                                        onClick={() => addItemToAdjustment(p)}
                                        className="w-full flex items-center justify-between p-2 hover:bg-muted rounded-lg text-left transition-colors"
                                    >
                                        <div>
                                            <p className="font-bold text-sm">{p.name}</p>
                                            <p className="text-[10px] text-muted-foreground">Current: {p.stock}</p>
                                        </div>
                                        <Plus className="h-4 w-4 text-primary" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Selected Items */}
                    {selectedItems.length > 0 && (
                        <div className="space-y-3">
                            <h4 className="font-black text-sm">Items to Adjust</h4>
                            <div className="border rounded-2xl overflow-hidden">
                                <table className="w-full text-left">
                                    <thead className="bg-muted/50">
                                        <tr>
                                            <th className="px-4 py-3 text-xs font-black uppercase">Product</th>
                                            <th className="px-4 py-3 text-xs font-black uppercase text-center">Current</th>
                                            <th className="px-4 py-3 text-xs font-black uppercase text-center w-32">New Stock</th>
                                            <th className="px-4 py-3 text-xs font-black uppercase text-center">Diff</th>
                                            <th className="w-10"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {selectedItems.map((item) => {
                                            const diff = item.newStock - item.currentStock;
                                            return (
                                                <tr key={item.productId} className={diff !== 0 ? (diff > 0 ? "bg-emerald-50/50" : "bg-red-50/50") : ""}>
                                                    <td className="px-4 py-3">
                                                        <p className="text-sm font-bold">{item.name}</p>
                                                    </td>
                                                    <td className="px-4 py-3 text-center text-sm font-bold text-muted-foreground">
                                                        {item.currentStock}
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
                                                        <input 
                                                            type="number"
                                                            className="w-full text-center bg-card border rounded-lg py-1.5 text-sm font-black focus:ring-2 focus:ring-primary/20 outline-none"
                                                            value={item.newStock}
                                                            onChange={(e) => handleUpdateItem(item.productId, parseInt(e.target.value) || 0)}
                                                        />
                                                    </td>
                                                    <td className={`px-4 py-3 text-center text-xs font-black ${
                                                        diff > 0 ? "text-emerald-600" : diff < 0 ? "text-red-600" : "text-muted-foreground"
                                                    }`}>
                                                        {diff > 0 ? '+' : ''}{diff}
                                                    </td>
                                                    <td className="px-2 text-center">
                                                        <button 
                                                            onClick={() => handleRemoveItem(item.productId)}
                                                            className="text-muted-foreground hover:text-red-500 transition-colors"
                                                        >
                                                            &times;
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Reason for Adjustment</label>
                        <select 
                            className="w-full p-4 bg-muted/50 border-none rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary appearance-none"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                        >
                            <option value="">Select a reason...</option>
                            <option value="Stock Audit">Stock Audit / Count</option>
                            <option value="Damaged Goods">Damaged / Expired Goods</option>
                            <option value="Theft / Lost">Theft / Lost Inventory</option>
                            <option value="Data Entry Error">Data Entry Correction</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                 </div>

                 <div className="p-6 pt-2">
                        <button 
                             onClick={handleSubmit}
                             disabled={isSubmitting || selectedItems.length === 0}
                             className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-black shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:shadow-none"
                         >
                             {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <ClipboardCheck className="h-5 w-5" />}
                             {isSubmitting ? "UPDATING INVENTORY..." : "CONFIRM ADJUSTMENT"}
                         </button>
                 </div>
             </div>
          </div>
      )}
    </div>
  );
}