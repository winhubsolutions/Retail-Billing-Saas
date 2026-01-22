"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Bot, X, Send, Sparkles, Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "@/context/StoreContext";
import { toast } from "sonner";

interface Message {
  role: "user" | "assistant";
  content: string;
}

// Speech Recognition Types
interface SpeechRecognitionEvent extends Event {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
}

export function AIAgent() {
  const { activeStore } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Neural uplink established. I am the Aura Business Oracle. Forensic scan of the enterprise is complete. You can access the Command Matrix with ⌘K or speak to me directly here. Ask me about your commercial trajectory." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);

  const speak = useCallback((text: string) => {
    if (!isAudioEnabled || typeof window === "undefined") return;
    
    // Stop any current speech
    window.speechSynthesis.cancel();

    // Clean text from markdown/HTML for better speech
    const cleanText = text.replace(/<[^>]*>?/gm, '').replace(/\*\*(.*?)\*\*/g, '$1');
    
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  }, [isAudioEnabled]);

  const handleSubmit = useCallback(async (e?: React.FormEvent, overrideInput?: string) => {
    e?.preventDefault();
    const finalInput = overrideInput || input;
    if (!finalInput.trim() || loading) return;

    const userMsg = finalInput;
    const updatedMessages = [...messages, { role: "user", content: userMsg }] as Message[];
    setInput("");
    setMessages(updatedMessages);
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: updatedMessages,
          storeId: activeStore?.id 
        }),
      });
      
      const data = await res.json();
      const content = data.content || data.response;
      setMessages(prev => [...prev, { role: "assistant", content }]);
      
      // Speak the response
      speak(content);

    } catch {
      const errorMsg = "Sorry, I encountered an error due to network issues.";
      setMessages(prev => [...prev, { role: "assistant", content: errorMsg }]);
      speak(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages, activeStore, speak]);

  const handleVoiceSubmit = useCallback((text: string) => {
    handleSubmit(undefined, text);
  }, [handleSubmit]);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      // @ts-expect-error - SpeechRecognition is not standard in all browsers
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition() as SpeechRecognitionInstance;
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = "en-US";

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          setIsListening(false);
          handleVoiceSubmit(transcript);
        };

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
          console.error("Speech Recognition Error:", event.error);
          setIsListening(false);
          if (event.error === 'not-allowed') {
            toast.error("Microphone access denied. Please enable permissions.");
          } else {
            toast.error(`Speech capture failed: ${event.error}`);
          }
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      } else {
        setSpeechSupported(false);
      }
    }
  }, [handleVoiceSubmit]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const toggleListening = () => {
    if (!speechSupported) {
      toast.error("Speech recognition is not supported in this browser.");
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      try {
        setIsListening(true);
        recognitionRef.current?.start();
      } catch (err) {
        console.error("Recognition Start Error:", err);
        setIsListening(false);
      }
    }
  };

  // Listen for custom trigger events
  useEffect(() => {
    const handleToggle = () => setIsOpen(prev => !prev);
    window.addEventListener('toggle-ai-agent', handleToggle);
    return () => window.removeEventListener('toggle-ai-agent', handleToggle);
  }, []);

  // Keyboard Shortcut (Cmd+J)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "j") {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      {/* Trigger Button - Floating Neural Orb */}
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-8 right-8 z-[100] h-16 w-16 rounded-[2rem] bg-slate-900 text-white shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex items-center justify-center transition-all hover:scale-110 active:scale-95 group overflow-hidden",
          isOpen && "scale-0 opacity-0 pointer-events-none"
        )}
        title="Aura Intelligence (⌘J)"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-violet-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
        <Sparkles className="h-7 w-7 relative z-10 animate-pulse" />
      </button>

      {/* Chat Window - Enterprise Grade */}
      <div 
        className={cn(
          "fixed bottom-4 right-4 md:bottom-8 md:right-8 z-[110] w-[calc(100vw-2rem)] md:w-[420px] h-[680px] max-h-[90vh] bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl border border-slate-200/50 dark:border-slate-800/50 rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.2)] flex flex-col overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] origin-bottom-right",
          isOpen ? "scale-100 opacity-100 translate-y-0" : "scale-50 opacity-0 translate-y-20 pointer-events-none"
        )}
      >
        {/* Header - Glassified */}
        <div className="p-6 bg-white/40 dark:bg-slate-900/40 border-b border-slate-100 dark:border-slate-800/50 flex items-center justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 blur-[60px] rounded-full -mr-16 -mt-16" />
            
            <div className="flex items-center gap-4 relative z-10">
                <div className="h-12 w-12 bg-slate-900 dark:bg-white rounded-2xl flex items-center justify-center shadow-lg group">
                    <Bot className="h-6 w-6 text-white dark:text-slate-900 transition-transform group-hover:rotate-12" />
                </div>
                <div>
                    <h3 className="font-black text-xs uppercase tracking-[0.2em] text-slate-900 dark:text-white leading-none">Business Oracle</h3>
                    <div className="flex items-center gap-1.5 mt-2">
                       <div className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse" />
                       <p className="text-[8px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest leading-none">Neural Matrix Synced</p>
                       <span className="mx-1 text-slate-300">|</span>
                       <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tight leading-none italic">⌘K for Commands</p>
                    </div>
                </div>
            </div>
            
            <div className="flex items-center gap-2 relative z-10">
                <button 
                  onClick={() => setIsAudioEnabled(!isAudioEnabled)}
                  className={cn(
                    "h-10 w-10 flex items-center justify-center rounded-xl transition-all active:scale-90",
                    isAudioEnabled ? "bg-violet-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                  )}
                  title={isAudioEnabled ? "Silence Output" : "Voice Synthesis Active"}
                >
                    {isAudioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-rose-600 transition-all active:scale-90"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>
        </div>

        {/* Neural Log - Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50/30 dark:bg-slate-950/30 scroll-smooth custom-scrollbar">
            {messages.map((m, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "flex gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both", 
                    m.role === "user" ? "justify-end" : "justify-start"
                  )}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                    {m.role === "assistant" && (
                        <div className="h-10 w-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-sm transition-transform hover:rotate-6">
                             <Sparkles className="h-5 w-5 text-blue-600" />
                        </div>
                    )}
                    <div 
                        className={cn(
                            "max-w-[85%] px-6 py-4.5 rounded-[2rem] text-xs font-black leading-relaxed shadow-sm transition-all hover:shadow-xl hover:shadow-slate-900/5 group relative uppercase tracking-tight",
                            m.role === "user" 
                                ? "bg-slate-900 text-white rounded-br-none" 
                                : "bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-bl-none text-slate-800 dark:text-slate-200"
                        )}
                    >
                        <div className="prose prose-sm dark:prose-invert" dangerouslySetInnerHTML={{ __html: m.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br />') }} />
                        <div className={cn(
                          "absolute bottom-0 h-1 bg-blue-600/20 transition-all duration-1000",
                          m.role === "user" ? "right-0 w-8 group-hover:w-full" : "left-0 w-8 group-hover:w-full"
                        )} />
                    </div>
                </div>
            ))}
            {loading && (
                <div className="flex gap-4 animate-pulse">
                    <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700/50">
                         <Bot className="h-5 w-5 text-slate-400" />
                    </div>
                    <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 shadow-sm px-6 py-4 rounded-[2rem] rounded-bl-none flex gap-2 items-center">
                         <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" />
                         <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                         <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                </div>
            )}
        </div>

        {/* Neural Sync Visualization */}
        {isListening && (
          <div className="px-8 py-6 bg-blue-600/5 dark:bg-blue-400/5 border-t border-blue-600/10 flex flex-col items-center gap-4 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-1.5 h-10">
                {[...Array(12)].map((_, i) => (
                    <div 
                        key={i} 
                        className="w-1.5 bg-blue-600 dark:bg-blue-400 rounded-full animate-wave" 
                        style={{ 
                            height: '50%',
                            animationDelay: `${i * 0.08}s`,
                            animationDuration: `${0.4 + (i % 3) * 0.2}s`
                        }} 
                    />
                ))}
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-600 dark:text-blue-400 animate-pulse">Operations Command Active</span>
          </div>
        )}

        {/* Control Interface */}
        <div className="p-8 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border-t border-slate-100 dark:border-slate-800">
            <form onSubmit={handleSubmit} className="flex items-center gap-4">
                <div className="relative flex-1 group">
                    <div className="absolute inset-0 bg-blue-500/5 dark:bg-blue-400/5 rounded-[1.5rem] blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
                    <input 
                        className="w-full bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-[1.5rem] pl-6 pr-14 py-5 text-xs font-black uppercase tracking-tight focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none placeholder:text-slate-400 transition-all shadow-sm relative z-10"
                        placeholder={isListening ? "Listening with focus..." : "Analyze operations, sales, nodes..."}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isListening}
                    />
                    <button 
                        type="button"
                        onClick={toggleListening}
                        className={cn(
                          "absolute right-2 top-1/2 -translate-y-1/2 h-11 w-11 rounded-xl transition-all active:scale-90 z-20 flex items-center justify-center",
                          isListening 
                            ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30" 
                            : "bg-slate-50 dark:bg-slate-900 text-slate-400 hover:text-blue-600"
                        )}
                        title="Voice Node Sync"
                    >
                        {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                    </button>
                </div>
                <button 
                    disabled={!input.trim() || loading || isListening}
                    type="submit"
                    className="h-16 w-16 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[1.5rem] hover:bg-blue-600 dark:hover:bg-blue-500 hover:text-white disabled:opacity-20 transition-all flex items-center justify-center shadow-xl active:scale-95 group"
                >
                    <Send className="h-6 w-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </button>
            </form>
            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-4 text-center opacity-50">Press ⌘J to Toggle Neural Bridge</p>
        </div>
      </div>
    </>
  );
}
