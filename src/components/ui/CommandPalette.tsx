"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { 
  Search, 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  FileText, 
  BarChart3,
  Sparkles,
  Wallet,
  Store,
  TrendingUp,
  Warehouse,
  Truck,
  Settings,
  ShieldCheck,
  ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  title: string;
  description?: string;
  icon: React.ElementType;
  action: () => void;
  keywords?: string[];
  category: string;
}

export const CommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();

  // Define all available commands
  const commands: CommandItem[] = useMemo(() => [
    // Navigation
    { id: "nav-dashboard", title: "Dashboard", description: "Go to overview", icon: LayoutDashboard, category: "Navigation", action: () => router.push("/dashboard"), keywords: ["home", "overview"] },
    { id: "nav-pos", title: "POS Billing", description: "Point of Sale terminal", icon: ShoppingCart, category: "Navigation", action: () => router.push("/dashboard/pos"), keywords: ["sale", "checkout", "billing"] },
    { id: "nav-products", title: "Products", description: "Manage product catalog", icon: Package, category: "Navigation", action: () => router.push("/dashboard/catalog/products"), keywords: ["items", "catalog", "inventory"] },
    { id: "nav-customers", title: "Customers", description: "Customer management", icon: Users, category: "Navigation", action: () => router.push("/dashboard/customers"), keywords: ["clients", "users"] },
    { id: "nav-sales", title: "Sales Overview", description: "View sales data", icon: FileText, category: "Navigation", action: () => router.push("/dashboard/sales"), keywords: ["invoices", "orders"] },
    { id: "nav-quotations", title: "Quotations", description: "Manage quotes", icon: TrendingUp, category: "Navigation", action: () => router.push("/dashboard/sales/quotations"), keywords: ["quotes", "estimates"] },
    { id: "nav-purchases", title: "Purchases", description: "Purchase orders", icon: Sparkles, category: "Navigation", action: () => router.push("/dashboard/purchases"), keywords: ["po", "procurement"] },
    { id: "nav-suppliers", title: "Suppliers", description: "Supplier management", icon: Truck, category: "Navigation", action: () => router.push("/dashboard/purchases/suppliers"), keywords: ["vendors"] },
    { id: "nav-inventory", title: "Stock Log", description: "Inventory tracking", icon: Warehouse, category: "Navigation", action: () => router.push("/dashboard/inventory"), keywords: ["stock", "warehouse"] },
    { id: "nav-expenses", title: "Expenses", description: "Track expenses", icon: Wallet, category: "Navigation", action: () => router.push("/dashboard/finance/expenses"), keywords: ["costs", "spending"] },
    { id: "nav-analytics", title: "Analytics", description: "Business insights", icon: TrendingUp, category: "Navigation", action: () => router.push("/dashboard/analytics"), keywords: ["insights", "metrics"] },
    { id: "nav-reports", title: "Reports", description: "Generate reports", icon: BarChart3, category: "Navigation", action: () => router.push("/dashboard/reports"), keywords: ["reporting"] },
    { id: "nav-stores", title: "Stores", description: "Manage stores", icon: Store, category: "Settings", action: () => router.push("/dashboard/settings/stores"), keywords: ["branches", "locations"] },
    { id: "nav-users", title: "Team Members", description: "User management", icon: ShieldCheck, category: "Settings", action: () => router.push("/dashboard/settings/users"), keywords: ["staff", "employees", "team"] },
    { id: "nav-settings", title: "Configuration", description: "App settings", icon: Settings, category: "Settings", action: () => router.push("/dashboard/settings/business"), keywords: ["preferences", "config"] },
    
    // Quick Actions
    { id: "action-new-sale", title: "Create New Sale", description: "Start a new transaction", icon: ShoppingCart, category: "Actions", action: () => router.push("/dashboard/pos"), keywords: ["new sale", "checkout"] },
    { id: "action-add-product", title: "Add Product", description: "Create new product", icon: Package, category: "Actions", action: () => router.push("/dashboard/catalog/products"), keywords: ["new product", "add item"] },
    { id: "action-add-customer", title: "Register Customer", description: "Add new customer", icon: Users, category: "Actions", action: () => router.push("/dashboard/customers"), keywords: ["new customer", "add client"] },
    { id: "action-record-expense", title: "Record Expense", description: "Log an expense", icon: Wallet, category: "Actions", action: () => router.push("/dashboard/finance/expenses"), keywords: ["new expense", "cost"] },
  ], [router]);

  // Filter commands based on search
  const filteredCommands = useMemo(() => {
    if (!search.trim()) return commands;
    
    const searchLower = search.toLowerCase();
    return commands.filter(cmd => 
      cmd.title.toLowerCase().includes(searchLower) ||
      cmd.description?.toLowerCase().includes(searchLower) ||
      cmd.keywords?.some(kw => kw.toLowerCase().includes(searchLower)) ||
      cmd.category.toLowerCase().includes(searchLower)
    );
  }, [search, commands]);

  // Group filtered commands by category
  const groupedCommands = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {};
    filteredCommands.forEach(cmd => {
      if (!groups[cmd.category]) {
        groups[cmd.category] = [];
      }
      groups[cmd.category].push(cmd);
    });
    return groups;
  }, [filteredCommands]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Open/close palette with Ctrl+K or Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen(prev => !prev);
        setSearch("");
        setSelectedIndex(0);
      }

      // Close with Escape
      if (e.key === "Escape") {
        setIsOpen(false);
        setSearch("");
      }

      // Navigate with arrow keys
      if (isOpen) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setSelectedIndex(prev => Math.min(prev + 1, filteredCommands.length - 1));
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setSelectedIndex(prev => Math.max(prev - 1, 0));
        } else if (e.key === "Enter") {
          e.preventDefault();
          const cmd = filteredCommands[selectedIndex];
          if (cmd) {
            cmd.action();
            setIsOpen(false);
            setSearch("");
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, selectedIndex, filteredCommands]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-in fade-in duration-200"
        onClick={() => setIsOpen(false)}
      />

      {/* Command Palette */}
      <div className="fixed top-[20%] left-1/2 -translate-x-1/2 w-full max-w-2xl z-50 animate-in slide-in-from-top-4 fade-in duration-200">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] dark:shadow-[0_0_50px_-12px_rgba(59,130,246,0.3)] overflow-hidden">
          {/* Search Input with Glow Effect */}
          <div className="flex items-center gap-4 px-8 py-6 border-b border-slate-50 dark:border-slate-800/50 relative group">
            <div className="absolute inset-0 bg-blue-500/5 dark:bg-blue-500/10 opacity-0 group-focus-within:opacity-100 transition-opacity" />
            <Search className="h-6 w-6 text-slate-400 group-focus-within:text-blue-500 transition-colors relative z-10" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelectedIndex(0);
              }}
              placeholder="Query matrix infrastructure..."
              className="flex-1 bg-transparent border-none outline-none text-slate-900 dark:text-white placeholder:text-slate-400 font-black text-sm uppercase tracking-widest relative z-10"
              autoFocus
            />
            <div className="flex items-center gap-2 relative z-10">
               <kbd className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-[10px] font-black text-slate-400 border border-slate-200 dark:border-slate-700">
                 ESC
               </kbd>
            </div>
          </div>

          {/* Results Area */}
          <div className="max-h-[450px] overflow-y-auto px-4 py-6 space-y-8 custom-scrollbar scroller-hide bg-slate-50/30 dark:bg-slate-800/20">
            {Object.keys(groupedCommands).length === 0 ? (
              <div className="py-20 text-center flex flex-col items-center">
                <Search className="h-10 w-10 text-slate-200 mb-6" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Zero entries match query</p>
              </div>
            ) : (
              Object.entries(groupedCommands).map(([category, items]) => (
                <div key={category} className="space-y-4">
                  <div className="flex items-center gap-4 px-4">
                     <span className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-600 dark:text-blue-400 opacity-60">{category}</span>
                     <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800/50" />
                  </div>
                  <div className="grid gap-2">
                    {items.map((cmd) => {
                      const globalIndex = filteredCommands.indexOf(cmd);
                      const isSelected = globalIndex === selectedIndex;
                      
                      return (
                        <button
                          key={cmd.id}
                          onClick={() => {
                            cmd.action();
                            setIsOpen(false);
                            setSearch("");
                          }}
                          className={cn(
                            "w-full flex items-center gap-5 px-5 py-4 rounded-[1.5rem] transition-all relative overflow-hidden group border border-transparent",
                            isSelected 
                              ? "bg-slate-900 dark:bg-white border-slate-900 dark:border-white shadow-2xl scale-[1.02] z-10" 
                              : "hover:bg-white dark:hover:bg-slate-800 hover:border-slate-100 dark:hover:border-slate-700 hover:shadow-xl"
                          )}
                        >
                          <div className={cn(
                            "h-11 w-11 rounded-xl flex items-center justify-center transition-all",
                            isSelected ? "bg-white/10 dark:bg-slate-900/10" : "bg-slate-100 dark:bg-slate-800 group-hover:bg-blue-500 group-hover:text-white"
                          )}>
                            <cmd.icon className={cn(
                              "h-5 w-5",
                              isSelected ? "text-white dark:text-slate-900" : "text-slate-400 dark:text-slate-500 group-hover:text-white"
                            )} />
                          </div>
                          <div className="flex-1 text-left min-w-0">
                            <p className={cn(
                              "text-xs font-black uppercase tracking-widest leading-none mb-1.5",
                              isSelected ? "text-white dark:text-slate-900" : "text-slate-900 dark:text-white"
                            )}>
                              {cmd.title}
                            </p>
                            {cmd.description && (
                              <p className={cn(
                                "text-[10px] font-bold uppercase tracking-tighter truncate opacity-60",
                                isSelected ? "text-slate-300 dark:text-slate-600" : "text-slate-500"
                              )}>
                                {cmd.description}
                              </p>
                            )}
                          </div>
                          {isSelected ? (
                             <ArrowRight className="h-4 w-4 text-white dark:text-slate-900 opacity-50" />
                          ) : (
                             <span className="text-[8px] font-black text-slate-300 dark:text-slate-700 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Select Node</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Premium Footer */}
          <div className="px-10 py-5 border-t border-slate-50 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                   <div className="flex gap-1">
                      <kbd className="px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700 text-[9px] font-black text-slate-400">↑</kbd>
                      <kbd className="px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700 text-[9px] font-black text-slate-400">↓</kbd>
                   </div>
                   <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Navigate</span>
                </div>
                <div className="flex items-center gap-2">
                   <kbd className="px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700 text-[9px] font-black text-slate-400">↵</kbd>
                   <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Execute</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                 <div className="h-2 w-2 bg-blue-500 rounded-full animate-pulse" />
                 <span className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-500 opacity-60">Matrix Console v4.0</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
