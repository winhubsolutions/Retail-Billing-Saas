"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Command } from "lucide-react";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  href?: string;
  action?: () => void;
  category: string;
}

const commands: CommandItem[] = [
  { id: "pos", label: "Open POS", description: "Point of Sale billing", href: "/dashboard/pos", category: "Navigation" },
  { id: "sales", label: "Sales Overview", description: "View all sales", href: "/dashboard/sales", category: "Navigation" },
  { id: "quotations", label: "Quotations", description: "Manage quotations", href: "/dashboard/sales/quotations", category: "Navigation" },
  { id: "purchases", label: "Purchases", description: "Purchase invoices", href: "/dashboard/purchases", category: "Navigation" },
  { id: "payments", label: "Supplier Payments", description: "Manage payments", href: "/dashboard/purchases/payments", category: "Navigation" },
  { id: "products", label: "Products", description: "Manage inventory", href: "/dashboard/catalog/products", category: "Navigation" },
  { id: "customers", label: "Customers", description: "Customer management", href: "/dashboard/customers", category: "Navigation" },
  { id: "analytics", label: "Analytics", description: "View analytics", href: "/dashboard/analytics", category: "Navigation" },
  { id: "settings", label: "Settings", description: "Business settings", href: "/dashboard/settings/business", category: "Navigation" },
  { id: "expenses", label: "Expenses", description: "Track business expenses", href: "/dashboard/finance/expenses", category: "Finance" },
  { id: "reports", label: "Reports", description: "Financial reports", href: "/dashboard/reports", category: "Finance" },
];

export const CommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const filteredCommands = commands.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(search.toLowerCase()) ||
      cmd.description?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (item: CommandItem) => {
    if (item.href) {
      router.push(item.href);
    } else if (item.action) {
      item.action();
    }
    setIsOpen(false);
    setSearch("");
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-md z-[150] animate-in fade-in duration-300"
        onClick={() => setIsOpen(false)}
      />
      <div className="fixed top-[15%] left-1/2 -translate-x-1/2 w-full max-w-2xl z-[160] px-4 animate-in zoom-in-95 slide-in-from-top-12 duration-500 ease-out">
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border border-white/20 dark:border-slate-800/50 rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.3)] overflow-hidden">
          {/* Search Input - Cyber Style */}
          <div className="flex items-center gap-4 p-8 border-b border-slate-100 dark:border-slate-800 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[60px] rounded-full -mr-16 -mt-16" />
            
            <Search className="h-6 w-6 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Deploy a terminal command or SKU scan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm font-black uppercase tracking-tight text-slate-900 dark:text-white placeholder:text-slate-400 placeholder:normal-case placeholder:font-medium"
              autoFocus
            />
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200/50 dark:border-slate-700/50">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ESC</span>
            </div>
          </div>

          {/* Results - Matrix Flow */}
          <div className="max-h-[30rem] overflow-y-auto p-4 custom-scrollbar bg-slate-50/30 dark:bg-slate-950/30">
            {filteredCommands.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <div className="h-12 w-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto opacity-50">
                   <Search className="h-5 w-5 text-slate-400" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Negative results in current cluster</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredCommands.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item)}
                    className="w-full text-left px-6 py-5 rounded-[1.5rem] bg-transparent hover:bg-white dark:hover:bg-slate-800/80 hover:shadow-xl hover:shadow-slate-900/5 transition-all flex items-center justify-between group relative overflow-hidden"
                  >
                    <div className="flex items-center gap-5 relative z-10">
                        <div className="h-12 w-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                             <Command className="h-5 w-5 text-slate-900 dark:text-white" />
                        </div>
                        <div>
                          <p className="font-black text-xs uppercase tracking-tight text-slate-900 dark:text-white">{item.label}</p>
                          {item.description && (
                            <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 mt-1 uppercase tracking-wide">
                              {item.description}
                            </p>
                          )}
                        </div>
                    </div>
                    <div className="relative z-10">
                        <div className="h-8 w-8 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-0 translate-x-4">
                             <span className="text-xs text-slate-900 dark:text-white">↵</span>
                        </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Neural Footer */}
          <div className="p-6 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                    <kbd className="px-1.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-md text-[9px] font-black">↑</kbd>
                    <kbd className="px-1.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-md text-[9px] font-black">↓</kbd>
                </div>
                <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Navigate Nodes</span>
              </div>
              <div className="flex items-center gap-2">
                <kbd className="px-1.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-md text-[9px] font-black">↵</kbd>
                <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Execute</span>
              </div>
            </div>
            
            <div className="flex items-center gap-3 py-1.5 px-3 bg-violet-600/10 rounded-xl border border-violet-600/20">
                <div className="h-1.5 w-1.5 bg-violet-500 rounded-full animate-pulse" />
                <span className="text-[8px] font-black uppercase tracking-[0.2em] text-violet-600 dark:text-violet-400">Matrix Synced</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
