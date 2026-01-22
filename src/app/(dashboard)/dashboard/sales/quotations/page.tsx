"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  FileText, 
  Search, 
  Plus, 
  Loader2, 
  User,
  Package,
  Printer,
  Trash2,
  Calendar,
  Eye,
  ArrowUpRight
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";
import { format } from "date-fns";
import { formatCurrency, cn } from "@/lib/utils";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function QuotationsPage() {
  const { activeStore } = useStore();
  
  const [quotations, setQuotations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Create Modal
  const [showModal, setShowModal] = useState(false);
  const [custSearch, setCustSearch] = useState("");
  const [prodSearch, setProdSearch] = useState("");
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validUntil, setValidUntil] = useState("");

  useEffect(() => {
    if (activeStore) fetchQuotations();
  }, [activeStore]);

  const fetchQuotations = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/sales/quotations?storeId=${activeStore?.id}`);
      setQuotations(res.data);
    } catch {
      toast.error("Failed to load quotations");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchCustomer = async (q: string) => {
      setCustSearch(q);
      if(q.length > 1) {
          const res = await axios.get(`/api/customers?search=${q}`);
          setCustomers(res.data);
      }
  };

  const handleSearchProduct = async (q: string) => {
      setProdSearch(q);
      if(q.length > 1) {
          const res = await axios.get(`/api/catalog/products?storeId=${activeStore?.id}&search=${q}`);
          setProducts(res.data);
      }
  };

  const addItem = (p: any) => {
      if(items.find(i => i.id === p.id)) return;
      setItems([...items, { ...p, quantity: 1 }]);
      setProdSearch("");
      setProducts([]);
  };

  const removeItem = (id: string) => setItems(items.filter(i => i.id !== id));
  
  const updateQty = (id: string, q: number) => {
      setItems(items.map(i => i.id === id ? { ...i, quantity: q } : i));
  };
  
  const handleSubmit = async () => {
      if(!selectedCustomer || items.length === 0) {
          toast.error("Please select customer and items");
          return;
      }

      setIsSubmitting(true);
      try {
          const payload = {
              storeId: activeStore?.id,
              customerId: selectedCustomer.id,
              items: items.map(i => ({
                  id: i.id,
                  quantity: i.quantity,
                  price: i.price,
                  gstRate: i.gstRate || 0,
                  inclusiveTax: i.inclusiveTax
              })),
              validUntil: validUntil || null,
              status: 'SENT'
          };
          
          await axios.post("/api/sales/quotations", payload);
          toast.success("Quotation Created");
          setShowModal(false);
          setItems([]);
          setSelectedCustomer(null);
          setValidUntil("");
          fetchQuotations();
      } catch (e) {
          toast.error("Failed to create quotation");
      } finally {
          setIsSubmitting(false);
      }
  };

  const generatePDF = (qtn: any) => {
      const doc = new jsPDF();
      
      doc.setFontSize(22);
      doc.setTextColor(33, 150, 243); // Blue theme for quotations
      doc.text("QUOTATION", 105, 20, { align: 'center' });
      
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Quotation #: ${qtn.quotationNumber}`, 15, 40);
      doc.text(`Date: ${format(new Date(qtn.createdAt), "dd MMM yyyy")}`, 15, 46);
      if(qtn.validUntil) {
          doc.text(`Valid Until: ${format(new Date(qtn.validUntil), "dd MMM yyyy")}`, 15, 52);
      }
      
      doc.setTextColor(0);
      doc.text("CLIENT DETAILS:", 15, 65);
      doc.text(`${qtn.customer?.name || 'Walk-in'}`, 15, 71);
      if(qtn.customer?.phone) doc.text(`Phone: ${qtn.customer.phone}`, 15, 77);
      
      const tableData = qtn.items.map((i: any) => [
          i.product?.name || "Item",
          i.quantity,
          formatCurrency(i.price),
          formatCurrency(i.total)
      ]);
      
      autoTable(doc, {
          startY: 85,
          head: [['Description', 'Qty', 'Unit Price', 'Total']],
          body: tableData,
          foot: [['', '', 'Grand Total', formatCurrency(qtn.totalAmount)]],
          theme: 'grid',
          headStyles: { fillColor: [33, 150, 243] }
      });
      
      doc.save(`Quotation_${qtn.quotationNumber}.pdf`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader 
        title="Sales Quotations" 
        description="Generate and manage professional pro-forma invoices for clients."
        action={
            <button 
                onClick={() => setShowModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:bg-blue-700 transition-all"
            >
                <Plus className="h-4 w-4" /> New Quotation
            </button>
        }
      />

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-6 border-b flex items-center justify-between">
            <div className="flex items-center gap-2 text-muted-foreground font-black text-sm uppercase tracking-widest">
                <FileText className="h-5 w-5" /> Recent Quotations
            </div>
            <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input 
                    className="w-full pl-9 pr-4 py-2 bg-muted/50 border-none rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500/20"
                    placeholder="Search quotations..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>
        </div>
          
        {loading ? (
             <div className="p-20 flex flex-col items-center justify-center space-y-4">
                <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
                <p className="text-muted-foreground font-medium animate-pulse">Loading quotations...</p>
             </div>
        ) : quotations.length === 0 ? (
             <div className="p-20 text-center space-y-4">
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto opacity-50">
                   <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-sm font-bold text-muted-foreground">No quotations found</p>
                <button onClick={() => setShowModal(true)} className="text-blue-600 font-bold text-xs hover:underline uppercase tracking-widest">Create Your First Quote</button>
             </div>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-muted/30 border-b">
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Quote #</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Client</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Date</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Status</th>
                            <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground text-right">Amount</th>
                            <th className="px-6 py-4"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y text-sm">
                        {quotations.filter(q => q.quotationNumber?.includes(search) || q.customer?.name?.toLowerCase().includes(search.toLowerCase())).map((q) => (
                            <tr key={q.id} className="hover:bg-muted/20">
                                <td className="px-6 py-4 font-black">{q.quotationNumber}</td>
                                <td className="px-6 py-4 font-bold">{q.customer?.name || "Walk-in"}</td>
                                <td className="px-6 py-4 text-muted-foreground">
                                    {format(new Date(q.createdAt), "MMM dd, yyyy")}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={cn(
                                        "px-2 py-1 rounded-full text-[10px] font-black uppercase",
                                        q.status === 'SENT' ? "bg-blue-100 text-blue-600" :
                                        q.status === 'ACCEPTED' ? "bg-green-100 text-green-600" :
                                        "bg-gray-100 text-gray-600"
                                    )}>
                                        {q.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right font-black">
                                    {formatCurrency(q.totalAmount)}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <button 
                                            onClick={() => generatePDF(q)}
                                            className="p-2 hover:bg-muted rounded-lg text-blue-600 transition-all"
                                            title="Print/Download"
                                        >
                                            <Printer className="h-4 w-4" />
                                        </button>
                                        <button className="p-2 hover:bg-muted rounded-lg text-muted-foreground transition-all">
                                            <Eye className="h-4 w-4" />
                                        </button>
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
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-card w-full max-w-2xl border rounded-3xl shadow-2xl flex flex-col max-h-[90vh]">
                  <div className="p-6 border-b flex justify-between items-center">
                      <h3 className="text-xl font-black">Create Sales Quotation</h3>
                      <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground">✕</button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-6 space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                           {/* Customer Select */}
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase text-muted-foreground">Customer</label>
                                {!selectedCustomer ? (
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <input 
                                            className="w-full pl-9 pr-4 py-2 bg-muted/50 border-none rounded-xl font-bold outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="Search customer..."
                                            value={custSearch}
                                            onChange={(e) => handleSearchCustomer(e.target.value)}
                                        />
                                        {customers.length > 0 && (
                                            <div className="absolute top-full w-full bg-card border shadow-xl rounded-xl mt-2 p-2 z-10">
                                                {customers.map(c => (
                                                    <button key={c.id} onClick={() => { setSelectedCustomer(c); setCustomers([]); }} className="w-full text-left p-2 hover:bg-muted rounded-lg font-bold text-sm">
                                                        {c.name}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between p-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
                                        <span className="font-black text-blue-600 text-sm">{selectedCustomer.name}</span>
                                        <button onClick={() => setSelectedCustomer(null)} className="text-[10px] text-blue-600 underline font-black">CHANGE</button>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase text-muted-foreground">Valid Until</label>
                                <input 
                                    type="date"
                                    className="w-full px-4 py-2 bg-muted/50 border-none rounded-xl font-bold outline-none focus:ring-2 focus:ring-blue-500"
                                    value={validUntil}
                                    onChange={(e) => setValidUntil(e.target.value)}
                                />
                            </div>
                      </div>

                      {/* Items */}
                       <div className="space-y-2">
                          <label className="text-xs font-black uppercase text-muted-foreground">Add Products</label>
                          <div className="relative">
                                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                  <input 
                                      className="w-full pl-9 pr-4 py-2 bg-muted/50 border-none rounded-xl font-bold outline-none focus:ring-2 focus:ring-blue-500"
                                      placeholder="Search by name or barcode..."
                                      value={prodSearch}
                                      onChange={(e) => handleSearchProduct(e.target.value)}
                                  />
                                   {products.length > 0 && (
                                      <div className="absolute top-full w-full bg-card border shadow-xl rounded-xl mt-2 p-2 z-10 max-h-40 overflow-y-auto">
                                          {products.map(p => (
                                              <button key={p.id} onClick={() => addItem(p)} className="w-full text-left p-2 hover:bg-muted rounded-lg font-bold text-xs flex justify-between items-center">
                                                  <div>
                                                      <p className="font-black">{p.name}</p>
                                                      <p className="text-[10px] text-muted-foreground">{formatCurrency(p.price)}</p>
                                                  </div>
                                                  <span className="text-muted-foreground bg-muted px-2 py-0.5 rounded text-[9px] uppercase">Add</span>
                                              </button>
                                          ))}
                                      </div>
                                  )}
                          </div>
                          
                          <div className="space-y-2 mt-4">
                              {items.map(i => (
                                  <div key={i.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-xl border border-transparent hover:border-blue-500/20 transition-all">
                                      <div className="flex items-center gap-3">
                                          <div className="h-8 w-8 bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center font-black text-xs">
                                              {items.indexOf(i) + 1}
                                          </div>
                                          <div>
                                              <p className="font-bold text-sm tracking-tight">{i.name}</p>
                                              <p className="text-[10px] text-muted-foreground font-black uppercase">{formatCurrency(i.price)}</p>
                                          </div>
                                      </div>
                                      <div className="flex items-center gap-4">
                                          <div className="flex items-center bg-white dark:bg-slate-800 rounded-lg border overflow-hidden">
                                              <button onClick={() => updateQty(i.id, Math.max(1, i.quantity - 1))} className="px-2 py-1 hover:bg-muted border-r">-</button>
                                              <input 
                                                    type="number" 
                                                    className="w-10 text-center font-black text-xs outline-none bg-transparent"
                                                    value={i.quantity}
                                                    onChange={(e) => updateQty(i.id, parseInt(e.target.value) || 1)}
                                                />
                                              <button onClick={() => updateQty(i.id, i.quantity + 1)} className="px-2 py-1 hover:bg-muted border-l">+</button>
                                          </div>
                                          <button onClick={() => removeItem(i.id)} className="text-red-400 hover:text-red-600 transition-all">
                                              <Trash2 className="h-4 w-4" />
                                          </button>
                                      </div>
                                  </div>
                              ))}
                          </div>
                       </div>
                  </div>

                  {items.length > 0 && (
                      <div className="p-6 bg-muted/10 border-t">
                          <div className="flex justify-between items-center mb-4">
                              <span className="text-xs font-black uppercase text-muted-foreground">Estimated Total</span>
                              <span className="text-xl font-black text-blue-600">
                                  {formatCurrency(items.reduce((acc, i) => acc + (i.price * i.quantity), 0))}
                              </span>
                          </div>
                           <button 
                                onClick={handleSubmit}
                                disabled={isSubmitting || !selectedCustomer || items.length === 0}
                                className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
                            >
                                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpRight className="h-4 w-4" />}
                                Finalize & Generate Quote
                            </button>
                      </div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
}
