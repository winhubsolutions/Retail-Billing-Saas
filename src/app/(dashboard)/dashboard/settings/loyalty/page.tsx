"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  Gift, 
  Settings, 
  ShieldCheck, 
  Save, 
  Loader2
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface LoyaltyConfig {
  pointsPerRupee: number;
  rupeePerPoint: number;
  minRedeemPts: number;
  maxRedeemType: string;
  maxRedeemVal: number;
}

export default function LoyaltySettingsPage() {
  const [config, setConfig] = useState<LoyaltyConfig>({
    pointsPerRupee: 10,
    rupeePerPoint: 0.1,
    minRedeemPts: 100,
    maxRedeemType: "PERCENTAGE",
    maxRedeemVal: 50
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await axios.get("/api/loyalty/config");
      setConfig(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load loyalty intelligence");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await axios.post("/api/loyalty/config", config);
      toast.success("Loyalty matrix synchronized successfully");
    } catch (err) {
      console.error(err);
      toast.error("Optimization failed. Neural sync decoupled.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Synchronizing Rewards Vault...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-20 max-w-6xl mx-auto px-4 animate-in fade-in duration-700">
      <PageHeader 
        title="Loyalty Rewards Matrix" 
        description="Configure neural incentives and retention protocols for your customer base."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          
          {/* Core Configuration */}
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-10 shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[50px] rounded-full -mr-16 -mt-16" />
             
             <div className="flex items-center gap-6 mb-12">
                <div className="h-14 w-14 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center">
                   <Settings className="h-7 w-7 text-blue-600" />
                </div>
                <div>
                   <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Accrual Logic</h3>
                   <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Define how capital converts to loyalty points</p>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Earning Vector (₹ Spent : 1 Point)</label>
                   <div className="relative group">
                      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-black">₹</div>
                      <input 
                        type="number"
                        value={config.pointsPerRupee}
                        onChange={e => setConfig({...config, pointsPerRupee: Number(e.target.value)})}
                        className="w-full pl-10 pr-6 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-sm font-black text-slate-900 dark:text-white focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                      />
                   </div>
                   <p className="text-[10px] text-slate-400 font-bold px-1 italic">Customer earns 1 point for every ₹{config.pointsPerRupee} allocated.</p>
                </div>

                <div className="space-y-4">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Redemption Weight (1 Point : ₹ Value)</label>
                   <div className="relative group">
                      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-black">₹</div>
                      <input 
                        type="number"
                        step="0.01"
                        value={config.rupeePerPoint}
                        onChange={e => setConfig({...config, rupeePerPoint: Number(e.target.value)})}
                        className="w-full pl-10 pr-6 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-sm font-black text-slate-900 dark:text-white focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                      />
                   </div>
                   <p className="text-[10px] text-slate-400 font-bold px-1 italic">Each point is worth ₹{config.rupeePerPoint} in commercial credit.</p>
                </div>
             </div>
          </div>

          {/* Boundaries & Safeguards */}
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-10 shadow-sm relative overflow-hidden">
             <div className="flex items-center gap-6 mb-12">
                <div className="h-14 w-14 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center">
                   <ShieldCheck className="h-7 w-7 text-emerald-600" />
                </div>
                <div>
                   <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Redemption Protocol</h3>
                   <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Configure attrition limits and safety thresholds</p>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Activation Threshold (Min Pts)</label>
                   <input 
                     type="number"
                     value={config.minRedeemPts}
                     onChange={e => setConfig({...config, minRedeemPts: Number(e.target.value)})}
                     className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-sm font-black text-slate-900 dark:text-white focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                   />
                </div>

                <div className="space-y-4">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Maximum Propagation Cap</label>
                   <div className="flex bg-slate-50 dark:bg-slate-800 p-2 rounded-2xl gap-2">
                       <button 
                        onClick={() => setConfig({...config, maxRedeemType: "PERCENTAGE"})}
                        className={cn("flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", config.maxRedeemType === 'PERCENTAGE' ? "bg-white dark:bg-slate-700 text-blue-600 shadow-sm" : "text-slate-400")}
                       >Percentage</button>
                       <button 
                        onClick={() => setConfig({...config, maxRedeemType: "AMOUNT"})}
                        className={cn("flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", config.maxRedeemType === 'AMOUNT' ? "bg-white dark:bg-slate-700 text-blue-600 shadow-sm" : "text-slate-400")}
                       >Flat Amount</button>
                   </div>
                   <div className="relative group">
                      <input 
                        type="number"
                        value={config.maxRedeemVal}
                        onChange={e => setConfig({...config, maxRedeemVal: Number(e.target.value)})}
                        className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-sm font-black text-slate-900 dark:text-white focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                        placeholder={config.maxRedeemType === 'PERCENTAGE' ? "Max % off" : "Max ₹ off"}
                      />
                      <div className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 font-black text-xs">
                         {config.maxRedeemType === 'PERCENTAGE' ? "%" : "MAX ₹"}
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>

        {/* Intelligence Sidebar */}
        <div className="lg:col-span-4 space-y-8">
           <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[40px] rounded-full -mr-16 -mt-16 group-hover:scale-125 transition-transform" />
              <Gift className="h-10 w-10 text-blue-400 mb-8" />
              <h4 className="text-xl font-black tracking-tight mb-4">Reward Tiering</h4>
              <p className="text-xs text-slate-400 font-medium leading-relaxed mb-10">Neural tiers are automatically computed based on aggregate loyalty accumulation.</p>
              
              <div className="space-y-6">
                 {[
                   { tier: "Platinum", pts: "5,000+", color: "text-blue-200" },
                   { tier: "Gold", pts: "2,000+", color: "text-amber-400" },
                   { tier: "Silver", pts: "500+", color: "text-slate-400" },
                   { tier: "Bronze", pts: "Default", color: "text-orange-400" }
                 ].map((t, i) => (
                   <div key={i} className="flex justify-between items-center py-3 border-b border-white/5">
                      <span className={cn("text-[10px] font-black uppercase tracking-[0.2em]", t.color)}>{t.tier}</span>
                      <span className="text-[10px] font-black text-white/50">{t.pts}</span>
                   </div>
                 ))}
              </div>
           </div>

           <button 
             onClick={handleSave}
             disabled={saving}
             className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-2xl py-6 font-black text-xs uppercase tracking-[0.3em] flex items-center justify-center gap-4 transition-all active:scale-[0.98] shadow-2xl shadow-blue-500/20"
           >
             {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : (
               <>
                 <Save className="h-5 w-5" />
                 Sync Configuration
               </>
             )}
           </button>
        </div>
      </div>
    </div>
  );
}
