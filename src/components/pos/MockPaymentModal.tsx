"use client";

import { useState, useEffect } from "react";
import { CheckCircle, Loader2, X, CreditCard, QrCode } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface MockPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  amount: number;
  method: "card" | "upi";
}

export function MockPaymentModal({ isOpen, onClose, onSuccess, amount, method }: MockPaymentModalProps) {
  const [status, setStatus] = useState<"pending" | "processing" | "success">("pending");

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setStatus("processing");
        setTimeout(() => {
          setStatus("success");
          setTimeout(() => {
            onSuccess();
          }, 1500);
        }, 2000);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onSuccess]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white text-slate-900 w-full max-w-sm rounded-[2rem] overflow-hidden shadow-2xl animate-in zoom-in duration-300">
        <div className="p-6 border-b flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-black">RZP</span>
            </div>
            <p className="text-xs font-black uppercase tracking-widest text-slate-400">Secure Checkout</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-8 text-center space-y-6">
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-tighter">Amount Due</p>
            <h2 className="text-4xl font-black text-slate-950 tracking-tighter">{formatCurrency(amount)}</h2>
          </div>

          {status === "pending" || status === "processing" ? (
            <div className="space-y-6">
              <div className="relative mx-auto h-48 w-48 bg-slate-50 rounded-2xl flex items-center justify-center border-2 border-dashed border-slate-200 group overflow-hidden">
                {method === "upi" ? (
                  <div className="p-4 bg-white rounded-xl shadow-inner">
                    <QrCode className="h-32 w-32 text-slate-900 animate-pulse" />
                  </div>
                ) : (
                  <div className="p-4 space-y-4 w-full">
                    <div className="h-10 bg-slate-200 rounded-lg w-full animate-pulse" />
                    <div className="grid grid-cols-2 gap-4">
                      <div className="h-8 bg-slate-200 rounded-lg animate-pulse" />
                      <div className="h-8 bg-slate-200 rounded-lg animate-pulse" />
                    </div>
                  </div>
                )}
                
                {status === "processing" && (
                  <div className="absolute inset-0 bg-white/90 flex flex-col items-center justify-center space-y-3 animate-in fade-in duration-300">
                    <Loader2 className="h-10 w-10 text-primary animate-spin" />
                    <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Verifying...</p>
                  </div>
                )}
              </div>
              
              <div className="space-y-2">
                <p className="text-sm font-bold text-slate-600">
                  {method === "upi" ? "Scan QR code to pay" : "Processing card transaction..."}
                </p>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full bg-primary transition-all duration-[3000ms] ${status === 'processing' ? 'w-full' : 'w-1/3'}`} />
                </div>
              </div>
            </div>
          ) : (
            <div className="py-8 space-y-6 animate-in zoom-in duration-500">
              <div className="h-24 w-24 bg-green-500 rounded-full mx-auto flex items-center justify-center shadow-2xl shadow-green-500/40">
                <CheckCircle className="h-12 w-12 text-white" />
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-black text-slate-950">Payment Success!</h3>
                <p className="text-sm font-bold text-green-600 uppercase tracking-widest">Transaction Verified</p>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-4">
            <div className="flex items-center gap-1">
              <CreditCard className="h-3 w-3 text-slate-400" />
              <span className="text-[10px] font-black text-slate-400 uppercase">PCI-DSS Compliant</span>
            </div>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-black text-slate-400 uppercase">Secure 256-bit SSL</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
