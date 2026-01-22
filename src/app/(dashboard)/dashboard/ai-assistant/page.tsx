"use client";

import { useState, useRef, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { Bot, Send, Sparkles, Zap, Shield, Target, Loader2, User, Mic } from "lucide-react";
import { cn } from "@/lib/utils";
import axios from "axios";
import { toast } from "sonner";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export default function BusinessOraclePage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "I am the Business Oracle. My neural pathways are synchronized with your enterprise data. I can decrypt your commercial trajectory, analyze warehouse attrition, or scan for regulatory anomalies. What shall we investigate?",
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognition = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognition.current = new SpeechRecognition();
      if (recognition.current) {
        recognition.current.continuous = false;
        recognition.current.interimResults = false;
        recognition.current.lang = 'en-US';

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          setIsListening(false);
          toast.success("Command captured!");
        };

        recognition.current.onerror = () => {
          setIsListening(false);
          toast.error("Voice capture failed");
        };

        recognition.current.onend = () => {
          setIsListening(false);
        };
      }
    }
  }, []);

  const toggleListening = () => {
    if (!recognition.current) {
      toast.error("Speech recognition not supported in this browser");
      return;
    }
    if (isListening) {
      recognition.current.stop();
    } else {
      recognition.current.start();
      setIsListening(true);
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await axios.post("/api/ai/chat", {
        messages: [...messages, userMessage]
      });
      
      setMessages(prev => [...prev, response.data]);
    } catch {
       setMessages(prev => [...prev, {
         role: "assistant",
         content: "Data downlink failure. The intelligence engine is temporarily decoupled from the core matrix. Please re-synchronize.",
         timestamp: new Date().toISOString()
       }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 max-w-5xl mx-auto px-4 pb-20">
      <PageHeader 
        title="Business Oracle" 
        description="High-fidelity AI companion for predictive enterprise intelligence and forensic analysis."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[70vh]">
         {/* Interaction Matrix */}
         <div className="lg:col-span-8 flex flex-col bg-slate-900 border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl relative">
            <div className="absolute inset-0 bg-blue-500/5 pointer-events-none" />
            
            {/* Terminal Header */}
            <div className="px-10 py-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02] backdrop-blur-xl shrink-0">
               <div className="flex items-center gap-4">
                  <div className="h-3 w-3 rounded-full bg-blue-500 animate-pulse shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
                  <span className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Oracle Active Node</span>
               </div>
               <div className="flex gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-white/20" />
                  <div className="h-1.5 w-1.5 rounded-full bg-white/20" />
                  <div className="h-1.5 w-1.5 rounded-full bg-white/20" />
               </div>
            </div>

            {/* Neural Pathways (Chat Area) */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-10 space-y-8 scroll-smooth custom-scrollbar"
            >
               {messages.map((msg, i) => (
                  <div key={i} className={cn(
                    "flex gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500",
                    msg.role === 'user' ? "flex-row-reverse" : ""
                  )}>
                     <div className={cn(
                        "h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg",
                        msg.role === 'assistant' 
                          ? "bg-blue-600 text-white shadow-blue-500/20" 
                          : "bg-white/10 text-slate-400 border border-white/5"
                     )}>
                        {msg.role === 'assistant' ? <Bot className="h-6 w-6" /> : <User className="h-6 w-6" />}
                     </div>
                     <div className={cn(
                        "max-w-[80%] space-y-2",
                        msg.role === 'user' ? "text-right" : ""
                     )}>
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                           {msg.role === 'assistant' ? "Intelligence Engine" : "Authorized Operator"} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        <div className={cn(
                           "p-6 rounded-[2rem] text-sm leading-relaxed",
                           msg.role === 'assistant'
                             ? "bg-white/5 text-slate-200 border border-white/5"
                             : "bg-blue-600 text-white font-medium"
                        )}>
                           {msg.content}
                        </div>
                     </div>
                  </div>
               ))}
               {isLoading && (
                  <div className="flex gap-6">
                     <div className="h-12 w-12 rounded-2xl bg-blue-600 flex items-center justify-center shrink-0">
                        <Loader2 className="h-5 w-5 text-white animate-spin" />
                     </div>
                     <div className="space-y-2">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Intelligence Engine • Processing</p>
                        <div className="bg-white/5 p-6 rounded-[2rem] border border-white/5 flex gap-1.5">
                           <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-bounce" />
                           <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-bounce delay-150" />
                           <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-bounce delay-300" />
                        </div>
                     </div>
                  </div>
               )}
            </div>

            {/* Input Vector */}
            <div className="p-8 bg-white/[0.02] border-t border-white/5 shrink-0">
                <div className="relative group flex gap-3">
                   <div className="relative flex-1">
                      <input 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder={isListening ? "Listening to Operator..." : "Enter command or speak..."}
                        className={cn(
                          "w-full bg-white/5 border border-white/10 h-16 rounded-2xl px-10 text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all text-ellipsis pr-20",
                          isListening && "border-blue-500/50 ring-4 ring-blue-500/10 placeholder:text-blue-400/50"
                        )}
                      />
                      <button 
                        onClick={handleSend}
                        disabled={isLoading || !input.trim()}
                        className="absolute right-2 top-2 bottom-2 px-6 bg-blue-600 text-white rounded-xl flex items-center justify-center hover:bg-blue-500 transition-all active:scale-95 disabled:opacity-50"
                      >
                         <Send className="h-4 w-4" />
                      </button>
                   </div>
                   
                   <button 
                     onClick={toggleListening}
                     className={cn(
                       "h-16 w-16 rounded-2xl border flex items-center justify-center transition-all active:scale-95 relative overflow-hidden shrink-0",
                       isListening 
                        ? "bg-rose-500/20 border-rose-500/50 text-rose-500" 
                        : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10"
                     )}
                   >
                      {isListening && (
                        <div className="absolute inset-0 bg-rose-500/20 animate-ping rounded-full scale-50" />
                      )}
                      {isListening ? <Mic className="h-6 w-6 relative z-10 animate-pulse" /> : <Mic className="h-6 w-6 relative z-10" />}
                   </button>
                </div>
               <p className="mt-4 text-[9px] text-center text-slate-500 font-bold uppercase tracking-[0.2em] opacity-40">Matrix AI Model v4.1 • Secure Enclave Active</p>
            </div>
         </div>

         {/* Context Sidebar */}
         <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] p-8 shadow-sm">
               <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-8">System Telemetry</h3>
               <div className="space-y-6">
                  {[
                    { label: "Neural Load", val: "14%", icon: Zap, color: "blue" },
                    { label: "Matrix Sync", val: "Nominal", icon: Shield, color: "emerald" },
                    { label: "Data Fidelity", val: "99.9%", icon: Target, color: "purple" },
                    { label: "Active Threads", val: "Active", icon: Sparkles, color: "amber" }
                  ].map((stat, i) => (
                    <div key={i} className="flex items-center justify-between">
                       <div className="flex items-center gap-3">
                          <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center", `bg-${stat.color}-50 dark:bg-${stat.color}-900/10`)}>
                             <stat.icon className={cn("h-4 w-4", `text-${stat.color}-500`)} />
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-400">{stat.label}</span>
                       </div>
                       <span className="text-[10px] font-black text-slate-900 dark:text-white">{stat.val}</span>
                    </div>
                  ))}
               </div>
            </div>

            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[50px] rounded-full" />
               <h3 className="relative z-10 text-[10px] font-black uppercase tracking-[0.3em] text-blue-400 mb-6 font-bold">Recommended Prompts</h3>
               <div className="relative z-10 space-y-3">
                  {[
                    "How is my business doing?",
                    "Analyze warehouse attrition",
                    "Add expense 100 for Tea",
                    "Record 500 for Electricity",
                    "Predictive month-end revenue"
                  ].map((q, i) => (
                    <button 
                      key={i}
                      onClick={() => setInput(q)}
                      className="w-full text-left p-4 rounded-2xl bg-white/5 border border-white/5 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                    >
                       {q}
                    </button>
                  ))}
               </div>
            </div>

            <div className="p-8 border border-blue-500/20 bg-blue-500/5 rounded-[2.5rem] relative group cursor-pointer overflow-hidden">
                <div className="absolute inset-0 bg-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <div className="relative z-10">
                   <h4 className="font-black text-[11px] uppercase tracking-widest text-blue-400 group-hover:text-white mb-2 transition-colors">Neural Upgrade</h4>
                   <p className="text-[9px] font-bold text-slate-500 group-hover:text-blue-100 uppercase tracking-tighter leading-relaxed transition-colors">Connect GPT-4 or Claude 3.5 for advanced autonomous decision making.</p>
                </div>
            </div>
         </div>
      </div>
    </div>
  );
}
