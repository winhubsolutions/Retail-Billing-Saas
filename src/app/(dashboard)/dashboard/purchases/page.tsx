
"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  ShoppingBag, 
  Plus, 
  Search, 
  Loader2, 
  User, 
  Package, 
  Calendar, 
  Trash2,
  FileText,
  Wallet 
} from "lucide-react";
import axios from "axios";
import Link from "next/link";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";
import { format } from "date-fns";
import { formatCurrency, cn } from "@/lib/utils";

interface Purchase {
  id: string;
  invoiceNumber: string | null;
  supplier: { name: string } | null;
  totalAmount: number;
  balanceDue: number;
  status: string;
  createdAt: string;
  items: any[];
}

interface Product {
    id: string;
    name: string;
    sku: string | null;
    stock: number;
    costPrice: number;
}

interface PurchaseItem {
    productId: string;
    name: string;
    quantity: number;
    costPrice: number;
    gstRate: number;
}

export default function PurchasesPage() {
  const { activeStore } = useStore();
  
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<any>(null);
  const [supplierSearch, setSupplierSearch] = useState("");
  
  const [prodSearch, setProdSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (activeStore) fetchPurchases();
  }, [activeStore]);

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/purchases?storeId=${activeStore?.id}`);
      setPurchases(res.data);
    } catch {
      toast.error("Failed to load purchase history");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSupplier = async (q: string) => {
      setSupplierSearch(q);
      if(q.length > 1) {
          const res = await axios.get(`/api/purchases/suppliers?search=${q}`);
          setSuppliers(res.data);
      }
  };

  const handleSearchProduct = async (q: string) => {
      setProdSearch(q);
      if(q.length > 1) {
           const res = await axios.get(`/api/catalog/products?storeId=${activeStore?.id}&search=${q}`);
           setProducts(res.data);
      }
  };

  const addItem = (p: Product) => {
      if(items.find(i => i.productId === p.id)) return;
      setItems([...items, {
          productId: p.id,
          name: p.name,
          quantity: 1,
          costPrice: p.costPrice || 0,
          gstRate: 0 // Fetch from product if available or let user edit? Product schema has gstRate.
          // For now default 0 or we can fetch full details.
          // Let's assume we can default to 0 and user updates if needed or we use product's default if we fetched it.
          // We can attach gstRate to Product interface if API returns it. API returns product object.
      }]);
      setProdSearch("");
      setProducts([]);
  };

  const removeItem = (id: string) => setItems(items.filter(i => i.productId !== id));

  const updateItem = (id: string, field: keyof PurchaseItem, val: number) => {
      setItems(items.map(i => i.productId === id ? { ...i, [field]: val } : i));
  };

  const handleSubmit = async () => {
      if(!selectedSupplier) {
          toast.error("Select a supplier");
          return;
      }
      if(items.length === 0) {
          toast.error("Add items to purchase");
          return;
      }
      if(!invoiceNumber) {
          toast.error("Enter vendor invoice number");
          return;
      }

      setIsSubmitting(true);
      try {
          await axios.post("/api/purchases", {
              storeId: activeStore?.id,
              supplierId: selectedSupplier.id,
              invoiceNumber,
              items
          });
          toast.success("Purchase recorded & stock updated");
          setShowModal(false);
          // Reset
          setItems([]);
          setSelectedSupplier(null);
          setInvoiceNumber("");
          fetchPurchases();
      } catch (e: any) {
          toast.error(e.response?.data?.error || "Failed to create purchase");
      } finally {
          setIsSubmitting(false);
      }
  };

  const totalAmount = items.reduce((acc, item) => {
      const base = item.quantity * item.costPrice;
      const tax = (base * item.gstRate) / 100;
      return acc + base + tax;
  }, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <PageHeader 
        title="Purchase Invoices" 
        description="Record inventory purchases (GRN) and manage procurement."
        action={
          <div className="flex items-center gap-3">
            <button 
                onClick={() => setShowModal(true)}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:-translate-y-0.5 transition-all"
            >
                <Plus className="h-4 w-4" /> New Purchase
            </button>
            <Link 
                href="/dashboard/purchases/payments"
                className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-200 transition-all border"
            >
                <Wallet className="h-4 w-4" /> Supplier Payments
            </Link>
          </div>
        }
      />

      {/* List */}
      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
         <div className="p-6 border-b">
             <div className="flex items-center gap-2">
                 <ShoppingBag className="h-5 w-5 text-primary" />
                 <h3 className="font-black text-lg">Purchase History</h3>
             </div>
         </div>
         
         {loading ? (
             <div className="p-20 flex flex-col items-center justify-center space-y-4">
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
                <p className="text-muted-foreground font-medium animate-pulse">Loading purchases...</p>
             </div>
         ) : purchases.length === 0 ? (
             <div className="p-20 text-center space-y-4">
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto opacity-50">
                   <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-sm font-bold text-muted-foreground">No purchases recorded yet</p>
             </div>
         ) : (
             <div className="overflow-x-auto">
                 <table className="w-full text-left">
                     <thead>
                         <tr className="bg-muted/30 border-b">
                             <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Date</th>
                             <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Invoice #</th>
                             <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Supplier</th>
                             <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Items</th>
                             <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Status</th>
                             <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground text-right">Balance</th>
                             <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground text-right">Total Cost</th>
                         </tr>
                     </thead>
                     <tbody className="divide-y">
                         {purchases.map(p => (
                             <tr key={p.id} className="hover:bg-muted/20">
                                 <td className="px-6 py-4 text-xs font-bold text-muted-foreground">
                                     {format(new Date(p.createdAt), "MMM dd, yyyy")}
                                 </td>
                                 <td className="px-6 py-4 font-black text-sm">{p.invoiceNumber || '-'}</td>
                                 <td className="px-6 py-4 text-sm font-bold">{p.supplier?.name || 'Unknown'}</td>
                                 <td className="px-6 py-4 text-xs font-bold text-muted-foreground">
                                     {p.items?.length || 0} Products
                                 </td>
                                 <td className="px-6 py-4">
                                     <span className={cn(
                                         "px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                         p.status === 'PAID' ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"
                                     )}>
                                         {p.status || 'UNPAID'}
                                     </span>
                                 </td>
                                 <td className="px-6 py-4 text-right font-bold text-red-500 text-sm">
                                     {formatCurrency(p.balanceDue || 0)}
                                 </td>
                                 <td className="px-6 py-4 text-right font-black">
                                     {formatCurrency(p.totalAmount)}
                                 </td>
                             </tr>
                         ))}
                     </tbody>
                 </table>
             </div>
         )}
      </div>

      {/* New Purchase Modal */}
      {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
              <div className="bg-card w-full max-w-4xl border rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                  <div className="p-6 border-b bg-muted/20">
                      <h3 className="text-xl font-black">New Purchase Entry</h3>
                      <p className="text-sm text-muted-foreground">Enter details from vendor invoice (GRN).</p>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Supplier Select */}
                          <div className="space-y-2">
                              <label className="text-xs font-black uppercase text-muted-foreground">Supplier</label>
                              {!selectedSupplier ? (
                                  <div className="relative">
                                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                      <input 
                                          className="w-full pl-9 pr-4 py-3 bg-muted/50 border-none rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary"
                                          placeholder="Search supplier..."
                                          value={supplierSearch}
                                          onChange={(e) => handleSearchSupplier(e.target.value)}
                                      />
                                      {suppliers.length > 0 && (
                                          <div className="absolute top-full w-full bg-card border shadow-xl rounded-xl mt-2 p-2 z-10">
                                              {suppliers.map(s => (
                                                  <button key={s.id} onClick={() => { setSelectedSupplier(s); setSuppliers([]); }} className="w-full text-left p-2 hover:bg-muted rounded-lg font-bold text-sm">
                                                      {s.name}
                                                  </button>
                                              ))}
                                          </div>
                                      )}
                                  </div>
                              ) : (
                                  <div className="flex items-center justify-between p-3 bg-primary/10 rounded-xl border border-primary/20">
                                      <span className="font-black text-primary">{selectedSupplier.name}</span>
                                      <button onClick={() => setSelectedSupplier(null)} className="text-xs text-primary underline">Change</button>
                                  </div>
                              )}
                          </div>

                          {/* Invoice Number */}
                          <div className="space-y-2">
                              <label className="text-xs font-black uppercase text-muted-foreground">Vendor Invoice #</label>
                              <input 
                                  className="w-full px-4 py-3 bg-muted/50 border-none rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary"
                                  placeholder="e.g. INV-2024-001"
                                  value={invoiceNumber}
                                  onChange={(e) => setInvoiceNumber(e.target.value)}
                              />
                          </div>
                      </div>

                      <div className="space-y-4">
                          <label className="text-xs font-black uppercase text-muted-foreground">Purchase Items</label>
                          <div className="relative">
                               <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                               <input 
                                  className="w-full pl-9 pr-4 py-3 bg-muted/50 border-none rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary"
                                  placeholder="Scan barcode or type to add product..."
                                  value={prodSearch}
                                  onChange={(e) => handleSearchProduct(e.target.value)}
                               />
                               {products.length > 0 && (
                                  <div className="absolute top-full w-full bg-card border shadow-xl rounded-xl mt-2 p-2 z-10 max-h-40 overflow-y-auto">
                                      {products.map(p => (
                                          <button key={p.id} onClick={() => addItem(p)} className="w-full text-left p-2 hover:bg-muted rounded-lg font-bold text-sm flex justify-between">
                                              <span>{p.name}</span>
                                              <span className="text-muted-foreground text-xs">Cur Stock: {p.stock}</span>
                                          </button>
                                      ))}
                                  </div>
                               )}
                          </div>

                          <div className="border rounded-2xl overflow-hidden">
                              <table className="w-full text-left">
                                  <thead className="bg-muted/50">
                                      <tr>
                                          <th className="px-4 py-3 text-xs font-black uppercase">Product</th>
                                          <th className="px-4 py-3 text-xs font-black uppercase w-24">Qty</th>
                                          <th className="px-4 py-3 text-xs font-black uppercase w-32">Cost</th>
                                          <th className="px-4 py-3 text-xs font-black uppercase w-24">Tax %</th>
                                          <th className="px-4 py-3 text-xs font-black uppercase text-right">Total</th>
                                          <th className="w-10"></th>
                                      </tr>
                                  </thead>
                                  <tbody className="divide-y">
                                      {items.map(item => {
                                          const lineBase = item.quantity * item.costPrice;
                                          const tax = (lineBase * item.gstRate) / 100;
                                          return (
                                              <tr key={item.productId}>
                                                  <td className="px-4 py-2 font-bold text-sm">{item.name}</td>
                                                  <td className="px-4 py-2">
                                                      <input 
                                                          type="number" 
                                                          className="w-full p-1 bg-muted border rounded text-center font-bold text-sm"
                                                          value={item.quantity}
                                                          onChange={(e) => updateItem(item.productId, 'quantity', parseFloat(e.target.value) || 0)}
                                                      />
                                                  </td>
                                                  <td className="px-4 py-2">
                                                      <input 
                                                          type="number" 
                                                          className="w-full p-1 bg-muted border rounded text-center font-bold text-sm"
                                                          value={item.costPrice}
                                                          onChange={(e) => updateItem(item.productId, 'costPrice', parseFloat(e.target.value) || 0)}
                                                      />
                                                  </td>
                                                  <td className="px-4 py-2">
                                                      <input 
                                                          type="number" 
                                                          className="w-full p-1 bg-muted border rounded text-center font-bold text-sm"
                                                          value={item.gstRate}
                                                          onChange={(e) => updateItem(item.productId, 'gstRate', parseFloat(e.target.value) || 0)}
                                                      />
                                                  </td>
                                                  <td className="px-4 py-2 text-right font-black text-sm">
                                                      {formatCurrency(lineBase + tax)}
                                                  </td>
                                                  <td className="px-2">
                                                      <button onClick={() => removeItem(item.productId)} className="text-red-500 p-1 hover:bg-red-50 rounded">
                                                          <Trash2 className="h-4 w-4" />
                                                      </button>
                                                  </td>
                                              </tr>
                                          );
                                      })}
                                  </tbody>
                              </table>
                              {items.length === 0 && (
                                  <div className="p-8 text-center text-muted-foreground text-sm">No items added. Search above.</div>
                              )}
                          </div>

                          <div className="flex justify-end p-4 bg-muted/20 rounded-xl">
                              <div className="text-right">
                                  <p className="text-xs font-black uppercase text-muted-foreground">Grand Total</p>
                                  <p className="text-2xl font-black text-primary">{formatCurrency(totalAmount)}</p>
                              </div>
                          </div>
                      </div>
                  </div>

                  <div className="p-6 pt-2 bg-card border-t flex gap-3">
                      <button 
                          onClick={() => setShowModal(false)}
                          className="flex-1 py-4 bg-muted hover:bg-muted/80 rounded-xl font-bold transition-all"
                      >
                          Cancel
                      </button>
                      <button 
                          onClick={handleSubmit}
                          disabled={isSubmitting || items.length === 0}
                          className="flex-[2] py-4 bg-primary text-primary-foreground rounded-xl font-black shadow-lg hover:shadow-primary/20 transition-all flex items-center justify-center gap-2"
                      >
                          {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Package className="h-5 w-5" />}
                          SAVE PURCHASE
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}