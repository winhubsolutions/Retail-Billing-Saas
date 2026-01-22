"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { Bot, Cpu, Key, Globe, CheckCircle2, Shield, Zap, Info, Loader2, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import axios from "axios";
import { toast } from "sonner";

export default function AISettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    provider: "GEMINI",
    model: "",
    apiKey: "",
    baseUrl: "",
    isActive: true
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await axios.get("/api/ai/settings");
      setSettings(res.data);
    } catch {
      toast.error("Failed to load AI settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await axios.post("/api/ai/settings", settings);
      toast.success("AI Matrix re-synchronized successfully");
    } catch {
      toast.error("Failed to update AI configuration");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  const providers = [
    { id: "GEMINI", name: "Google Gemini", icon: Zap, color: "blue", desc: "Native Google intelligence with built-in tool support." },
    { id: "GROQ", name: "Groq (Llama 3)", icon: Cpu, color: "emerald", desc: "Ultra-fast open-source intelligence running on LPU hardware." },
    { id: "OPENAI", name: "OpenAI", icon: Globe, color: "purple", desc: "Industry standard GPT models for high-fidelity reasoning." },
    { id: "OLLAMA", name: "Ollama (Self-Hosted)", icon: Shield, color: "amber", desc: "Private, local AI server running within your own enclave." }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto px-4 pb-20">
      <PageHeader 
        title="AI Intelligence Enclave" 
        description="Configure the neural pathways of your Business Oracle. Switch between proprietary and open-source intelligence nodes."
      />

      <div className="grid grid-cols-1 gap-8">
        {/* Provider Selection */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-10 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[100px] rounded-full -mr-32 -mt-32" />
          
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-8 flex items-center gap-2">
            <Bot className="h-3 w-3" /> Select Neural Core
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {providers.map((p) => (
              <button
                key={p.id}
                onClick={() => setSettings({ ...settings, provider: p.id })}
                className={cn(
                  "p-6 rounded-3xl border text-left transition-all relative group",
                  settings.provider === p.id 
                    ? p.color === 'blue' ? "border-blue-500/50 bg-blue-50/30 dark:bg-blue-500/5" :
                      p.color === 'emerald' ? "border-emerald-500/50 bg-emerald-50/30 dark:bg-emerald-500/5" :
                      p.color === 'purple' ? "border-purple-500/50 bg-purple-50/30 dark:bg-purple-500/5" :
                      "border-amber-500/50 bg-amber-50/30 dark:bg-amber-500/5"
                    : "border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-white"
                )}
              >
                {settings.provider === p.id && (
                  <CheckCircle2 className={cn("absolute top-6 right-6 h-5 w-5", `text-${p.color}-500`)} />
                )}
                <div className={cn(
                  "h-12 w-12 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110",
                  p.color === 'blue' ? "bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400" :
                  p.color === 'emerald' ? "bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400" :
                  p.color === 'purple' ? "bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400" :
                  "bg-amber-100 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400"
                )}>
                  <p.icon className="h-6 w-6" />
                </div>
                <h4 className="font-black text-sm text-slate-900 dark:text-white mb-2">{p.name}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">{p.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Configuration Matrix */}
        <div className="bg-slate-900 border border-white/5 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden">
           <div className="absolute inset-0 bg-blue-500/[0.02] pointer-events-none" />
           
           <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400/50 mb-8 flex items-center gap-2 relative z-10">
              <Key className="h-3 w-3" /> Telemetry Configuration
           </h3>

           <div className="space-y-6 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Access Vector (API Key)</label>
                  <div className="relative group">
                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600 group-focus-within:text-blue-500 transition-colors" />
                    <input 
                      type="password"
                      value={settings.apiKey}
                      onChange={(e) => setSettings({...settings, apiKey: e.target.value})}
                      placeholder="Enter API Key or token..."
                      className="w-full bg-white/5 border border-white/10 h-14 rounded-2xl pl-12 pr-6 text-white text-sm focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Intelligence Model ID</label>
                  <div className="relative group">
                    <Zap className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600 group-focus-within:text-blue-500 transition-colors" />
                    <input 
                      value={settings.model}
                      onChange={(e) => setSettings({...settings, model: e.target.value})}
                      placeholder={settings.provider === "OLLAMA" ? "llama3.1:8b" : settings.provider === "GROQ" ? "llama-3.3-70b-versatile" : settings.provider === "GEMINI" ? "gemini-1.5-flash" : "gpt-4o"}
                      className="w-full bg-white/5 border border-white/10 h-14 rounded-2xl pl-12 pr-6 text-white text-sm focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all"
                    />
                  </div>
                </div>
              </div>

              {(settings.provider === "OLLAMA" || settings.provider === "GROQ" || settings.provider === "OPENAI") && (
                <div className="space-y-2 animate-in slide-in-from-top-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Server Base URL</label>
                  <div className="relative group">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600 group-focus-within:text-blue-500 transition-colors" />
                    <input 
                      value={settings.baseUrl}
                      onChange={(e) => setSettings({...settings, baseUrl: e.target.value})}
                      placeholder={settings.provider === "OLLAMA" ? "http://localhost:11434" : "https://api.groq.com/openai/v1"}
                      className="w-full bg-white/5 border border-white/10 h-14 rounded-2xl pl-12 pr-6 text-white text-sm focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all"
                    />
                  </div>
                </div>
              )}

              <div className="p-6 rounded-3xl bg-blue-500/5 border border-blue-500/10 flex gap-4 mt-4">
                 <Info className="h-5 w-5 text-blue-400 shrink-0" />
                  <p className="text-[10px] text-slate-400 font-medium leading-relaxed uppercase tracking-wider">
                    Operational Note: Tool execution (like adding expenses) is fully optimized for Gemini, Groq, OpenAI, and Ollama (0.3.0+). The AI Oracle is directly connected to your business ledger.
                  </p>
              </div>
           </div>

           <div className="mt-10 flex justify-between items-center">
              <div className="flex gap-4">
                <button 
                  onClick={async () => {
                    try {
                      const res = await axios.post("/api/ai/test-connection", settings);
                      if (res.data.success) {
                        toast.success(res.data.message || "Connection successful");
                      } else {
                        toast.error(res.data.error || "Connection failed");
                      }
                    } catch {
                      toast.error("Telemetry link failed to establish.");
                    }
                  }}
                  className="px-6 h-14 border border-blue-500/30 text-blue-400 rounded-2xl font-black text-xs uppercase tracking-[0.2em] flex items-center gap-3 transition-all hover:bg-blue-500/10 active:scale-95"
                >
                  <Zap className="h-4 w-4" />
                  Test Connection
                </button>
              </div>

              <button 
                onClick={handleSave}
                disabled={saving}
                className="px-10 h-14 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] flex items-center gap-3 transition-all active:scale-95 shadow-[0_0_30px_rgba(37,99,235,0.3)] disabled:opacity-50"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Re-Synchronize Matrix
              </button>
           </div>

        </div>
      </div>
    </div>
  );
}
