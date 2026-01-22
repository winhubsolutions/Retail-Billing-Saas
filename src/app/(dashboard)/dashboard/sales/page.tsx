"use client";

import { PageHeader } from "@/components/common/PageHeader";
import { 
  FileText, 
  Truck, 
  RotateCcw, 
  CreditCard, 
  Calculator,
  ArrowUpRight,
  TrendingUp,
  ShoppingCart,
  Receipt
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const salesModules = [
  {
    title: "Invoices",
    description: "Manage storefront sales and tax invoices.",
    icon: Receipt,
    href: "/dashboard/sales/invoices",
    color: "text-blue-600",
    bg: "bg-blue-50 dark:bg-blue-900/20"
  },
  {
    title: "Quotations",
    description: "Create and track pro-forma sales quotes.",
    icon: Calculator,
    href: "/dashboard/sales/quotations",
    color: "text-indigo-600",
    bg: "bg-indigo-50 dark:bg-indigo-900/20"
  },
  {
    title: "Delivery Challans",
    description: "Goods transport notes and unpaid deliveries.",
    icon: Truck,
    href: "/dashboard/sales/delivery",
    color: "text-amber-600",
    bg: "bg-amber-50 dark:bg-amber-900/20"
  },
  {
    title: "Sales Returns",
    description: "Handle product returns and restock items.",
    icon: RotateCcw,
    href: "/dashboard/sales/returns",
    color: "text-rose-600",
    bg: "bg-rose-50 dark:bg-rose-900/20"
  },
  {
    title: "Credit Notes",
    description: "Manage customer credits and refunds.",
    icon: CreditCard,
    href: "/dashboard/sales/credit-notes",
    color: "text-emerald-600",
    bg: "bg-emerald-50 dark:bg-emerald-900/20"
  }
];

export default function SalesDashboardPage() {
  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4">
      <PageHeader 
        title="Sales Command Center" 
        description="Orchestrate your revenue streams, quotes, and delivery logistics."
      />

      {/* Summary Stats (Placeholder) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                <TrendingUp className="h-16 w-16" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Daily Revenue</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-1 tracking-tight">Syncing...</h3>
            <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-1">
                <ArrowUpRight className="h-3 w-3" /> Live Updates
            </p>
         </div>

         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                <ShoppingCart className="h-16 w-16" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Pending Quotes</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-1 tracking-tight">Active</h3>
            <p className="text-xs font-bold text-blue-500 uppercase tracking-widest flex items-center gap-1">
                View Quotations
            </p>
         </div>

         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                <Truck className="h-16 w-16" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Open Deliveries</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-1 tracking-tight">In-Transit</h3>
            <p className="text-xs font-bold text-amber-500 uppercase tracking-widest flex items-center gap-1">
                Manage Challans
            </p>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {salesModules.map((module) => (
          <Link 
            key={module.title}
            href={module.href}
            className="group bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-slate-900/5 hover:-translate-y-1 transition-all flex flex-col items-start gap-4"
          >
            <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", module.bg)}>
                <module.icon className={cn("h-6 w-6", module.color)} />
            </div>
            <div className="space-y-1">
                <h3 className="font-black text-lg text-slate-900 dark:text-white tracking-tight group-hover:text-blue-600 transition-colors">{module.title}</h3>
                <p className="text-xs font-medium text-slate-400 leading-relaxed">{module.description}</p>
            </div>
            <div className="mt-2 text-[10px] font-black uppercase tracking-widest text-blue-600 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                Access Module <ArrowUpRight className="h-4 w-4" />
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Launch Section */}
      <div className="p-12 bg-slate-900 dark:bg-white rounded-[3rem] text-center space-y-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-blue-500/20 blur-[100px] rounded-full -ml-32 -mt-32" />
          <div className="relative z-10 space-y-6">
              <h2 className="text-2xl font-black text-white dark:text-slate-900 uppercase tracking-widest">Global POS Terminal</h2>
              <p className="text-slate-400 dark:text-slate-500 font-bold max-w-md mx-auto text-sm leading-relaxed uppercase tracking-tighter">
                  Launch the unified checkout interface for instant billing across all active storefront clusters.
              </p>
              <Link 
                href="/dashboard/pos"
                className="inline-flex items-center gap-4 bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-600 hover:text-white transition-all shadow-2xl active:scale-95"
              >
                  Initialize Interface <ShoppingCart className="h-5 w-5" />
              </Link>
          </div>
      </div>
    </div>
  );
}