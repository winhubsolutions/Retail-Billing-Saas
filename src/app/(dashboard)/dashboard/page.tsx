"use client";

import { useState, useEffect } from "react";
import { 
  TrendingUp, 
  ShoppingBag, 
  Package, 
  DollarSign,
  ArrowUpRight,
  Sparkles,
  Calendar
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import axios from "axios";
import Link from "next/link";
import { format } from "date-fns";
import { SmartInsightsPanel } from "@/components/intelligence/SmartInsightsPanel";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area
} from "recharts";
import { CardSkeleton } from "@/components/common/Skeleton";

interface Invoice {
  id: string;
  invoiceNumber: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  customer?: {
    id: string;
    name: string;
  };
}

interface DashboardStats {
  summary: {
    totalRevenue: number;
    todayRevenue: number;
    totalInvoices: number;
    lowStockCount: number;
  };
  trend: { day: string; revenue: number }[];
  topProducts: { name: string; quantity: number; category: string; revenue: number }[];
  paymentMethods: { method: string; count: number; amount: number }[];
  lowStockProducts: { id: string; name: string; stock: number; minStock: number }[];
}

export default function OverviewPage() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentInvoices, setRecentInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [statsRes, invoicesRes] = await Promise.all([
        axios.get("/api/stats"),
        axios.get("/api/sales/invoices")
      ]);
      setStats(statsRes.data);
      setRecentInvoices(invoicesRes.data.slice(0, 5));
    } catch (err: any) {
      console.error("Dashboard error:", err);
      setError(err.response?.data?.message || "Critical system failure detected in dashboard telemetry.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8 max-w-7xl mx-auto px-4">
        <div className="h-40 bg-slate-50 dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <CardSkeleton /> <CardSkeleton /> <CardSkeleton /> <CardSkeleton />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 h-[400px] bg-slate-50 dark:bg-slate-900 rounded-3xl animate-pulse" />
            <div className="h-[400px] bg-slate-50 dark:bg-slate-900 rounded-3xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-6 text-center">
         <div className="h-20 w-20 bg-rose-50 dark:bg-rose-900/20 rounded-full flex items-center justify-center text-rose-500 animate-bounce">
            <Sparkles className="h-10 w-10" />
         </div>
         <div className="space-y-2">
            <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Telemetry Link Offline</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto font-medium">
               {error || "The intelligence engine failed to synchronize with your business data cluster."}
            </p>
         </div>
         <button 
           onClick={fetchData}
           className="px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all active:scale-95 shadow-xl"
         >
            Re-Synchronize Matrix
         </button>
      </div>
    );
  }

  const kpis = [
    { name: "Gross Revenue", value: stats.summary.totalRevenue, icon: DollarSign, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20", change: "+12.5%" },
    { name: "Daily Volume", value: stats.summary.todayRevenue, icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-900/20", change: "+18.2%" },
    { name: "Orders Ready", value: stats.summary.totalInvoices, icon: ShoppingBag, color: "text-indigo-600", bg: "bg-indigo-50 dark:bg-indigo-900/20", change: "+5.4%" },
    { name: "Safety Stock", value: stats.summary.lowStockCount, icon: Package, color: "text-rose-600", bg: "bg-rose-50 dark:bg-rose-900/20", change: stats.summary.lowStockCount > 5 ? "Critical" : "Stable" },
  ];

  const chartTextColor = theme === 'dark' ? '#64748b' : '#94a3b8';
  const chartGridColor = theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
      
      {/* Hero Welcome Section */}
      <div className="relative overflow-hidden bg-slate-900 dark:bg-slate-950 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-indigo-500/10">
         <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 blur-[100px] rounded-full -mr-40 -mt-40 animate-pulse" />
         <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-indigo-600/10 blur-[100px] rounded-full -ml-20 -mb-20" />
         
         <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
               <div className="flex items-center gap-2 mb-4">
                  <div className="px-3 py-1 rounded-full bg-white/10 border border-white/10 backdrop-blur-md flex items-center gap-2">
                     <Sparkles className="h-3 w-3 text-blue-400" />
                     <span className="text-[10px] font-black uppercase tracking-widest text-blue-200">Terminal Intelligence Active</span>
                  </div>
               </div>
               <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-none mb-4">
                  Welcome back, <span className="text-blue-400">{user?.name?.split(' ')[0] || 'Admin'}</span>
               </h1>
               <div className="flex items-center gap-4 text-slate-400 font-medium">
                  <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-sm">
                     <Calendar className="h-4 w-4" />
                     <span className="text-sm">{format(new Date(), "EEEE, MMMM do")}</span>
                  </div>
                  <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-sm">
                     <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" />
                     <span className="text-sm">Store Sync: v2.4.0</span>
                  </div>
               </div>
            </div>
            
            <div className="flex items-center gap-4">
               <Link href="/dashboard/pos" className="px-8 py-4 bg-white text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-50 transition-all active:scale-95 shadow-xl shadow-white/5">
                  Direct POS Portal
               </Link>
            </div>
         </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-slate-200/20 dark:hover:shadow-none transition-all duration-500 group">
            <div className="flex items-center justify-between mb-8">
              <div className={`h-14 w-14 ${stat.bg} rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 duration-500`}>
                <stat.icon className={`h-7 w-7 ${stat.color}`} />
              </div>
              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                  stat.name === "Safety Stock" && stats.summary.lowStockCount > 5
                  ? "bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-900"
                  : "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900"
              }`}>
                {stat.change}
                {stat.name !== "Safety Stock" && <ArrowUpRight className="h-3 w-3" />}
              </div>
            </div>
            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{stat.name}</p>
            <p className="text-3xl font-black text-slate-900 dark:text-white mt-1.5">
              {stat.name.includes("Revenue") || stat.name.includes("Volume") ? formatCurrency(stat.value) : stat.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Chart Section */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-10 shadow-sm overflow-hidden relative">
           <div className="flex items-center justify-between mb-10">
              <div>
                 <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Financial Trajectory</h2>
                 <p className="text-sm text-slate-400 font-medium mt-1">Net revenue flow over the last 30 days</p>
              </div>
              <div className="flex bg-slate-50 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-100 dark:border-slate-700">
                 <button className="px-5 py-2 rounded-xl bg-white dark:bg-slate-700 text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white shadow-sm">Daily</button>
                 <button className="px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400">Monthly</button>
              </div>
           </div>
           
           <div className="h-[400px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={stats.trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                       <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15}/>
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                       </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridColor} />
                    <XAxis 
                       dataKey="day" 
                       axisLine={false} 
                       tickLine={false} 
                       tick={{fontSize: 10, fontWeight: 'bold', fill: chartTextColor}} 
                       dy={15} 
                       interval={'preserveStartEnd'}
                    />
                    <YAxis 
                       axisLine={false} 
                       tickLine={false} 
                       tick={{fontSize: 10, fontWeight: 'bold', fill: chartTextColor}} 
                       tickFormatter={(v) => `₹${v/1000}k`} 
                       dx={-10}
                    />
                    <Tooltip 
                       contentStyle={{
                          borderRadius: '1.5rem', 
                          border: 'none', 
                          background: theme === 'dark' ? '#0f172a' : 'white',
                          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1)'
                       }}
                       cursor={{ stroke: '#2563eb', strokeWidth: 2, strokeDasharray: '4 4' }}
                    />
                    <Area 
                       type="monotone" 
                       dataKey="revenue" 
                       stroke="#2563eb" 
                       fillOpacity={1} 
                       fill="url(#colorRev)" 
                       strokeWidth={4}
                       animationDuration={2000}
                    />
                 </AreaChart>
              </ResponsiveContainer>
           </div>
        </div>

        {/* Smart Insights Panel */}
        <SmartInsightsPanel />
      </div>

      {/* Activity Table */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
             <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Recent Ledger</h2>
             <p className="text-sm text-slate-400 font-medium mt-1">Live feed of the latest transactions</p>
          </div>
          <Link href="/dashboard/sales/invoices" className="h-12 w-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-100 dark:border-slate-700 hover:bg-blue-600 hover:text-white transition-all group">
             <ArrowUpRight className="h-5 w-5 text-slate-400 group-hover:text-white transition-colors" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                <th className="px-10 py-6">Audit #</th>
                <th className="px-10 py-6">Customer Profile</th>
                <th className="px-10 py-6">Financial Volume</th>
                <th className="px-10 py-6">Verification</th>
                <th className="px-10 py-6 text-right">Context</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentInvoices.map((inv, i) => (
                <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors group">
                  <td className="px-10 py-8">
                    <p className="text-sm font-black text-slate-900 dark:text-white">{inv.invoiceNumber}</p>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">
                       Issued {inv.createdAt ? format(new Date(inv.createdAt), "hh:mm a") : "--"}
                    </p>
                  </td>
                  <td className="px-10 py-8">
                     <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-xs text-slate-400">
                           {inv.customer?.name?.charAt(0) || "W"}
                        </div>
                        <div>
                           <p className="text-sm font-black text-slate-700 dark:text-slate-200">{inv.customer?.name || "Walk-in Guest"}</p>
                           <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{inv.customer?.id ? "Registered Member" : "Guest Checkout"}</p>
                        </div>
                     </div>
                  </td>
                  <td className="px-10 py-8">
                     <p className="text-base font-black text-slate-900 dark:text-white">{formatCurrency(inv.totalAmount)}</p>
                  </td>
                  <td className="px-10 py-8">
                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                       inv.status === 'PAID' 
                       ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900' 
                       : 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-900'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-10 py-8 text-right">
                    <Link href={`/dashboard/sales/invoices/${inv.id}`} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors flex items-center justify-end gap-2 group-hover:translate-x-[-4px] transition-transform">
                       Examine <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-10 bg-slate-50/50 dark:bg-slate-800/30 text-center">
           <Link href="/dashboard/sales/invoices" className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-blue-600 transition-all">
              Comprehensive Operations Analytics
           </Link>
        </div>
      </div>
    </div>
  );
}
