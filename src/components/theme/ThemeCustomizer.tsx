"use client";

import { useState } from "react";
import { themePresets } from "@/lib/theme-presets";
import { useTheme } from "@/context/ThemeContext";
import { Check, Palette, Moon, Sun, Monitor, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export const ThemeCustomizer = () => {
  const { theme, setTheme, preset, setPreset, resetTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const modes = [
    { value: "light", icon: Sun, label: "Light" },
    { value: "dark", icon: Moon, label: "Dark" },
    { value: "system", icon: Monitor, label: "System" },
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-700 transition-all font-bold text-[10px] uppercase tracking-wider text-slate-700 dark:text-slate-300"
      >
        <Palette className="h-4 w-4" />
        <span className="hidden sm:inline">Theme</span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute bottom-full left-0 mb-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-[60] p-4 space-y-6 animate-in slide-in-from-bottom-2 duration-200">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-black text-xs uppercase tracking-widest text-slate-900 dark:text-white">
                Display Settings
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="space-y-3">
               <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                  Appearance Mode
               </label>
               <div className="grid grid-cols-3 gap-2 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
                 {modes.map((m) => {
                   const Icon = m.icon;
                   const isActive = theme === m.value;
                   return (
                     <button
                       key={m.value}
                       onClick={() => setTheme(m.value as "light" | "dark" | "system")}
                       className={cn(
                         "flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all",
                         isActive
                           ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                           : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                       )}
                     >
                       <Icon className="h-3 w-3" />
                       {m.label}
                     </button>
                   );
                 })}
               </div>
            </div>

            {/* Accent Picker */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                    Accent Color
                </label>
                <div className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[9px] font-bold text-slate-500 uppercase">
                    {themePresets.find(p => p.id === preset)?.name}
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-2">
                {themePresets.map((p) => {
                  const isSelected = preset === p.id;
                  const colors = theme === "dark" || (theme === "system" && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) 
                    ? p.dark 
                    : p.light;

                  return (
                    <button
                      key={p.id}
                      onClick={() => setPreset(p.id)}
                      className={cn(
                        "group relative p-3 rounded-xl border-2 transition-all text-left hover:-translate-y-0.5 active:translate-y-0",
                        isSelected
                          ? "border-slate-900 dark:border-white bg-slate-50 dark:bg-slate-800"
                          : "border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600"
                      )}
                    >
                      {isSelected && (
                        <div className="absolute top-1 right-1 h-4 w-4 bg-slate-900 dark:bg-white rounded-full flex items-center justify-center z-10 shadow-sm">
                          <Check className="h-2.5 w-2.5 text-white dark:text-slate-900" />
                        </div>
                      )}

                      <div className="flex gap-1 mb-2">
                        <div
                          className="h-5 w-5 rounded-full shadow-sm ring-1 ring-inset ring-black/5"
                          style={{ background: `hsl(${colors.primary})` }}
                        />
                        <div
                          className="h-5 w-5 rounded-full shadow-sm ring-1 ring-inset ring-black/5 -ml-2"
                          style={{ background: `hsl(${colors.secondary})` }}
                        />
                      </div>
                      
                      <p className={cn(
                          "font-bold text-[9px] uppercase tracking-wider truncate transition-colors",
                          isSelected ? "text-slate-900 dark:text-white" : "text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300"
                      )}>
                        {p.name.split(' ')[0]}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reset */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
               <button 
                 onClick={resetTheme}
                 className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white transition-all text-[10px] font-black uppercase tracking-widest"
               >
                 <RotateCcw className="h-3 w-3" />
                 Reset Defaults
               </button>
            </div>
            
          </div>
        </>
      )}
    </div>
  );
};
