"use client";

import { useState, useEffect } from "react";
import { 
  TrendingUp, 
  BarChart3, 
  PieChart, 
  Target, 
  ArrowUpRight, 
  ArrowDownRight,
  Zap,
  Activity,
  Award
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { formatCurrency } from "@/lib/utils";
import axios from "axios";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart as RePieChart,
  Pie,
} from "recharts";
import { useTheme } from "@/context/ThemeContext";

interface AnalyticsData {
  salesTrend: { date: string; revenue: number }[];
  hourlySales: { hour: string; total: number }[];
  categoryPerformance: { name: string; value: number; count: number }[];
  metrics: {
    currentMonthRevenue: number;
    lastMonthRevenue: number;
    monthlyGrowth: string;
  };
}

const COLORS = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444"];

export default function AnalyticsPage() {
  const { theme } = useTheme();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await axios.get("/api/analytics/detailed");
        setData(res.data);
      } catch (err) {
        console.error("Failed to fetch analytics:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-8 animate-pulse p-4">
        <div className="h-20 bg-slate-100 dark:bg-slate-800 rounded-2xl w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-40 bg-slate-100 dark:bg-slate-800 rounded-3xl" />
          <div className="h-40 bg-slate-100 dark:bg-slate-800 rounded-3xl" />
          <div className="h-40 bg-slate-100 dark:bg-slate-800 rounded-3xl" />
        </div>
        <div className="h-[400px] bg-slate-100 dark:bg-slate-800 rounded-[2.5rem]" />
      </div>
    );
  }

  const isGrowthPositive = parseFloat(data.metrics.monthlyGrowth) >= 0;
  const chartTextColor = theme === 'dark' ? '#64748b' : '#94a3b8';
  const chartGridColor = theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';

  return (
    <div className="space-y-10 pb-20 animate-in fade-in slide-in-from-bottom-2 duration-700 max-w-7xl mx-auto px-4">
      <PageHeader 
        title="Executive Performance Intelligence" 
        description="High-fidelity analytics across your cross-functional enterprise operations"
      />

      {/* Top Level Growth Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full -mr-16 -mt-16" />
            <div className="relative z-10">
               <div className="flex items-center justify-between mb-6">
                  <div className="h-12 w-12 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
                     <TrendingUp className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${isGrowthPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                     {isGrowthPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                     {Math.abs(parseFloat(data.metrics.monthlyGrowth))}%
                  </div>
               </div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">30-Day Growth Vector</p>
               <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{formatCurrency(data.metrics.currentMonthRevenue)}</h3>
            </div>
         </div>

         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 relative overflow-hidden group">
             <div className="relative z-10">
               <div className="flex items-center justify-between mb-6">
                  <div className="h-12 w-12 bg-purple-50 dark:bg-purple-900/20 rounded-xl flex items-center justify-center">
                     <Target className="h-6 w-6 text-purple-600" />
                  </div>
               </div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Historical Baseline</p>
               <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{formatCurrency(data.metrics.lastMonthRevenue)}</h3>
            </div>
         </div>

         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 relative overflow-hidden group">
             <div className="relative z-10">
               <div className="flex items-center justify-between mb-6">
                  <div className="h-12 w-12 bg-amber-50 dark:bg-amber-900/20 rounded-xl flex items-center justify-center">
                     <Zap className="h-6 w-6 text-amber-600" />
                  </div>
               </div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Operational Efficiency</p>
               <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">98.4%</h3>
            </div>
         </div>
      </div>

      {/* Main Revenue Trajectory Chart */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-10 shadow-sm relative overflow-hidden">
         <div className="flex items-center justify-between mb-10">
            <div>
               <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Financial Trajectory</h2>
               <p className="text-sm text-slate-400 font-medium">Monthly revenue propagation across 30 active cycles</p>
            </div>
            <div className="h-12 w-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center">
               <Activity className="h-5 w-5 text-blue-500" />
            </div>
         </div>
         <div className="h-[450px] w-full">
            <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={data.salesTrend}>
                  <defs>
                     <linearGradient id="colorRevDetailed" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                     </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridColor} />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 9, fontWeight: 'bold', fill: chartTextColor}}
                    dy={15}
                    interval={2}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 9, fontWeight: 'bold', fill: chartTextColor}}
                    tickFormatter={(v) => `₹${v/1000}k`}
                    dx={-10}
                  />
                  <Tooltip 
                     contentStyle={{
                        borderRadius: '2rem',
                        border: 'none',
                        background: theme === 'dark' ? '#0f172a' : 'white',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.2)',
                        padding: '20px'
                     }}
                     itemStyle={{ fontWeight: 'black', fontSize: '12px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#3b82f6" 
                    strokeWidth={4} 
                    fillOpacity={1} 
                    fill="url(#colorRevDetailed)" 
                    animationDuration={2500}
                  />
               </AreaChart>
            </ResponsiveContainer>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
         {/* Hourly Sales Density */}
         <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-10 relative overflow-hidden">
             <div className="flex items-center justify-between mb-10">
               <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Velocity Heatmap</h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Today&apos;s hourly transaction load</p>
               </div>
               <div className="h-10 w-10 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl flex items-center justify-center">
                  <BarChart3 className="h-5 w-5 text-emerald-600" />
               </div>
            </div>
            <div className="h-[350px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.hourlySales}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridColor} />
                     <XAxis 
                        dataKey="hour" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fontSize: 8, fontWeight: 'black', fill: chartTextColor}}
                        interval={2}
                     />
                     <YAxis hide />
                     <Tooltip 
                        contentStyle={{ borderRadius: '1.5rem', border: 'none', background: theme === 'dark' ? '#0f172a' : 'white' }}
                        cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                     />
                     <Bar dataKey="total" fill="#3b82f6" radius={[6, 6, 0, 0]} animationDuration={1500} barSize={20}>
                        {data.hourlySales.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={entry.total > 0 ? '#3b82f6' : '#e2e8f0'} fillOpacity={entry.total > 0 ? 1 : 0.2} />
                        ))}
                     </Bar>
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>

         {/* Category Distribution */}
         <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-10 relative overflow-hidden">
            <div className="flex items-center justify-between mb-10">
               <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Segment Allocation</h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Revenue share across product categories</p>
               </div>
               <div className="h-10 w-10 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl flex items-center justify-center">
                  <PieChart className="h-5 w-5 text-indigo-600" />
               </div>
            </div>
            <div className="h-[350px] w-full flex items-center justify-between">
               <div className="w-1/2 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                     <RePieChart>
                        <Pie
                           data={data.categoryPerformance}
                           cx="50%"
                           cy="50%"
                           innerRadius={60}
                           outerRadius={100}
                           paddingAngle={8}
                           dataKey="value"
                        >
                           {data.categoryPerformance.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="transparent" />
                           ))}
                        </Pie>
                        <Tooltip />
                     </RePieChart>
                  </ResponsiveContainer>
               </div>
               <div className="w-1/2 space-y-4 pr-6">
                  {data.categoryPerformance.map((cat, i) => (
                     <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                           <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                           <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-400">{cat.name}</span>
                        </div>
                        <span className="text-[10px] font-black text-slate-900 dark:text-white">{formatCurrency(cat.value)}</span>
                     </div>
                  ))}
               </div>
            </div>
         </div>
      </div>

      {/* Top Performing Agents Section */}
      <div className="bg-slate-900 dark:bg-slate-950 rounded-[3rem] p-12 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-[100px] rounded-full" />
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
             <div className="h-24 w-24 bg-blue-500 rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-blue-500/20">
                <Award className="h-12 w-12 text-white" />
             </div>
             <div className="flex-1 text-center md:text-left">
                <h2 className="text-3xl font-black tracking-tight mb-2">Performance Milestone Reached</h2>
                <p className="text-slate-400 text-sm font-medium">Your enterprise throughput has increased by {data.metrics.monthlyGrowth}% this cycle. Intelligence systems suggest increasing stock in the <span className="text-blue-400 font-bold">{data.categoryPerformance[0]?.name || 'primary'}</span> segment to maximize ROI.</p>
             </div>
             <button className="px-10 py-5 bg-white text-slate-900 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-white/5 hover:scale-105 transition-transform">
                Explore Full Audit
             </button>
          </div>
      </div>
    </div>
  );
}
