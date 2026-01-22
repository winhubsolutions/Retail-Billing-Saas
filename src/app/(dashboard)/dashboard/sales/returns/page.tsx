
"use client";

import { useState, useEffect, useMemo } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import {
  RotateCcw,
  Search,
  Plus,
  Loader2,
  FileText,
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { useStore } from "@/context/StoreContext";

interface ReturnRecord {
  id: string;
  invoice: {
    invoiceNumber: string;
    customer?: { name: string } | null;
  };
  reason: string | null;
  totalRefund: number;
  createdAt: string;
}

interface InvoiceItem {
  id: string; // InvoiceItem ID
  productId: string;
  product: { name: string };
  quantity: number;
  price: number;
  total: number;
}

interface Invoice {
  id: string;
  invoiceNumber: string; // Ensure this matches your API response
  totalAmount: number;
  items: InvoiceItem[];
  customer?: { name: string };
  createdAt: string;
}

// Helper to manage return quantities
interface ReturnItemState {
  productId: string;
  maxQty: number;
  returnQty: number;
  price: number;
  name: string;
}

export default function ReturnsPage() {
  const { activeStore } = useStore();

  const [returns, setReturns] = useState<ReturnRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [invoiceSearch, setInvoiceSearch] = useState("");
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [searchingInvoices, setSearchingInvoices] = useState(false);

  // Return Form State
  const [returnItems, setReturnItems] = useState<ReturnItemState[]>([]);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (activeStore) fetchReturns();
  }, [activeStore]);

  const fetchReturns = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/sales/returns?storeId=${activeStore?.id}`);
      setReturns(res.data);
    } catch (error) {
      toast.error("Failed to fetch returns history");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchInvoices = async (query: string) => {
    setInvoiceSearch(query);
    if (query.length < 2) {
      setInvoices([]);
      return;
    }

    try {
      setSearchingInvoices(true);
      const res = await axios.get(`/api/sales/invoices?search=${query}&storeId=${activeStore?.id}`);
      setInvoices(res.data);
    } catch (error) {
      console.error("Failed to search invoices");
    } finally {
      setSearchingInvoices(false);
    }
  };

  const handleSelectInvoice = async (invoice: Invoice) => {
    // We need to fetch full invoice details including items if not present
    // Assuming the list API might not return items, let's fetch specific invoice
    try {
      const res = await axios.get(`/api/sales/invoices/${invoice.id}`);
      const fullInvoice: Invoice = res.data;
      
      setSelectedInvoice(fullInvoice);
      setReturnItems(
        fullInvoice.items.map((item) => ({
          productId: item.productId,
          maxQty: item.quantity,
          returnQty: 0,
          price: item.price,
          name: item.product.name
        }))
      );
    } catch (error) {
      toast.error("Failed to load invoice details");
    }
  };

  const totalRefundAmount = useMemo(() => {
    return returnItems.reduce((acc, item) => acc + (item.returnQty * item.price), 0);
  }, [returnItems]);

  const handleSubmitReturn = async () => {
    if (!selectedInvoice) return;
    
    const itemsToReturn = returnItems.filter(i => i.returnQty > 0);
    if (itemsToReturn.length === 0) {
      toast.error("Please select at least one item to return");
      return;
    }

    if (!reason) {
        toast.error("Please enter a reason for return");
        return;
    }

    setIsSubmitting(true);
    try {
      await axios.post("/api/sales/returns", {
        invoiceId: selectedInvoice.id,
        items: itemsToReturn.map(i => ({
          productId: i.productId,
          quantity: i.returnQty,
          price: i.price
        })),
        totalRefund: totalRefundAmount,
        reason,
        storeId: activeStore?.id
      });
      
      toast.success("Return processed successfully");
      setShowModal(false);
      
      // Reset
      setSelectedInvoice(null);
      setInvoiceSearch("");
      setReturnItems([]);
      setReason("");
      
      fetchReturns();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to process return");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredReturns = returns.filter(r => 
    r.invoice.invoiceNumber.toLowerCase().includes(search.toLowerCase()) || 
    r.invoice.customer?.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader 
        title="Sales Returns" 
        description="Manage customer returns, refunds, and restocks."
        action={
          <button 
            onClick={() => setShowModal(true)}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-xl font-black flex items-center gap-2 shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all"
          >
            <Plus className="h-4 w-4" /> New Return
          </button>
        }
      />

       {/* List Returns */}
      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-6 border-b flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
             <input 
               placeholder="Search return #{ID} or customer..."
               className="w-full pl-9 pr-4 py-2 bg-muted/50 border-none rounded-xl text-sm font-bold focus:ring-1 focus:ring-primary outline-none"
               value={search}
               onChange={(e) => setSearch(e.target.value)}
             />
          </div>
        </div>

        {loading ? (
             <div className="p-20 flex flex-col items-center justify-center space-y-4">
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
                <p className="text-muted-foreground font-medium animate-pulse">Loading returns...</p>
             </div>
        ) : filteredReturns.length === 0 ? (
             <div className="p-20 text-center space-y-4">
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto opacity-50">
                   <RotateCcw className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-sm font-bold text-muted-foreground">No returns found</p>
             </div>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-muted/30 border-b">
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Invoice #</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Customer</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Reason</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Date</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground text-right">Refund Amount</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {filteredReturns.map((ret) => (
                            <tr key={ret.id} className="hover:bg-muted/20">
                                <td className="px-6 py-4 font-black text-sm">{ret.invoice.invoiceNumber}</td>
                                <td className="px-6 py-4 text-sm font-bold text-muted-foreground">{ret.invoice.customer?.name || "Walk-in"}</td>
                                <td className="px-6 py-4 text-sm text-muted-foreground max-w-xs truncate">{ret.reason || "-"}</td>
                                <td className="px-6 py-4 text-xs font-bold text-muted-foreground">
                                    {format(new Date(ret.createdAt), "MMM dd, yyyy")}
                                </td>
                                <td className="px-6 py-4 text-right font-black text-red-500">
                                    -{formatCurrency(ret.totalRefund)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </div>

      {/* New Return Modal */}
      {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="bg-card w-full max-w-3xl border rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                  <div className="p-6 border-b flex items-center justify-between bg-muted/20">
                      <div>
                        <h3 className="text-xl font-black">Create Sales Return</h3>
                        <p className="text-sm text-muted-foreground">Process refund and restore inventory.</p>
                      </div>
                      <button onClick={() => setShowModal(false)} className="p-2 hover:bg-muted rounded-full">
                         <span className="sr-only">Close</span>
                         <ArrowRight className="h-5 w-5 rotate-180" />
                      </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-6">
                      {!selectedInvoice ? (
                          <div className="space-y-4">
                              <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Find Invoice</label>
                              <div className="relative">
                                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                  <input 
                                     autoFocus
                                     placeholder="Search by invoice number or customer name..."
                                     className="w-full pl-12 pr-4 py-4 bg-muted/50 border-none rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary"
                                     value={invoiceSearch}
                                     onChange={(e) => handleSearchInvoices(e.target.value)}
                                  />
                              </div>

                              <div className="space-y-2 mt-4">
                                  {searchingInvoices && (
                                     <div className="text-center py-4 text-muted-foreground text-sm flex items-center justify-center gap-2">
                                        <Loader2 className="h-4 w-4 animate-spin" /> Searching...
                                     </div>
                                  )}
                                  
                                  {invoices.map(inv => (
                                      <button 
                                        key={inv.id}
                                        onClick={() => handleSelectInvoice(inv)}
                                        className="w-full flex items-center justify-between p-4 rounded-xl border hover:border-primary hover:bg-primary/5 transition-all group text-left"
                                      >
                                          <div>
                                              <p className="font-black text-sm group-hover:text-primary transition-colors">{inv.invoiceNumber}</p>
                                              <p className="text-xs text-muted-foreground font-bold">{inv.customer?.name || "Walk-in"} • {format(new Date(inv.createdAt), "MMM dd, yyyy")}</p>
                                          </div>
                                          <div className="text-right">
                                              <p className="font-black">{formatCurrency(inv.totalAmount)}</p>
                                              <ArrowRight className="h-4 w-4 ml-auto text-muted-foreground group-hover:text-primary opacity-0 group-hover:opacity-100 transition-all" />
                                          </div>
                                      </button>
                                  ))}

                                  {invoiceSearch.length >= 2 && invoices.length === 0 && !searchingInvoices && (
                                      <p className="text-center py-4 text-muted-foreground text-sm font-bold">No invoices found.</p>
                                  )}
                              </div>
                          </div>
                      ) : (
                          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                             <div className="flex items-center justify-between bg-muted/30 p-4 rounded-xl border border-dashed">
                                 <div>
                                     <p className="text-xs font-black uppercase text-muted-foreground">Selected Invoice</p>
                                     <p className="text-lg font-black">{selectedInvoice.invoiceNumber}</p>
                                 </div>
                                 <button 
                                     onClick={() => setSelectedInvoice(null)}
                                     className="text-xs font-bold text-primary hover:underline"
                                 >
                                     Change Invoice
                                 </button>
                             </div>

                             <div className="space-y-3">
                                 <h4 className="font-black text-sm">Select Items to Return</h4>
                                 <div className="border rounded-2xl overflow-hidden">
                                     <table className="w-full text-left">
                                         <thead className="bg-muted/50">
                                             <tr>
                                                 <th className="px-4 py-3 text-xs font-black uppercase">Product</th>
                                                 <th className="px-4 py-3 text-xs font-black uppercase text-right">Price</th>
                                                 <th className="px-4 py-3 text-xs font-black uppercase text-right">Sold Qty</th>
                                                 <th className="px-4 py-3 text-xs font-black uppercase text-center w-32">Return Qty</th>
                                             </tr>
                                         </thead>
                                         <tbody className="divide-y">
                                             {returnItems.map((item) => (
                                                 <tr key={item.productId} className={item.returnQty > 0 ? "bg-red-50/50" : ""}>
                                                     <td className="px-4 py-3">
                                                         <p className="text-sm font-bold">{item.name}</p>
                                                     </td>
                                                     <td className="px-4 py-3 text-right text-xs font-bold text-muted-foreground">
                                                         {formatCurrency(item.price)}
                                                     </td>
                                                     <td className="px-4 py-3 text-right text-xs font-bold text-muted-foreground">
                                                         {item.maxQty}
                                                     </td>
                                                     <td className="px-4 py-3 text-center">
                                                         <input 
                                                            type="number"
                                                            min="0"
                                                            max={item.maxQty}
                                                            className="w-full text-center bg-card border rounded-lg py-1.5 text-sm font-black focus:ring-2 focus:ring-red-500/20 outline-none"
                                                            value={item.returnQty}
                                                            onChange={(e) => {
                                                                const val = Math.min(Math.max(0, parseInt(e.target.value) || 0), item.maxQty);
                                                                setReturnItems(prev => prev.map(p => p.productId === item.productId ? { ...p, returnQty: val } : p));
                                                            }}
                                                         />
                                                     </td>
                                                 </tr>
                                             ))}
                                         </tbody>
                                     </table>
                                 </div>
                             </div>

                             <div className="space-y-2">
                                 <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Reason for Return</label>
                                 <textarea 
                                    className="w-full p-4 bg-muted/50 border-none rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary h-24 resize-none"
                                    placeholder="e.g. Defective product, Wrong size..."
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                 />
                             </div>

                             <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl border border-red-100">
                                 <div className="flex items-center gap-3">
                                     <AlertCircle className="h-5 w-5 text-red-600" />
                                     <div>
                                         <p className="text-sm font-black text-red-900">Total Refund</p>
                                         <p className="text-xs font-bold text-red-700">Calculated from selected items</p>
                                     </div>
                                 </div>
                                 <p className="text-2xl font-black text-red-600">{formatCurrency(totalRefundAmount)}</p>
                             </div>

                             <div className="pt-2">
                                 <button 
                                     onClick={handleSubmitReturn}
                                     disabled={isSubmitting || totalRefundAmount <= 0}
                                     className="w-full py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-black shadow-lg shadow-red-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:shadow-none"
                                 >
                                     {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <RotateCcw className="h-5 w-5" />}
                                     {isSubmitting ? "PROCESSING..." : "CONFIRM RETURN & RESTOCK"}
                                 </button>
                             </div>
                          </div>
                      )}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}