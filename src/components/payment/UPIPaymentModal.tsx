"use client";

import { useState } from "react";
import { generateUPILink, generateQRCodeURL } from "@/lib/upi";
import { 
  X, 
  Loader2, 
  Smartphone, 
  AlertCircle,
  Copy
} from "lucide-react";
import { toast } from "sonner";

interface UPIPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  vpa: string;
  merchantName: string;
  amount: number;
  invoiceId: string;
  onPaymentSuccess: () => void;
}

export const UPIPaymentModal = ({
  isOpen,
  onClose,
  vpa,
  merchantName,
  amount,
  invoiceId,
  onPaymentSuccess
}: UPIPaymentModalProps) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const upiLink = generateUPILink(vpa, merchantName, amount, `INV-${invoiceId}`);
  const qrUrl = generateQRCodeURL(upiLink);

  const handleCopyVPA = () => {
    navigator.clipboard.writeText(vpa);
    toast.success("UPI ID copied to clipboard");
  };

  const simulateSuccess = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      onPaymentSuccess();
      toast.success("Payment confirmed successfully!");
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-card rounded-[40px] border max-w-sm w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="p-6 border-b flex items-center justify-between bg-primary/5">
           <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center">
                 <Smartphone className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-xl font-black">Scan to Pay</h2>
           </div>
           <button onClick={onClose} className="h-8 w-8 hover:bg-muted rounded-full flex items-center justify-center transition-colors">
              <X className="h-5 w-5" />
           </button>
        </div>

        <div className="p-8 space-y-8 text-center">
           <div className="space-y-1">
              <p className="text-xs font-black text-muted-foreground uppercase tracking-widest">Amount to Pay</p>
              <p className="text-4xl font-black text-primary">₹{amount.toLocaleString()}</p>
           </div>

           <div className="relative group mx-auto">
              <div className="absolute -inset-4 bg-primary/10 rounded-[40px] blur-2xl group-hover:bg-primary/20 transition-all duration-500" />
              <div className="relative bg-white p-6 rounded-3xl border shadow-lg">
                 <img src={qrUrl} alt="UPI QR Code" className="w-48 h-48 mx-auto" />
              </div>
           </div>

           <div className="space-y-4">
              <div className="bg-muted/50 rounded-2xl p-4 space-y-2 border">
                 <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Paying to</p>
                 <p className="text-sm font-black">{merchantName}</p>
                 <div className="flex items-center justify-center gap-2 group cursor-pointer" onClick={handleCopyVPA}>
                    <p className="text-[11px] font-mono text-muted-foreground group-hover:text-primary transition-colors">{vpa}</p>
                    <Copy className="h-3 w-3 text-muted-foreground group-hover:text-primary" />
                 </div>
              </div>

              <div className="flex items-center gap-2 text-primary bg-primary/5 p-3 rounded-2xl border border-primary/10">
                 <AlertCircle className="h-4 w-4 shrink-0" />
                 <p className="text-[10px] font-bold text-left leading-tight italic">Scan this QR with any UPI app like GPay, PhonePe, or Paytm to pay instantly.</p>
              </div>

              <button 
                disabled={isVerifying}
                onClick={simulateSuccess}
                className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-black text-lg uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/40 hover:-translate-y-1 transition-all active:translate-y-0 disabled:opacity-50"
              >
                 {isVerifying ? (
                    <div className="flex items-center justify-center gap-2">
                       <Loader2 className="h-5 w-5 animate-spin" />
                       Verifying...
                    </div>
                 ) : (
                    "I have paid"
                 )}
              </button>
           </div>
        </div>

        <div className="p-4 bg-muted/30 border-t flex items-center justify-center gap-4 grayscale opacity-50">
           {/* UPI App Logos Placeholder */}
           <div className="h-5 w-12 bg-muted rounded" />
           <div className="h-5 w-12 bg-muted rounded" />
           <div className="h-5 w-12 bg-muted rounded" />
        </div>
      </div>
    </div>
  );
};
