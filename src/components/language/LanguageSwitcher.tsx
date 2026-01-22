"use client";

import { useTranslation } from "@/context/LanguageContext";
import { Globe, Check } from "lucide-react";
import { useState, useRef, useEffect } from "react";

export const LanguageSwitcher = () => {
  const { language, setLanguage } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const languages = [
    { code: "en", name: "English", native: "English" },
    { code: "hi", name: "Hindi", native: "हिन्दी" },
    { code: "te", name: "Telugu", native: "తెలుగు" },
  ] as const;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-4 py-2.5 bg-slate-100/50 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-700/50 rounded-xl transition-all border border-slate-200/50 dark:border-slate-700/50 group active:scale-95"
      >
        <div className="h-6 w-6 bg-blue-600/10 dark:bg-blue-400/10 rounded-lg flex items-center justify-center group-hover:bg-blue-600/20 transition-colors">
          <Globe className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        </div>
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-300">
          {languages.find(l => l.code === language)?.code}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-56 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/50 dark:border-slate-800/50 rounded-2xl shadow-2xl overflow-hidden z-[100] animate-in fade-in zoom-in-95 duration-200 origin-top-right">
          <div className="p-3 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-800/50">
            <p className="text-[9px] font-black uppercase text-slate-500 tracking-[0.3em] px-2">Neural Linguistics</p>
          </div>
          <div className="p-1.5 space-y-1">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  setLanguage(lang.code);
                  setIsOpen(false);
                }}
                className={`flex items-center justify-between w-full px-4 py-3 text-left rounded-xl transition-all ${
                  language === lang.code 
                    ? "bg-blue-600/10 text-blue-600 border border-blue-600/20" 
                    : "hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <div>
                  <p className="text-[11px] font-black uppercase tracking-tight">{lang.name}</p>
                  <p className="text-[9px] font-bold opacity-70 tracking-widest mt-0.5">{lang.native}</p>
                </div>
                {language === lang.code && (
                  <div className="h-5 w-5 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-lg">
                    <Check className="h-3 w-3" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
