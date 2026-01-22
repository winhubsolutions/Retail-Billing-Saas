"use client";

import { useState, useEffect, use, useCallback } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  FileText, 
  Printer, 
  Download, 
  ArrowLeft, 
  Loader2, 
  MapPin, 
  Mail, 
  Phone, 
  CreditCard,
  User,
  ShoppingBag,
  MessageSquare,
  QrCode,
  Hash
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import axios from "axios";
import Link from "next/link";
import { toast } from "sonner";
import { generateWhatsAppLink, formatInvoiceMessage } from "@/lib/whatsapp";
import { UPIPaymentModal } from "@/components/payment/UPIPaymentModal";
import { useTranslation } from "@/context/LanguageContext";

interface InvoiceItem {
  id: string;
  product: {
    name: string;
    hsnCode?: string;
  };
  quantity: number;
  price: number;
  hsnCode?: string;
  gstRate: number;
  taxAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  totalAmount: number;
  taxAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  isInterstate: boolean;
  placeOfSupply?: string;
  discount: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
  business: {
    name: string;
    email: string | null;
    address: string | null;
    logo: string | null;
    gstin?: string;
  };
  customer?: {
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    gstin?: string;
  };
  items: InvoiceItem[];
}

export default function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useTranslation();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [upiId, setUpiId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [isUPIModalOpen, setIsUPIModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [invoiceRes, gatewayRes] = await Promise.all([
        axios.get(`/api/invoices/${id}`),
        axios.get("/api/payment-gateway")
      ]);
      setInvoice(invoiceRes.data);
      if (gatewayRes.data?.upiId) {
        setUpiId(gatewayRes.data.upiId);
      }
    } catch {
      console.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsAppShare = () => {
    if (!invoice) return;
    const message = formatInvoiceMessage(
      invoice.customer?.name || "Customer",
      invoice.invoiceNumber,
      invoice.totalAmount,
      invoice.business.name
    );
    const link = generateWhatsAppLink(invoice.customer?.phone || "", message);
    window.open(link, "_blank");
  };

  const handleSendEmail = async () => {
    if (!invoice?.customer?.email) {
      toast.error("Customer does not have an email address");
      return;
    }

    const toastId = toast.loading("Sending email...");
    try {
      await axios.post(`/api/invoices/${id}/email`);
      toast.success("Invoice sent to customer!", { id: toastId });
    } catch {
      toast.error("Failed to send email. Check SMTP settings.", { id: toastId });
    }
  };

  if (loading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-muted-foreground font-black animate-pulse uppercase tracking-widest text-xs">Fetching Invoice Details...</p>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="p-20 text-center">
        <h2 className="text-2xl font-black mb-4">Invoice Not Found</h2>
        <Link href="/dashboard/invoices" className="text-primary font-bold flex items-center justify-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Invoices
        </Link>
      </div>
    );
  }

  const subtotal = invoice.totalAmount - invoice.taxAmount + invoice.discount;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="print:hidden">
        <PageHeader 
          title={`${t.common.invoices} ${invoice.invoiceNumber}`} 
          description={`Details for order placed on ${format(new Date(invoice.createdAt), "MMMM dd, yyyy")}`}
          action={
            <div className="flex flex-wrap items-center gap-3">
              <button 
                onClick={handlePrint}
                className="bg-card text-foreground px-4 py-2.5 rounded-xl font-black flex items-center gap-2 hover:bg-muted border shadow-sm transition-all"
              >
                <Printer className="h-4 w-4 text-primary" /> {t.invoice.printReceipt}
              </button>
              
              <button 
                onClick={handleWhatsAppShare}
                className="bg-emerald-50 text-emerald-600 px-4 py-2.5 rounded-xl font-black flex items-center gap-2 hover:bg-emerald-100 border border-emerald-100 shadow-sm transition-all"
              >
                <MessageSquare className="h-4 w-4 fill-emerald-600" /> WhatsApp
              </button>

              <button 
                onClick={() => setIsUPIModalOpen(true)}
                className="bg-indigo-50 text-indigo-600 px-4 py-2.5 rounded-xl font-black flex items-center gap-2 hover:bg-indigo-100 border border-indigo-100 shadow-sm transition-all"
              >
                <QrCode className="h-4 w-4" /> {t.invoice.payUPI}
              </button>

              <button 
                onClick={handleSendEmail}
                className="bg-card text-foreground px-4 py-2.5 rounded-xl font-black flex items-center gap-2 hover:bg-muted border shadow-sm transition-all"
              >
                <Mail className="h-4 w-4 text-primary" /> {t.invoice.sendEmail}
              </button>

              <button className="bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-black flex items-center gap-2 hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all">
                <Download className="h-4 w-4" /> {t.invoice.downloadPDF}
              </button>
            </div>
          }
        />
        <Link href="/dashboard/invoices" className="inline-flex items-center gap-2 text-sm font-black text-muted-foreground hover:text-primary transition-colors group mt-4">
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            BACK TO INVOICES
        </Link>
      </div>

      <UPIPaymentModal 
        isOpen={isUPIModalOpen}
        onClose={() => setIsUPIModalOpen(false)}
        vpa={upiId || "merchant@upi"}
        merchantName={invoice.business.name}
        amount={invoice.totalAmount}
        invoiceId={invoice.invoiceNumber}
        onPaymentSuccess={() => {
          setIsUPIModalOpen(false);
          toast.success("Payment confirmed!");
        }}
      />

      <div id="invoice-bill" className="bg-white text-slate-900 rounded-[2.5rem] border-0 shadow-2xl p-12 max-w-4xl mx-auto print:shadow-none print:p-0 print:m-0 print:border-0 print:rounded-none">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between gap-8 pb-12 border-b-2 border-slate-100">
          <div className="space-y-4">
            {invoice.business.logo ? (
                 // eslint-disable-next-line @next/next/no-img-element
                 <img 
                    src={invoice.business.logo} 
                    alt="Business Logo" 
                    className="h-16 w-auto object-contain mb-2"
                    onError={(e) => {
                        e.currentTarget.style.display = 'none';
                    }}
                 />
            ) : (
                <div className="h-12 w-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
                    <FileText className="h-6 w-6 text-white" />
                </div>
            )}
            <div>
                <h1 className="text-3xl font-black tracking-tighter text-slate-950 uppercase">{invoice.business.name}</h1>
                <p className="text-slate-500 font-bold mt-1 text-xs uppercase tracking-widest">Tax Invoice / Bill of Supply</p>
                {invoice.business.gstin && <p className="text-primary font-black mt-1 text-sm">GSTIN: {invoice.business.gstin}</p>}
            </div>
            <div className="space-y-1 text-sm font-medium text-slate-500">
                {invoice.business.address && <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {invoice.business.address}</p>}
                {invoice.business.email && <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> {invoice.business.email}</p>}
            </div>
          </div>
          <div className="text-right flex flex-col justify-end space-y-2">
            <div className="px-4 py-2 bg-slate-50 rounded-xl inline-block ml-auto border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Invoice ID</p>
                <p className="text-lg font-black mt-1">{invoice.invoiceNumber}</p>
            </div>
            <div className="px-4 py-2 bg-slate-50 rounded-xl inline-block ml-auto border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Date Issued</p>
                <p className="text-sm font-black mt-1">{format(new Date(invoice.createdAt), "dd MMM, yyyy")}</p>
            </div>
            {invoice.placeOfSupply && (
                <div className="px-4 py-2 bg-slate-50 rounded-xl inline-block ml-auto border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Place of Supply</p>
                    <p className="text-sm font-black mt-1">{invoice.placeOfSupply}</p>
                </div>
            )}
          </div>
        </div>

        {/* Addresses */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 py-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                <User className="h-3 w-3" /> Billed To
            </div>
            <div className="space-y-2">
                <h3 className="text-xl font-black text-slate-900">{invoice.customer?.name || "Walk-in Guest"}</h3>
                {invoice.customer?.gstin && <p className="text-sm font-black text-primary">GSTIN: {invoice.customer.gstin}</p>}
                <div className="space-y-1 text-sm font-medium text-slate-500">
                    {invoice.customer?.email && <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> {invoice.customer.email}</p>}
                    {invoice.customer?.phone && <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> {invoice.customer.phone}</p>}
                    {invoice.customer?.address && <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {invoice.customer.address}</p>}
                </div>
            </div>
          </div>
          <div className="space-y-4 text-right">
            <div className="flex items-center justify-end gap-2 text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                <CreditCard className="h-3 w-3" /> Payment Info
            </div>
            <div className="space-y-2">
                <div className="inline-flex items-center gap-2 bg-green-50 px-3 py-1 rounded-full text-[10px] font-black text-green-600 uppercase border border-green-100 mb-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    {invoice.status}
                </div>
                <p className="text-sm font-bold text-slate-700">Method: <span className="text-slate-900 font-black">{invoice.paymentMethod}</span></p>
                <p className="text-sm font-bold text-slate-700">Total: <span className="text-2xl font-black text-primary">{formatCurrency(invoice.totalAmount)}</span></p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="pb-12">
            <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="border-b-2 border-slate-900">
                            <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 rounded-tl-2xl">Item & HSN</th>
                            <th className="px-4 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50">Price</th>
                            <th className="px-4 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50">Qty</th>
                            <th className="px-4 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50">Tax %</th>
                            <th className="px-4 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 rounded-tr-2xl">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {invoice.items.map((item, i) => (
                            <tr key={i} className="group hover:bg-slate-50 transition-colors">
                                <td className="px-4 py-6">
                                    <p className="font-black text-lg text-slate-900 leading-tight">{item.product.name}</p>
                                    <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">HSN: {item.hsnCode || item.product.hsnCode || 'N/A'}</p>
                                </td>
                                <td className="px-4 py-6 text-center font-bold text-slate-700">{formatCurrency(item.price)}</td>
                                <td className="px-4 py-6 text-center">
                                    <span className="px-3 py-1 bg-slate-100 rounded-lg text-slate-900 font-black text-sm">{item.quantity}</span>
                                </td>
                                <td className="px-4 py-6 text-center font-bold text-slate-700">{item.gstRate}%</td>
                                <td className="px-4 py-6 text-right font-black text-lg text-slate-900">{formatCurrency(item.price * item.quantity)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {/* Footer Totals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 border-t-2 border-slate-900 pt-12">
            <div className="space-y-4">
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                    <h4 className="font-black text-sm mb-4 text-slate-900 flex items-center gap-2 border-b pb-2">
                        <ShoppingBag className="h-4 w-4 text-primary" /> Tax Breakdown
                    </h4>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                            <span>CGST</span>
                            <span className="text-slate-900">{formatCurrency(invoice.cgstAmount)}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                            <span>SGST</span>
                            <span className="text-slate-900">{formatCurrency(invoice.sgstAmount)}</span>
                        </div>
                        {invoice.igstAmount > 0 && (
                            <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                                <span>IGST</span>
                                <span className="text-slate-900">{formatCurrency(invoice.igstAmount)}</span>
                            </div>
                        )}
                        <div className="flex justify-between items-center text-xs font-black text-slate-900 pt-2 border-t border-dashed">
                            <span>Total Tax</span>
                            <span>{formatCurrency(invoice.taxAmount)}</span>
                        </div>
                    </div>
                </div>
            </div>
            <div className="space-y-4">
                <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm font-bold text-slate-500">
                        <span>Subtotal (Excl. Tax)</span>
                        <span className="text-slate-900">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm font-bold text-slate-500">
                        <span>Disc & Adjustments</span>
                        <span className="text-red-500">-{formatCurrency(invoice.discount)}</span>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t border-dashed border-slate-200 mt-4">
                        <span className="text-lg font-black text-slate-900">Grand Total</span>
                        <span className="text-3xl font-black text-primary leading-none tracking-tighter">{formatCurrency(invoice.totalAmount)}</span>
                    </div>
                    <div className="pt-4 text-right">
                        <p className="text-[10px] font-black text-muted-foreground uppercase">Amount in Words</p>
                        <p className="text-xs font-bold text-slate-500 italic">Rupees {invoice.totalAmount.toLocaleString('en-IN')} Only</p>
                    </div>
                </div>
            </div>
        </div>

        <div className="mt-20 pt-10 border-t border-slate-100 text-center space-y-4">
            <div className="flex justify-center gap-8">
                <div className="text-center">
                    <div className="h-20 w-40 border border-dashed border-slate-200 rounded-xl mb-2 mx-auto" />
                    <p className="text-[10px] font-black text-slate-400 uppercase">Customer Signature</p>
                </div>
                <div className="text-center">
                    <div className="h-20 w-40 border border-dashed border-slate-200 rounded-xl mb-2 mx-auto flex items-end justify-center pb-2">
                        <p className="text-[10px] font-bold text-slate-300">Auth Signatory</p>
                    </div>
                    <p className="text-[10px] font-black text-slate-400 uppercase">For {invoice.business.name}</p>
                </div>
            </div>
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.5em]">Digitally Generated By RESTRO SAAS</p>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
            background: white !important;
          }
          #invoice-bill, #invoice-bill * {
            visibility: visible;
          }
          #invoice-bill {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .print\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
