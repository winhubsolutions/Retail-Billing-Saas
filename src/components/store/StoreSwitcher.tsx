"use client";

import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { Store, Check, ChevronDown, MapPin, Plus } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const StoreSwitcher = () => {
  const { stores, activeStore, setActiveStore } = useStore();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-3 px-4 py-2 border rounded-xl transition-all group duration-300",
          !activeStore 
            ? "bg-rose-500/10 border-rose-500/20 text-rose-600 animate-pulse ring-2 ring-rose-500/10" 
            : "bg-slate-50/50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800 hover:border-blue-100 dark:hover:border-blue-900"
        )}
      >
        <div className={cn(
          "h-9 w-9 rounded-lg flex items-center justify-center border shadow-sm transition-all",
          !activeStore 
            ? "bg-rose-600 border-rose-400 text-white" 
            : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-blue-600 group-hover:shadow-blue-500/10"
        )}>
          <Store className={cn("h-4 w-4 transition-transform duration-500 group-hover:scale-110", !activeStore && "animate-bounce")} />
        </div>
        <div className="text-left hidden lg:block">
          <p className={cn(
            "text-[9px] font-black uppercase tracking-[0.2em] leading-none mb-1",
            !activeStore ? "text-rose-600" : "text-blue-500"
          )}>
            {activeStore ? "TERMINAL ACTIVE" : "TERMINAL OFFLINE"}
          </p>
          <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight leading-none">
            {activeStore ? activeStore.name : "Select Store"}
          </p>
        </div>
        <ChevronDown
          className={cn(
            "h-4 w-4 transition-transform duration-500",
            isOpen ? "rotate-180" : "",
            !activeStore ? "text-rose-400" : "text-slate-300 dark:text-slate-600"
          )}
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/5 dark:bg-black/20 backdrop-blur-[1px]"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full mt-3 right-0 w-80 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] z-50 overflow-hidden animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-300 shadow-2xl shadow-slate-900/10 dark:shadow-none ring-1 ring-slate-900/[0.02] dark:ring-white/[0.02]">
            <div className="p-6 border-b border-slate-50 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30">
              <h3 className="font-black text-[10px] uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500 opacity-60">
                Network Terminals
              </h3>
            </div>

            <div className="p-3 max-h-96 overflow-y-auto custom-scrollbar space-y-1.5">
              {stores.map((store) => (
                <button
                  key={store.id}
                  onClick={() => {
                    setActiveStore(store);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full p-4 flex items-center gap-4 rounded-2xl transition-all duration-300 group",
                    activeStore?.id === store.id ? "bg-blue-50/40 dark:bg-blue-900/10 border border-blue-50 placeholder:dark:border-blue-900/30" : "hover:bg-slate-50/80 dark:hover:bg-slate-800 hover:border-transparent border border-transparent"
                  )}
                >
                  <div
                    className={cn(
                      "h-11 w-11 rounded-xl flex items-center justify-center border transition-all duration-300",
                      activeStore?.id === store.id
                        ? "bg-white dark:bg-slate-900 border-blue-200 dark:border-blue-800 text-blue-600 shadow-xl shadow-blue-500/10 scale-110"
                        : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-600 group-hover:border-blue-100 group-hover:text-blue-500"
                    )}
                  >
                    <Store className="h-5 w-5" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2 mb-1">
                      <p className={cn(
                        "font-black text-xs uppercase tracking-tight",
                         activeStore?.id === store.id ? "text-blue-600 dark:text-blue-400" : "text-slate-900 dark:text-white group-hover:text-blue-600"
                      )}>{store.name}</p>
                      {store.isDefault && (
                        <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 opacity-60">
                      <MapPin className="h-3 w-3 text-slate-400 dark:text-slate-600" />
                      <p className="text-[9px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest whitespace-nowrap overflow-hidden text-ellipsis max-w-[120px]">
                        {store.code || 'MAIN_HQ'}
                      </p>
                    </div>
                  </div>
                  {activeStore?.id === store.id && (
                    <div className="h-6 w-6 rounded-full bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                       <Check className="h-3 w-3 text-white stroke-[3px]" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="p-6 border-t border-slate-50 dark:border-slate-800 bg-slate-50/10 dark:bg-slate-800/20">
              <Link
                href="/dashboard/settings/stores"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-3 w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-blue-600 dark:hover:bg-blue-500 hover:text-white hover:shadow-2xl hover:shadow-blue-500/30 transition-all active:scale-95 shadow-xl shadow-slate-900/10 dark:shadow-none"
              >
                <Plus className="h-4 w-4" />
                Provision New Terminal
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
