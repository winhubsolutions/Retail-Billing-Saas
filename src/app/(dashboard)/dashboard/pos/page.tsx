"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  QrCode,
  ShoppingBag,
  CheckCircle,
  Loader2,
  User,
  Printer,
  MessageSquare,
  Warehouse,
  ArrowUpRight,
  Sparkles,
  Gift
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import axios from "axios";
import { cn, formatCurrency } from "@/lib/utils";
import { MockPaymentModal } from "@/components/pos/MockPaymentModal";
import { UPIPaymentModal } from "@/components/payment/UPIPaymentModal";
import { toast } from "sonner";
import { generateWhatsAppLink, formatInvoiceMessage } from "@/lib/whatsapp";
import { useStore } from "@/context/StoreContext";
import { generateInvoicePDF } from "@/lib/pdf-generator";
import { useBarcodeScanner } from "@/hooks/use-barcode-scanner";

/** -----------------------------
 * ✅ Types
 * ------------------------------*/
interface POSProduct {
  id: string;
  name: string;
  price: number;
  category?: string | null;
  hsnCode?: string | null;
  gstRate?: number | null;
  inclusiveTax?: boolean | null;
  stock: number;
}

interface POSCustomer {
  id: string;
  name: string;
  phone?: string | null;
  gstin?: string | null;
  loyaltyPts?: number;
}

interface CartItem extends POSProduct {
  quantity: number;
}

type OrderType = "dine-in" | "takeaway";
type PaymentMethod = "cash" | "card" | "upi";

interface LastOrderDetails {
  id: string;
  invoiceNumber: string;
  totalAmount: number;
  customerId?: string | null;
}

interface GatewayConfig {
  upiId?: string | null;
  upiEnabled: boolean;
  razorpayEnabled: boolean;
  stripeEnabled: boolean;
}

interface InvoiceItemPayload {
  id: string;
  quantity: number;
  price: number;
  gstRate: number;
  hsnCode?: string | null;
  inclusiveTax?: boolean | null;
}

interface InvoicePayload {
  items: InvoiceItemPayload[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  orderType: string;
  customerId: string | null;
  storeId: string;
  offlineId?: number;
  redeemPoints?: number;
}

export default function PosPage() {
  const { activeStore } = useStore();

  const [products, setProducts] = useState<POSProduct[]>([]);
  const [customers, setCustomers] = useState<POSCustomer[]>([]);
  const [gatewayConfig, setGatewayConfig] = useState<GatewayConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [orderType, setOrderType] = useState<OrderType>("dine-in");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [lastOrder, setLastOrder] = useState<LastOrderDetails | null>(null);
  const [lastCartSnapshot, setLastCartSnapshot] = useState<CartItem[]>([]);

  // Loyalty
  const [loyaltyConfig, setLoyaltyConfig] = useState<{ rupeePerPoint: number } | null>(null);
  const [redeemPoints, setRedeemPoints] = useState(0);

  // Modals
  const [showCardModal, setShowCardModal] = useState(false);
  const [showUPIModal, setShowUPIModal] = useState(false);

  // Fetch Data
  const fetchData = useCallback(async () => {
    if (!activeStore) return;
    try {
      setLoading(true);
      const [prodRes, custRes, gateRes, loyaltyRes] = await Promise.all([
        axios.get("/api/catalog/products", { params: { storeId: activeStore.id } }),
        axios.get("/api/customers"),
        axios.get("/api/payment-gateway"),
        axios.get("/api/loyalty/config"),
      ]);
      setProducts(prodRes.data);
      setCustomers(custRes.data);
      setGatewayConfig(gateRes.data);
      setLoyaltyConfig(loyaltyRes.data);
    } catch (err: unknown) {
      console.error(err);
      let message = "Failed to load POS data";
      if (axios.isAxiosError(err)) {
        message = err.response?.data?.message || err.response?.data?.error || err.message || message;
      } else if (err instanceof Error) {
        message = err.message;
      }
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [activeStore]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Cart Logic
  const addToCart = (product: POSProduct) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const newQty = Math.max(0, item.quantity + delta);
        return newQty === 0 ? null : { ...item, quantity: newQty };
      }
      return item;
    }).filter(Boolean) as CartItem[]);
  };

  // Calculations
  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0), [cart]);
  
  const totalTax = useMemo(() => {
    return cart.reduce((sum, item) => {
      const rate = item.gstRate || 0;
      const itemTotal = item.price * item.quantity;
      if (item.inclusiveTax) {
        const taxAmount = itemTotal - (itemTotal / (1 + rate / 100));
        return sum + taxAmount;
      } else {
        const taxAmount = itemTotal * (rate / 100);
        return sum + taxAmount;
      }
    }, 0);
  }, [cart]);

  const total = useMemo(() => {
    return cart.reduce((sum, item) => {
      const rate = item.gstRate || 0;
      const itemTotal = item.price * item.quantity;
      if (item.inclusiveTax) {
        return sum + itemTotal;
      } else {
        return sum + (itemTotal * (1 + rate / 100));
      }
    }, 0);
  }, [cart]);

  const loyaltyDiscount = useMemo(() => {
    if (!loyaltyConfig || !redeemPoints) return 0;
    return redeemPoints * loyaltyConfig.rupeePerPoint;
  }, [loyaltyConfig, redeemPoints]);

  const finalTotal = useMemo(() => Math.max(0, total - loyaltyDiscount), [total, loyaltyDiscount]);

  // Checkout
  const performCheckout = useCallback(async () => {
    if (!activeStore) return;
    try {
      setIsSubmitting(true);
      const payload: InvoicePayload = {
        items: cart.map(item => ({
          id: item.id,
          quantity: item.quantity,
          price: item.price,
          gstRate: item.gstRate || 0,
          hsnCode: item.hsnCode,
          inclusiveTax: item.inclusiveTax,
        })),
        subtotal,
        tax: totalTax,
        total: finalTotal, // Use finalTotal here
        paymentMethod: paymentMethod.toUpperCase(),
        orderType,
        customerId: selectedCustomerId || null,
        storeId: activeStore.id,
        redeemPoints: redeemPoints,
      };

      const res = await axios.post("/api/sales/invoices", payload);
      setLastOrder(res.data);
      setLastCartSnapshot([...cart]);
      setCart([]);
      setRedeemPoints(0); // Reset redemption
      setOrderSuccess(true);
      toast.success("Order processed successfully!");
    } catch (err: unknown) {
       let msg = "Checkout failed";
       if (axios.isAxiosError(err)) {
         msg = err.response?.data?.message || err.response?.data?.error || msg;
       }
       toast.error(msg);
    } finally {
      setIsSubmitting(false);
      setShowCardModal(false);
      setShowUPIModal(false);
    }
  }, [activeStore, cart, subtotal, totalTax, finalTotal, paymentMethod, orderType, selectedCustomerId, redeemPoints]);

  const handleCheckout = useCallback(() => {
    if (cart.length === 0) return toast.error("Cart is empty");
    
    if (paymentMethod === "card") setShowCardModal(true);
    else if (paymentMethod === "upi") {
        if (!gatewayConfig?.upiEnabled) {
            toast.error("UPI payments are not configured for this business");
            return;
        }
        setShowUPIModal(true);
    }
    else performCheckout();
  }, [cart.length, paymentMethod, gatewayConfig?.upiEnabled, performCheckout]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F2") { e.preventDefault(); document.getElementById("pos-search")?.focus(); }
      if (e.key === "F8") { e.preventDefault(); handleCheckout(); }
      if (e.key === "Escape") { if (orderSuccess) setOrderSuccess(false); }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleCheckout, orderSuccess]);

  // Barcode Scanner Integration
  useBarcodeScanner({
    onScan: async (barcode) => {
      try {
        const res = await axios.get(`/api/catalog/products/barcode/${barcode}`);
        if (res.data) {
          addToCart(res.data);
          toast.success(`Scanned: ${res.data.name}`);
        }
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          toast.error(`Barcode ${barcode} not found in catalog`);
        } else {
          console.error("Scanning error:", err);
          toast.error("Failed to lookup barcode");
        }
      }
    },
    enabled: !orderSuccess && !showCardModal && !showUPIModal
  });

  const handleWhatsAppShare = () => {
    if (!lastOrder) return;
    const customer = customers.find((c) => c.id === lastOrder.customerId);
    const message = formatInvoiceMessage(customer?.name || "Customer", lastOrder.invoiceNumber, lastOrder.totalAmount, activeStore?.name || "Store");
    window.open(generateWhatsAppLink(customer?.phone || "", message), "_blank");
  };

  const handleDownloadPDF = async () => {
    if (!lastOrder || !activeStore) return;
    try {
      const customer = customers.find((c) => c.id === lastOrder.customerId);
      const pdf = generateInvoicePDF({
        invoiceNumber: lastOrder.invoiceNumber,
        date: new Date().toLocaleDateString(),
        businessName: activeStore.name,
        businessAddress: activeStore.address || "",
        businessGstin: activeStore.gstin || "",
        customerName: customer?.name || "Walk-in",
        customerPhone: customer?.phone || "",
        customerGstin: customer?.gstin || "",
        items: lastCartSnapshot.map((item) => ({
          name: item.name,
          hsnCode: item.hsnCode ?? "",
          quantity: item.quantity,
          price: item.price,
          gstRate: item.gstRate ?? 0,
          taxAmount: item.inclusiveTax ? (item.price * item.quantity) - (item.price * item.quantity / (1 + (item.gstRate ?? 0) / 100)) : (item.price * item.quantity * (item.gstRate ?? 0) / 100),
          total: item.inclusiveTax ? (item.price * item.quantity) : (item.price * item.quantity * (1 + (item.gstRate ?? 0) / 100)),
        })),
        subtotal,
        taxAmount: totalTax,
        cgstAmount: totalTax / 2,
        sgstAmount: totalTax / 2,
        igstAmount: 0,
        totalAmount: lastOrder.totalAmount,
        paymentMethod: (paymentMethod ?? "cash").toUpperCase(),
      });
      pdf.save(`Inv_${lastOrder.invoiceNumber}.pdf`);
      toast.success("PDF Downloaded");
    } catch (err) { console.error(err); toast.error("PDF generation failed"); }
  };

  const filteredProducts = useMemo(() => {
    const q = search.toLowerCase();
    return products.filter(p => p.name.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q));
  }, [products, search]);

  if (!activeStore) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center space-y-4 text-center p-10 bg-slate-50/50 dark:bg-slate-900/50 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-800">
        <div className="h-20 w-20 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4 shadow-sm border border-slate-100 dark:border-slate-700">
          <Warehouse className="h-10 w-10 text-blue-500" />
        </div>
        <h3 className="text-2xl font-black text-slate-900 dark:text-white">Terminal Offline</h3>
        <p className="text-slate-500 text-sm max-w-xs">Please select an active storefront terminal from the overhead switcher to begin billing.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-8 animate-in fade-in duration-1000 pb-20 max-w-[1600px] mx-auto px-4 relative">
      {/* Background Decorative Element */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/5 blur-[120px] rounded-full -mr-80 -mt-80 pointer-events-none" />

      <MockPaymentModal isOpen={showCardModal} onClose={() => setShowCardModal(false)} onSuccess={performCheckout} amount={finalTotal} method="card" />
      {showUPIModal && (
        <UPIPaymentModal
          isOpen={showUPIModal}
          onClose={() => setShowUPIModal(false)}
          vpa={gatewayConfig?.upiId || "merchant@upi"}
          merchantName={activeStore.name}
          amount={finalTotal}
          invoiceId={Date.now().toString().slice(-6)}
          onPaymentSuccess={performCheckout}
        />
      )}

      {/* Success Overlay with Premium Animation */}
      {orderSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-2xl px-4 animate-in fade-in duration-500">
          <div className="bg-white dark:bg-slate-900 p-12 rounded-[3.5rem] shadow-[0_32px_120px_rgba(0,0,0,0.2)] text-center space-y-10 max-w-md w-full border border-slate-100 dark:border-slate-800 relative overflow-hidden animate-in zoom-in-95 duration-300">
             <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[60px] rounded-full -mr-16 -mt-16" />
             
             <div className="relative z-10">
                <div className="h-28 w-28 bg-emerald-50 dark:bg-emerald-900/20 rounded-[2.5rem] mx-auto flex items-center justify-center mb-8 border border-emerald-100 dark:border-emerald-800 shadow-inner group">
                   <CheckCircle className="h-14 w-14 text-emerald-600 animate-in zoom-in duration-500" />
                </div>
                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Order Synchronized</h2>
                <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.4em] mt-3">Ledger Hash: {lastOrder?.invoiceNumber}</p>
             </div>

             <div className="grid gap-4 relative z-10">
                <button 
                  onClick={handleDownloadPDF} 
                  className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 h-16 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-4 shadow-xl hover:bg-emerald-600 dark:hover:bg-emerald-500 hover:text-white transition-all active:scale-95"
                >
                  <Printer className="h-5 w-5" /> Print Thermal Node
                </button>
                <button 
                  onClick={handleWhatsAppShare} 
                  className="w-full h-16 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-4 border border-slate-100 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-600 transition-all active:scale-95"
                >
                  <MessageSquare className="h-5 w-5" /> Push to WhatsApp
                </button>
                <button 
                  onClick={() => setOrderSuccess(false)} 
                  className="w-full h-16 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:text-slate-800 dark:hover:text-white transition-all"
                >
                  Initiate New Protocol
                </button>
             </div>
          </div>
        </div>
      )}

      <PageHeader 
        title="POS Control Center" 
        description={`Neural Terminal Active @ ${activeStore.name}`} 
        action={
          <div className="flex bg-slate-100/50 dark:bg-slate-800/50 p-1.5 rounded-[1.5rem] border border-slate-200/50 dark:border-slate-700/50 backdrop-blur-md">
            <button 
              onClick={() => setOrderType("dine-in")} 
              className={cn(
                "px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300", 
                orderType === "dine-in" ? "bg-white dark:bg-slate-700 text-blue-600 shadow-xl" : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              )}
            >
              Express
            </button>
            <button 
              onClick={() => setOrderType("takeaway")} 
              className={cn(
                "px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300", 
                orderType === "takeaway" ? "bg-white dark:bg-slate-700 text-blue-600 shadow-xl" : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              )}
            >
              Shipment
            </button>
          </div>
        }
      />

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-10 min-h-0 relative z-10">
        <div className="lg:col-span-8 flex flex-col gap-10">
          
          {/* Search & Intelligence Field */}
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1 relative group">
              <div className="absolute inset-0 bg-blue-500/5 dark:bg-blue-500/10 rounded-[2rem] blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <input
                id="pos-search"
                type="text"
                placeholder="Query SKU or Entity Descriptor (F2)..."
                className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] pl-16 pr-8 py-5 placeholder:text-slate-400 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black text-sm uppercase tracking-tight shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar scroll-smooth">
               {["All Clusters", "Peak Demand", "Recent Inflow"].map((cat, i) => (
                 <button 
                   key={cat} 
                   className="px-8 py-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[1.5rem] text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em] hover:bg-slate-900 dark:hover:bg-white hover:text-white dark:hover:text-slate-900 transition-all whitespace-nowrap shadow-sm active:scale-95"
                   style={{ animationDelay: `${i * 100}ms` }}
                 >
                   {cat}
                 </button>
               ))}
            </div>
          </div>

          {/* Core Catalog Grid */}
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar no-scrollbar scroll-smooth">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 pb-20">
              {loading ? (
                Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="bg-white dark:bg-slate-900 h-64 rounded-[2.5rem] animate-pulse border border-slate-100 dark:border-slate-800 shadow-sm" />
                ))
              ) : filteredProducts.length === 0 ? (
                <div className="col-span-full py-48 text-center bg-slate-50/50 dark:bg-slate-800/20 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800">
                  <div className="h-24 w-24 bg-white dark:bg-slate-900 rounded-[2.5rem] mx-auto flex items-center justify-center mb-8 shadow-xl">
                    <ShoppingBag className="h-10 w-10 text-slate-200" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Void: Zero Matches In Logic</p>
                </div>
              ) : (
                filteredProducts.map((product, i) => (
                  <button
                    key={product.id}
                    onClick={() => addToCart(product)}
                    disabled={product.stock <= 0}
                    className="group bg-white dark:bg-slate-900/50 backdrop-blur-sm border border-slate-200/50 dark:border-slate-800/50 p-6 rounded-[2.5rem] text-left hover:border-blue-500/50 transition-all hover:shadow-[0_30px_60px_-15px_rgba(37,99,235,0.15)] relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500"
                    style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}
                  >
                    {/* Glowing Accents */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/5 to-transparent rounded-bl-full pointer-events-none" />
                    
                    {/* Iconic Placeholder */}
                    <div className="relative h-40 bg-slate-50 dark:bg-slate-900/80 rounded-3xl mb-6 flex items-center justify-center font-black group-hover:scale-[1.02] transition-transform duration-500 shadow-inner border border-slate-100 dark:border-slate-800 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 via-transparent to-white/10 dark:to-white/5" />
                      <span className="relative z-10 text-6xl text-slate-200 dark:text-slate-800 tracking-tighter mix-blend-multiply dark:mix-blend-overlay opacity-50">
                        {product.name.charAt(0)}
                      </span>
                      {product.stock <= 5 && product.stock > 0 && (
                         <div className="absolute bottom-4 right-4 px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-[8px] font-black uppercase tracking-widest rounded-full backdrop-blur-md">
                            Low Node Stock
                         </div>
                      )}
                    </div>
                    
                    <div className="space-y-2 px-1">
                        <div className="flex items-center gap-2">
                           <span className="w-2 h-2 rounded-full bg-blue-500/40" />
                           <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">
                             {product.category || "General Logic Unit"}
                           </p>
                        </div>
                        <h3 className="text-sm lg:text-base font-black text-slate-900 dark:text-white leading-tight uppercase tracking-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {product.name}
                        </h3>
                    </div>

                    <div className="flex justify-between items-center mt-10 px-1 pt-4 border-t border-slate-100 dark:border-slate-800/50">
                       <div className="space-y-0.5">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] opacity-60">Exchange Valuation</p>
                          <span className="text-xl font-black text-blue-600 dark:text-blue-400 tracking-tighter">
                            {formatCurrency(product.price)}
                          </span>
                       </div>
                       <div className="h-14 w-14 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-xl active:scale-95">
                         <Plus className="h-7 w-7 stroke-[2.5px]" />
                       </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Intelligence Cart Sidebar */}
        <div className="lg:col-span-4 flex flex-col h-[calc(100vh-140px)] bg-white/80 dark:bg-slate-900/80 backdrop-blur-3xl rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden sticky top-24 animate-in slide-in-from-right-4 duration-1000">
          <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 relative">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                   <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg rotate-3 group-hover:rotate-0 transition-transform">
                      <Sparkles className="h-5 w-5" />
                   </div>
                   <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">
                       Review Hub
                   </h3>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-full border border-blue-100/50 dark:border-blue-800/50">
                    <span className="text-[9px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest">{cart.length} Blocks</span>
                </div>
            </div>
            
            <div className="space-y-4">
                 <div className="flex items-center justify-between px-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Agent Authorization</label>
                    <button className="text-[9px] font-black text-blue-600 uppercase tracking-widest hover:underline">+ New Member</button>
                 </div>
                 <div className="relative group flex items-center gap-4 bg-white dark:bg-slate-800/50 px-6 py-4.5 rounded-[1.5rem] border border-slate-100 dark:border-slate-700 shadow-sm transition-all focus-within:ring-4 focus-within:ring-blue-500/5 focus-within:border-blue-500/50">
                    <User className="h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                    <select
                        value={selectedCustomerId}
                        onChange={e => setSelectedCustomerId(e.target.value)}
                        className="flex-1 bg-transparent border-none outline-none text-[11px] font-black text-slate-700 dark:text-slate-300 appearance-none uppercase tracking-widest cursor-pointer"
                    >
                        <option value="">Guest Access Point</option>
                        {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
                    </select>
                 </div>
            </div>

            {selectedCustomerId && loyaltyConfig && (
              <div className="mt-8 space-y-4 animate-in slide-in-from-top-4 duration-700">
                  <div className="flex items-center justify-between px-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Neural Point Sync</label>
                      <div className="flex items-center gap-2">
                         <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                         <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">
                            {customers.find(c => c.id === selectedCustomerId)?.loyaltyPts || 0} In Reserve
                         </span>
                      </div>
                  </div>
                  <div className="relative group flex items-center gap-4 bg-emerald-50/50 dark:bg-emerald-900/10 px-6 py-4.5 rounded-[1.5rem] border border-emerald-100/50 dark:border-emerald-800/50 shadow-sm transition-all focus-within:ring-4 focus-within:ring-emerald-500/5 focus-within:border-emerald-500/50">
                      <Gift className="h-4 w-4 text-emerald-600" />
                      <input 
                        type="number"
                        placeholder="Points for Extraction..."
                        value={redeemPoints || ''}
                        onChange={e => setRedeemPoints(Number(e.target.value))}
                        className="flex-1 bg-transparent border-none outline-none text-[11px] font-black text-emerald-700 dark:text-emerald-400 placeholder:text-emerald-300 uppercase tracking-widest"
                      />
                  </div>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-6 no-scrollbar">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="h-28 w-28 bg-slate-50 dark:bg-slate-800/40 rounded-[2.5rem] flex items-center justify-center mb-8 shadow-inner border border-slate-100/50 dark:border-slate-800">
                    <ShoppingBag className="h-10 w-10 text-slate-200" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300 animate-pulse">Scanning Neural Bridge</p>
              </div>
            ) : (
              cart.map((item, i) => (
                <div 
                  key={item.id} 
                  className="group flex items-start justify-between gap-5 p-6 bg-white dark:bg-slate-800/30 rounded-[2rem] border border-slate-50 dark:border-slate-800 hover:border-blue-500/20 transition-all hover:shadow-xl hover:shadow-blue-500/5 animate-in slide-in-from-right-4 duration-500"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                   <div className="flex-1 min-w-0">
                      <p className="text-xs font-black text-slate-900 dark:text-white truncate uppercase tracking-tight">{item.name}</p>
                      <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-tight">{formatCurrency(item.price)} / Unit</p>
                      
                      <div className="flex items-center gap-4 mt-5">
                        <button onClick={() => updateQuantity(item.id, -1)} className="h-9 w-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:bg-rose-500 hover:text-white hover:border-rose-500 transition-all active:scale-90 shadow-sm">
                           <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-[11px] font-black text-slate-900 dark:text-white w-6 text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} className="h-9 w-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition-all active:scale-90 shadow-sm">
                           <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                   </div>
                   <div className="text-right flex flex-col items-end gap-5">
                      <p className="text-[13px] font-black text-slate-900 dark:text-white tracking-widest">{formatCurrency(item.price * item.quantity)}</p>
                      <button onClick={() => removeFromCart(item.id)} className="h-9 w-9 rounded-xl flex items-center justify-center text-slate-300 hover:bg-rose-500/10 hover:text-rose-600 transition-all opacity-0 group-hover:opacity-100">
                         <Trash2 className="h-4.5 w-4.5" />
                      </button>
                   </div>
                </div>
              ))
            )}
          </div>

          <div className="p-8 border-t border-slate-100 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md space-y-8">
            <div className="space-y-5">
               <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">
                  <span>Gross Valuation</span>
                  <span className="text-slate-700 dark:text-slate-300">{formatCurrency(subtotal)}</span>
               </div>
               <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">
                  <span>Tax Obligation Pool</span>
                  <span className="text-slate-700 dark:text-slate-300">{formatCurrency(totalTax)}</span>
               </div>
               {loyaltyDiscount > 0 && (
                 <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 px-1">
                    <span>Loyalty Inversion</span>
                    <span className="animate-pulse">-{formatCurrency(loyaltyDiscount)}</span>
                 </div>
               )}
               <div className="h-px bg-slate-100 dark:bg-slate-800 my-4 shadow-sm" />
               <div className="flex justify-between items-center px-1">
                  <span className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-[0.2em]">Net Final Total</span>
                  <span className="text-3xl font-black text-blue-600 dark:text-blue-400 tracking-tighter shadow-blue-500/20">{formatCurrency(finalTotal)}</span>
               </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
               {[
                 { id: 'cash', icon: Banknote, label: 'CASH' },
                 { id: 'card', icon: CreditCard, label: 'CARD' },
                 { id: 'upi', icon: QrCode, label: 'UPI' }
               ].map(m => (
                 <button 
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id as PaymentMethod)}
                    className={cn(
                        "flex flex-col items-center justify-center gap-3 py-5 rounded-[1.5rem] border transition-all duration-300 active:scale-95 group relative overflow-hidden",
                        paymentMethod === m.id 
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-[0_15px_30px_rgba(0,0,0,0.15)]" 
                        : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 hover:border-blue-500/30 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    )}
                 >
                    <m.icon className={cn("h-5 w-5 transition-all duration-500", paymentMethod === m.id ? "scale-110 text-white dark:text-slate-900" : "text-slate-300 group-hover:scale-110 group-hover:text-blue-500")} />
                    <span className="text-[9px] font-black tracking-[0.3em]">{m.label}</span>
                    {paymentMethod === m.id && (
                       <div className="absolute inset-0 bg-white/10 dark:bg-black/5 animate-pulse" />
                    )}
                 </button>
               ))}
            </div>

            <button 
              disabled={isSubmitting || cart.length === 0}
              onClick={handleCheckout}
              className="w-full h-18 bg-blue-600 hover:bg-slate-900 dark:hover:bg-white text-white dark:hover:text-slate-900 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.4em] flex items-center justify-center gap-4 shadow-[0_20px_60px_rgba(59,130,246,0.3)] active:scale-[0.98] transition-all disabled:opacity-30 disabled:grayscale group"
            >
               {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : (
                 <>
                   Execute Checkout (F8)
                   <ArrowUpRight className="h-5 w-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                 </>
               )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
