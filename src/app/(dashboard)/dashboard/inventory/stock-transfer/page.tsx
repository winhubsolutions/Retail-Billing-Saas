
"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  ArrowRightLeft, 
  Store, 
  Search, 
  Plus, 
  Trash2, 
  Loader2, 
  ArrowRight,
  AlertTriangle 
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";

interface Store {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  sku: string | null;
  stock: number;
}

interface TransferItem {
  productId: string;
  name: string;
  currentStock: number;
  transferQty: number;
}

export default function StockTransferPage() {
  const { activeStore, stores } = useStore();
  
  const [destStoreId, setDestStoreId] = useState("");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [transferItems, setTransferItems] = useState<TransferItem[]>([]);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter available destination stores
  const destStores = stores.filter(s => s.id !== activeStore?.id);

  const handleSearch = async (query: string) => {
    setSearch(query);
    if (query.length < 2) {
      setProducts([]);
      return;
    }

    try {
      const res = await axios.get(`/api/catalog/products?search=${query}&storeId=${activeStore?.id}`);
      setProducts(res.data);
    } catch {
      console.error("Failed to search products");
    }
  };

  const addItem = (product: Product) => {
    if (transferItems.find(i => i.productId === product.id)) return;
    
    setTransferItems([...transferItems, {
        productId: product.id,
        name: product.name,
        currentStock: product.stock,
        transferQty: 1
    }]);
    setSearch("");
    setProducts([]);
  };

  const removeItem = (id: string) => {
      setTransferItems(prev => prev.filter(i => i.productId !== id));
  };

  const updateQty = (id: string, qty: number) => {
      setTransferItems(prev => prev.map(i => i.productId === id ? {
          ...i,
          transferQty: Math.min(i.currentStock, Math.max(1, qty))
      } : i));
  };

  const handleSubmit = async () => {
      if (!destStoreId) {
          toast.error("Please select a destination store");
          return;
      }
      if (transferItems.length === 0) {
          toast.error("Please add items to transfer");
          return;
      }

      setIsSubmitting(true);
      try {
          await axios.post("/api/inventory/transfers", {
              sourceStoreId: activeStore?.id,
              destStoreId,
              items: transferItems.map(i => ({
                  productId: i.productId,
                  quantity: i.transferQty
              })),
              notes
          });
          toast.success("Stock transferred successfully");
          setTransferItems([]);
          setNotes("");
          setDestStoreId("");
      } catch (error: any) {
          toast.error(error.response?.data?.error || "Transfer failed");
      } finally {
          setIsSubmitting(false);
      }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <PageHeader 
        title="Inter-Store Transfer" 
        description="Move inventory from the current store to another branch."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
              {/* Product Search */}
              <div className="bg-card p-6 rounded-2xl border space-y-4">
                  <h3 className="font-black text-lg flex items-center gap-2">
                      <Search className="h-5 w-5 text-primary" />
                      Find Products
                  </h3>
                  <div className="relative">
                      <input 
                          placeholder="Search products in current store..."
                          className="w-full pl-4 pr-12 py-3 bg-muted/50 border-none rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary"
                          value={search}
                          onChange={(e) => handleSearch(e.target.value)}
                      />
                      {products.length > 0 && (
                          <div className="absolute top-full left-0 right-0 mt-2 bg-card border rounded-xl shadow-xl z-10 max-h-60 overflow-y-auto p-2">
                              {products.map(p => (
                                  <button 
                                    key={p.id}
                                    onClick={() => addItem(p)}
                                    disabled={p.stock <= 0}
                                    className="w-full flex items-center justify-between p-3 hover:bg-muted rounded-lg text-left disabled:opacity-50"
                                  >
                                      <div>
                                          <p className="font-bold text-sm">{p.name}</p>
                                          <p className="text-[10px] text-muted-foreground">SKU: {p.sku || '-'} • Stock: {p.stock}</p>
                                      </div>
                                      <Plus className="h-4 w-4 text-primary" />
                                  </button>
                              ))}
                          </div>
                      )}
                  </div>
              </div>

              {/* Items List */}
              <div className="bg-card rounded-2xl border overflow-hidden">
                  <div className="p-4 border-b bg-muted/20">
                      <h3 className="font-black text-sm uppercase tracking-widest text-muted-foreground">Transfer Manifest</h3>
                  </div>
                  {transferItems.length === 0 ? (
                      <div className="p-12 text-center text-muted-foreground">
                          <p className="text-sm font-bold opacity-50">No items added yet</p>
                      </div>
                  ) : (
                      <div className="divide-y">
                          {transferItems.map(item => (
                              <div key={item.productId} className="p-4 flex items-center justify-between hover:bg-muted/10">
                                  <div>
                                      <p className="font-black text-sm">{item.name}</p>
                                      <p className="text-[10px] text-muted-foreground font-bold">Available: {item.currentStock}</p>
                                  </div>
                                  <div className="flex items-center gap-4">
                                      <div className="flex items-center gap-2">
                                          <span className="text-xs font-bold text-muted-foreground">Qty:</span>
                                          <input 
                                              type="number"
                                              className="w-20 p-2 bg-muted border rounded-lg text-center font-black text-sm"
                                              value={item.transferQty}
                                              onChange={(e) => updateQty(item.productId, parseInt(e.target.value) || 0)}
                                          />
                                      </div>
                                      <button 
                                        onClick={() => removeItem(item.productId)}
                                        className="p-2 text-muted-foreground hover:text-red-500 transition-colors"
                                      >
                                          <Trash2 className="h-4 w-4" />
                                      </button>
                                  </div>
                              </div>
                          ))}
                      </div>
                  )}
              </div>
          </div>

          <div className="space-y-6">
              {/* Configuration */}
              <div className="bg-card p-6 rounded-2xl border space-y-6 sticky top-6">
                  <div className="space-y-4">
                      <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
                          <label className="text-xs font-black uppercase tracking-widest text-primary/60">Source Store</label>
                          <div className="flex items-center gap-2 mt-1">
                              <Store className="h-5 w-5 text-primary" />
                              <span className="font-black text-lg">{activeStore?.name}</span>
                          </div>
                      </div>
                      
                      <div className="flex justify-center">
                          <ArrowRight className="h-6 w-6 text-muted-foreground rotate-90 lg:rotate-0" />
                      </div>

                      <div className="space-y-2">
                          <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Destination Store</label>
                          <select 
                             className="w-full p-4 bg-muted border-none rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary appearance-none"
                             value={destStoreId}
                             onChange={(e) => setDestStoreId(e.target.value)}
                          >
                              <option value="">Select Branch...</option>
                              {destStores.map(s => (
                                  <option key={s.id} value={s.id}>{s.name}</option>
                              ))}
                          </select>
                      </div>

                      <div className="space-y-2">
                          <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Transfer Notes</label>
                          <textarea 
                              className="w-full p-4 bg-muted border-none rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary h-24 resize-none"
                              placeholder="e.g. Weekly resupply..."
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                          />
                      </div>
                  </div>

                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-3">
                      <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                      <p className="text-[10px] font-bold text-amber-800 leading-tight">
                          Ensure destination store has matching products (Same Barcode/SKU). Products missing in destination will cause the transfer to fail.
                      </p>
                  </div>

                  <button 
                      onClick={handleSubmit}
                      disabled={isSubmitting || transferItems.length === 0 || !destStoreId}
                      className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-black shadow-xl shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 transition-all disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none flex items-center justify-center gap-2"
                  >
                      {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRightLeft className="h-5 w-5" />}
                      {isSubmitting ? "TRANSFERRING..." : "CONFIRM TRANSFER"}
                  </button>
              </div>
          </div>
      </div>
    </div>
  );
}