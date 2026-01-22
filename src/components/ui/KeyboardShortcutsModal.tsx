"use client";

import { useState, useEffect } from "react";
import { X, Command, Keyboard } from "lucide-react";

interface Shortcut {
  keys: string[];
  description: string;
  category: string;
}

const shortcuts: Shortcut[] = [
  // Navigation
  { keys: ["Ctrl", "K"], description: "Open command palette", category: "Navigation" },
  { keys: ["?"], description: "Show keyboard shortcuts", category: "Navigation" },
  { keys: ["Esc"], description: "Close modal/dialog", category: "Navigation" },
  
  // Quick Actions
  { keys: ["Ctrl", "N"], description: "Create new sale (POS)", category: "Quick Actions" },
  { keys: ["Ctrl", "P"], description: "Add new product", category: "Quick Actions" },
  { keys: ["Ctrl", "U"], description: "Register new customer", category: "Quick Actions" },
  { keys: ["Ctrl", "E"], description: "Record expense", category: "Quick Actions" },
  
  // UI
  { keys: ["Ctrl", "B"], description: "Toggle sidebar", category: "UI Controls" },
  { keys: ["Ctrl", "/"], description: "Focus search", category: "UI Controls" },
];

export const KeyboardShortcutsModal = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Open with ? key (Shift + /)
      if (e.key === "?" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setIsOpen(true);
      }

      // Close with Escape
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  // Group shortcuts by category
  const groupedShortcuts = shortcuts.reduce((acc, shortcut) => {
    if (!acc[shortcut.category]) {
      acc[shortcut.category] = [];
    }
    acc[shortcut.category].push(shortcut);
    return acc;
  }, {} as Record<string, Shortcut[]>);

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-in fade-in duration-200"
        onClick={() => setIsOpen(false)}
      />

      {/* Modal */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl z-50 animate-in slide-in-from-top-4 fade-in duration-200">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[3rem] shadow-[0_0_80px_-20px_rgba(0,0,0,0.6)] dark:shadow-[0_0_80px_-20px_rgba(59,130,246,0.3)] overflow-hidden">
          {/* Premium Header */}
          <div className="flex items-center justify-between px-10 py-8 border-b border-slate-50 dark:border-slate-800/50 bg-slate-50/30 dark:bg-slate-800/20">
            <div className="flex items-center gap-5">
              <div className="h-14 w-14 bg-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 group hover:rotate-12 transition-transform">
                <Keyboard className="h-7 w-7 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-black uppercase tracking-[0.2em] text-slate-900 dark:text-white">Neural Hub</h2>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Interface Command Sequence</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all"
            >
              <X className="h-6 w-6 text-slate-400" />
            </button>
          </div>

          {/* High-Contrast Content */}
          <div className="p-10 max-h-[550px] overflow-y-auto custom-scrollbar scroller-hide">
            <div className="space-y-10">
              {Object.entries(groupedShortcuts).map(([category, items]) => (
                <div key={category} className="space-y-6">
                  <div className="flex items-center gap-4">
                     <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-600 dark:text-blue-400 opacity-60">
                       {category}
                     </h3>
                     <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800/50" />
                  </div>
                  <div className="grid gap-3">
                    {items.map((shortcut, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-5 rounded-[1.5rem] bg-slate-50/50 dark:bg-slate-800/30 hover:bg-white dark:hover:bg-slate-800 border border-transparent hover:border-slate-100 dark:hover:border-slate-700 transition-all group"
                      >
                        <span className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-slate-300 group-hover:text-blue-500 transition-colors">
                          {shortcut.description}
                        </span>
                        <div className="flex items-center gap-2">
                          {shortcut.keys.map((key, keyIndex) => (
                            <div key={keyIndex} className="flex items-center gap-2">
                              <kbd className="min-w-[40px] h-10 px-3 flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-[10px] font-black text-slate-900 dark:text-white shadow-lg shadow-black/5 dark:shadow-white/5 uppercase tracking-tighter">
                                {key}
                              </kbd>
                              {keyIndex < shortcut.keys.length - 1 && (
                                <span className="text-slate-300 dark:text-slate-600 font-bold">+</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tech Footer */}
          <div className="px-10 py-6 border-t border-slate-50 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
                Protocol: <span className="text-blue-500">Hold Shift + / </span> To Recall
              </p>
              <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 opacity-60">
                <Command className="h-3 w-3" />
                V4.2.0 STABLE
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
