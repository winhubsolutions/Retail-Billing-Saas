"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  CheckCircle2, 
  ArrowRight, 
  Rocket, 
  ShieldCheck, 
  Zap, 
  Crown,
  Share2,
  Download
} from "lucide-react";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";

export default function SubscriptionSuccessPage() {
  const { width, height } = useWindowSize();
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 8000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {showConfetti && <Confetti width={width} height={height} recycle={false} numberOfPieces={500} gravity={0.1} />}
      
      <div className="max-w-2xl w-full text-center space-y-8 animate-in fade-in zoom-in duration-700">
        {/* Success Icon */}
        <div className="relative inline-block">
          <div className="h-24 w-24 bg-emerald-100 rounded-[2rem] flex items-center justify-center relative z-10 mx-auto">
            <CheckCircle2 className="h-12 w-12 text-emerald-600" />
          </div>
          <div className="absolute inset-0 bg-emerald-500 blur-3xl opacity-20 animate-pulse"></div>
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">
            You&apos;re Officially <span className="text-blue-600">Premium!</span>
          </h1>
          <p className="text-lg text-slate-500 font-medium max-w-md mx-auto">
            Welcome to the growth club. Your account has been upgraded and all premium features are now unlocked.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
           <div className="p-6 bg-white rounded-3xl border shadow-sm space-y-2 hover:shadow-xl transition-all group">
              <div className="h-10 w-10 bg-blue-50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Zap className="h-5 w-5 text-blue-600" />
              </div>
              <p className="font-black text-sm text-slate-900">High Limits</p>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">Create more stores, users, and invoices.</p>
           </div>
           
           <div className="p-6 bg-white rounded-3xl border shadow-sm space-y-2 hover:shadow-xl transition-all group">
              <div className="h-10 w-10 bg-purple-50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Crown className="h-5 w-5 text-purple-600" />
              </div>
              <p className="font-black text-sm text-slate-900">VIP Identity</p>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">Dynamic badges and premium dashboard icons.</p>
           </div>

           <div className="p-6 bg-white rounded-3xl border shadow-sm space-y-2 hover:shadow-xl transition-all group">
              <div className="h-10 w-10 bg-emerald-50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="font-black text-sm text-slate-900">Priority Hub</p>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">Fast-track support for your critical operations.</p>
           </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-10">
          <Link 
            href="/dashboard"
            className="w-full sm:w-auto px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-slate-900/20 hover:-translate-y-1 active:translate-y-0 transition-all flex items-center justify-center gap-2"
          >
            Go to Dashboard <ArrowRight className="h-4 w-4" />
          </Link>
          
          <button 
             onClick={() => window.print()}
             className="w-full sm:w-auto px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
          >
            <Download className="h-4 w-4" /> Receipt
          </button>
        </div>

        <div className="pt-10 flex items-center justify-center gap-6">
            <div className="flex -space-x-2">
                {[1,2,3,4].map(i => (
                    <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden ring-2 ring-slate-50">
                        <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="user" />
                    </div>
                ))}
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Joined 500+ premium retailers</p>
        </div>
      </div>
      
      {/* Background Decorative Elements */}
      <div className="absolute top-1/4 left-10 h-32 w-32 bg-blue-400/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-10 h-48 w-48 bg-purple-400/10 rounded-full blur-3xl animate-pulse delay-700"></div>
    </div>
  );
}
