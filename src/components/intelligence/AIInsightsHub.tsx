"use client";

import { useState, useEffect } from "react";
import { 
  Sparkles, 
  ArrowUpRight, 
  AlertTriangle, 
  TrendingUp, 
  Target, 
  BrainCircuit, 
  ChevronRight,
  RefreshCw,
  Globe
} from "lucide-react";
import axios from "axios";
import { useTranslation } from "@/context/LanguageContext";
import { toast } from "sonner";

interface Insight {
  type: string;
  title: string;
  description: string;
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  productId?: string;
  data?: unknown;
}

export const AIInsightsHub = () => {
  const { language } = useTranslation();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/ai-insights");
      setInsights(res.data.insights || []);
    } catch {
      console.error("Failed to load AI insights");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchInsights();
    setIsRefreshing(false);
    toast.success("AI insights updated!");
  };

  // Simple pseudo-translator
  const getLocalizedDescription = (insight: Insight) => {
    const data = insight.data as { profit?: number; rev?: number; exp?: number };
    if (language === "te" && insight.type === "PROFIT_SUMMARY") {
      return `ఈ నెల మీ నికర లాభం సుమారు ₹${data?.profit?.toLocaleString()}. మీ రాబడి ₹${data?.rev?.toLocaleString()} మరియు ఖర్చులు ₹${data?.exp?.toLocaleString()}.`;
    }
    if (language === "hi" && insight.type === "PROFIT_SUMMARY") {
      return `इस महीने आपका अनुमानित शुद्ध लाभ ₹${data?.profit?.toLocaleString()} है। आपका राजस्व ₹${data?.rev?.toLocaleString()} और खर्च ₹${data?.exp?.toLocaleString()} है।`;
    }
    return insight.description;
  };

  if (loading) {
     return (
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-8 flex flex-col items-center justify-center space-y-4 h-64">
            <BrainCircuit className="h-10 w-10 text-blue-500 animate-bounce" />
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest animate-pulse">Running Neural Optimization...</p>
        </div>
     );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 overflow-hidden relative group shadow-sm">
      {/* Top Right Accent */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 dark:bg-blue-400/5 rounded-bl-[4rem] transition-transform group-hover:scale-110 pointer-events-none" />

      <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between relative bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center border border-slate-100 dark:border-slate-700 shadow-sm transition-transform group-hover:scale-110">
             <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="font-black text-xl text-slate-900 dark:text-white uppercase tracking-tight">AI Insights Hub</h3>
            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] leading-none mt-1">Matrix Audit Engine</p>
          </div>
        </div>
        <button 
           onClick={handleRefresh}
           disabled={isRefreshing}
           className="h-10 w-10 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl flex items-center justify-center transition-all bg-white dark:bg-slate-900"
        >
           <RefreshCw className={`h-4 w-4 text-slate-400 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="p-8 space-y-4">
        {insights.length > 0 ? (
          insights.map((insight, i) => (
            <div 
              key={i} 
              className="flex gap-6 p-6 rounded-[2rem] border border-slate-50 dark:border-slate-800/50 hover:border-blue-100 dark:hover:border-blue-900 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-all cursor-pointer relative group/item overflow-hidden"
            >
               {/* Internal Card Accent */}
               <div className="absolute top-0 right-0 w-12 h-12 bg-blue-500/5 rounded-bl-[2rem] -mr-2 -mt-2 opacity-0 group-hover/item:opacity-100 transition-opacity" />

               <div className={`h-12 w-12 shrink-0 rounded-[1.25rem] flex items-center justify-center border transition-all ${
                  insight.type === 'REORDER_SUGGESTION' ? 'bg-white dark:bg-slate-800 border-amber-100 dark:border-amber-900/50 shadow-sm shadow-amber-500/10' : 
                  insight.type === 'FAST_MOVING_ITEM' ? 'bg-white dark:bg-slate-800 border-emerald-100 dark:border-emerald-900/50 shadow-sm shadow-emerald-500/10' : 
                  'bg-white dark:bg-slate-800 border-blue-100 dark:border-blue-900/50 shadow-sm shadow-blue-500/10'
               }`}>
                  {insight.type === 'REORDER_SUGGESTION' ? <AlertTriangle className="h-5 w-5 text-amber-500" /> : 
                   insight.type === 'FAST_MOVING_ITEM' ? <TrendingUp className="h-5 w-5 text-emerald-500" /> : 
                   <Target className="h-5 w-5 text-blue-500" />}
               </div>

               <div className="space-y-2 flex-1 relative">
                  <div className="flex items-center gap-3">
                     <h4 className="font-black text-sm text-slate-900 dark:text-white uppercase tracking-tight">{language === 'en' ? insight.title : 'AI అలెర్ట్/अलर्ट'}</h4>
                     <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border ${
                       insight.priority === 'CRITICAL' ? 'text-rose-500 border-rose-100 dark:border-rose-900 bg-rose-50 dark:bg-rose-900/20' : 
                       'text-blue-500 border-blue-100 dark:border-blue-900 bg-blue-50 dark:bg-blue-900/20'
                     }`}>
                        {insight.priority}
                     </span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
                     {getLocalizedDescription(insight)}
                  </p>
                  
                  <div className="flex items-center gap-2 pt-2 opacity-0 group-hover/item:opacity-100 transition-all translate-y-2 group-hover/item:translate-y-0 text-blue-600 dark:text-blue-400">
                     <span className="text-[9px] font-black uppercase tracking-widest">Execute Plan</span>
                     <ArrowUpRight className="h-3 w-3" />
                  </div>
               </div>

               <div className="absolute right-6 top-1/2 -translate-y-1/2 transition-all group-hover/item:translate-x-1">
                  <ChevronRight className="h-5 w-5 text-slate-200 dark:text-slate-700 group-hover:text-blue-200" />
               </div>
            </div>
          ))
        ) : (
          <div className="py-20 text-center space-y-4">
             <div className="h-16 w-16 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mx-auto border border-slate-100 dark:border-slate-800">
                <BrainCircuit className="h-8 w-8 text-slate-200 dark:text-slate-700 animate-pulse" />
             </div>
             <p className="text-[10px] font-black uppercase text-slate-300 dark:text-slate-600 tracking-[0.2em]">Matrix Optimization in progress...</p>
          </div>
        )}

        <div className="pt-4">
           <div className="bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl p-5 flex items-center justify-between border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-4">
                 <div className="h-9 w-9 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center border border-slate-100 dark:border-slate-700">
                    <Globe className="h-4 w-4 text-slate-400" />
                 </div>
                 <div>
                    <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-tight">Linguistic Neural Interface</p>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Translation protocols active</p>
                 </div>
              </div>
              <button className="h-8 w-8 hover:bg-white dark:hover:bg-slate-800 rounded-lg flex items-center justify-center border border-transparent hover:border-slate-100 dark:hover:border-slate-700 transition-all group">
                <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-blue-500" />
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
