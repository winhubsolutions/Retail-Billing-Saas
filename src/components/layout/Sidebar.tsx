"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  FileText,
  BarChart3,
  Settings,
  ShieldCheck,
  Truck,
  Warehouse,
  TrendingUp,
  Store,
  Wallet,
  CalendarClock,
  Sparkles,
  ChevronDown,
  LogOut,
  Diamond,
  History,
  Gift
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLayout } from "@/context/LayoutContext";
import { UpgradeModal } from "@/components/subscription/UpgradeModal";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { ThemeCustomizer } from "@/components/theme/ThemeCustomizer";
import { LayoutCustomizer } from "@/components/layout/LayoutCustomizer";
import { useState, useEffect } from "react";
import { useTranslation } from "@/context/LanguageContext";
import { canAccessRoute, Role } from "@/lib/permissions";

interface MenuItem {
  name: string;
  icon: React.ElementType;
  href: string;
}

interface MenuCategory {
  title: string;
  items: MenuItem[];
}

const menuCategories: MenuCategory[] = [
  {
    title: "Operations",
    items: [
      { name: "Overview", icon: LayoutDashboard, href: "/dashboard" },
      { name: "POS Billing", icon: ShoppingCart, href: "/dashboard/pos" },
      { name: "Sales Overview", icon: FileText, href: "/dashboard/sales" },
      { name: "Quotations", icon: TrendingUp, href: "/dashboard/sales/quotations" },
    ]
  },
  {
    title: "Inventory",
    items: [
      { name: "Products", icon: Package, href: "/dashboard/catalog/products" },
      { name: "Stock Log", icon: Warehouse, href: "/dashboard/inventory" },
      { name: "Purchases", icon: Sparkles, href: "/dashboard/purchases" },
      { name: "Payments", icon: Wallet, href: "/dashboard/purchases/payments" },
      { name: "Suppliers", icon: Truck, href: "/dashboard/purchases/suppliers" },
    ]
  },
  {
    title: "Records",
    items: [
      { name: "Customers", icon: Users, href: "/dashboard/customers" },
      { name: "Expenses", icon: Wallet, href: "/dashboard/finance/expenses" },
      { name: "Day Closing", icon: CalendarClock, href: "/dashboard/finance/day-close" },
    ]
  },
  {
    title: "Intelligence",
    items: [
      { name: "Analytics", icon: TrendingUp, href: "/dashboard/analytics" },
      { name: "Reports", icon: BarChart3, href: "/dashboard/reports" },
      { name: "Audit Logs", icon: History, href: "/dashboard/audit" },
    ]
  },
  {
    title: "System",
    items: [
      { name: "Stores", icon: Store, href: "/dashboard/settings/stores" },
      { name: "Teams", icon: ShieldCheck, href: "/dashboard/settings/users" },
      { name: "Loyalty Matrix", icon: Gift, href: "/dashboard/settings/loyalty" },
      { name: "Configuration", icon: Settings, href: "/dashboard/settings/business" },
    ]
  }
];

export const Sidebar = () => {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const { settings } = useLayout();
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  
  // Load expanded categories from localStorage after hydration
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
      const saved = localStorage.getItem("expandedCategories");
      if (saved) {
        try {
          setExpandedCategories(JSON.parse(saved));
        } catch {
          setExpandedCategories(menuCategories.map(cat => cat.title));
        }
      } else {
        setExpandedCategories(menuCategories.map(cat => cat.title));
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Toggle category expansion
  const toggleCategory = (title: string) => {
    setExpandedCategories(prev => {
      const newExpanded = prev.includes(title)
        ? prev.filter(t => t !== title)
        : [...prev, title];
      localStorage.setItem("expandedCategories", JSON.stringify(newExpanded));
      return newExpanded;
    });
  };

  const getTranslatedName = (name: string) => {
    switch (name) {
      case "Overview": return t.common.dashboard;
      case "POS Billing": return t.pos.title;
      case "Invoices": return t.common.invoices;
      case "Products": return t.common.products;
      case "Stock Log": return t.common.inventory;
      case "Suppliers": return t.common.suppliers; 
      case "Customers": return t.common.customers;
      case "Expenses": return t.common.expenses;
      case "Day Closing": return t.common.dayClose;
      case "Stores": return t.common.stores;
      case "Teams": return t.common.team; 
      case "Configuration": return t.common.settings;
      case "Analytics": return t.common.analytics;
      case "Reports": return t.common.reports;
      case "Sales Overview": return "Sales Overview";
      case "Quotations": return "Quotations";
      case "Purchases": return "Purchases";
      case "Payments": return "Supplier Payments";
      case "Audit Logs": return "Forensic Logs";
      case "Business Oracle": return "Business Oracle";
      default: return name;
    }
  };

  if (!mounted) return (
    <aside className={cn(
      "fixed left-0 top-0 bottom-0 bg-white/50 dark:bg-slate-900/50 backdrop-blur-2xl border-r border-slate-200/50 dark:border-slate-800/50 z-[70] flex flex-col w-[var(--sidebar-width)] transition-all duration-300",
      settings.sidebarCollapsed && "w-0 -translate-x-full"
    )}>
       <div className="h-24 px-8 flex items-center gap-4">
         <div className="h-11 w-11 bg-slate-100 dark:bg-slate-800 rounded-2xl animate-pulse" />
         <div className="flex-1 h-8 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
       </div>
    </aside>
  );

  return (
    <aside className={cn(
      "fixed left-0 top-0 bottom-0 bg-white/50 dark:bg-slate-900/50 backdrop-blur-2xl border-r border-slate-200/50 dark:border-slate-800/50 z-[70] flex flex-col select-none transition-all duration-300",
      settings.sidebarCollapsed ? "w-0 -translate-x-full" : "w-[var(--sidebar-width)]"
    )}>
      <UpgradeModal isOpen={isUpgradeModalOpen} onClose={() => setIsUpgradeModalOpen(false)} />

      {/* Modern Logo Area - Elevated */}
      <div className="h-24 px-8 flex items-center gap-5 group">
        <div className="h-12 w-12 bg-slate-900 dark:bg-white rounded-[1.25rem] flex items-center justify-center shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-none transition-all group-hover:rotate-[10deg] group-hover:scale-110">
          <Sparkles className="h-6 w-6 text-white dark:text-slate-900 animate-pulse" />
        </div>
        <div className="flex flex-col">
           <span className="font-black text-xl tracking-tighter text-slate-900 dark:text-white leading-none uppercase">Aura OS</span>
           <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-[0.4em] mt-2 opacity-80">v4.0.0 Stable</span>
        </div>
      </div>

      {/* Unified Navigation List - Glassified */}
      <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-6 custom-scrollbar scroller-hide pb-10">
        {menuCategories.map((category) => {
          const isExpanded = expandedCategories.includes(category.title);
          return (
            <div key={category.title} className="space-y-2">
              <button
                onClick={() => toggleCategory(category.title)}
                className="w-full flex items-center justify-between px-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em] mb-1 hover:text-slate-600 dark:hover:text-slate-300 transition-colors group"
              >
                <span className="group-hover:translate-x-1 transition-transform">{category.title}</span>
                <ChevronDown className={cn(
                  "h-3 w-3 transition-transform duration-300",
                  isExpanded ? "rotate-0" : "-rotate-90"
                )} />
              </button>
              <div className={cn(
                "space-y-1 overflow-hidden transition-all duration-500 ease-in-out",
                isExpanded ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
              )}>
                {category.items
                  .filter(item => canAccessRoute(user?.role as Role, item.href))
                  .map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-4 px-4 py-3 rounded-xl font-black text-[10px] uppercase tracking-[0.15em] transition-all relative group overflow-hidden",
                        isActive
                          ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xl shadow-slate-900/10"
                          : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800/50 border border-transparent hover:border-slate-100 dark:hover:border-slate-700/50"
                      )}
                    >
                      <item.icon className={cn(
                          "h-3.5 w-3.5 transition-all duration-300",
                          isActive ? "text-white dark:text-slate-900 scale-110" : "text-slate-300 dark:text-slate-600 group-hover:text-blue-500 group-hover:scale-110"
                      )} />
                      <span className="relative z-10">{getTranslatedName(item.name)}</span>
                      {isActive && (
                          <div className="ml-auto">
                              <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                          </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Upgrade Call-to-Action - Compact Premium Card */}
        <div className="p-5 bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-950 rounded-[2rem] border border-white/5 shadow-xl relative overflow-hidden group mx-1">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/10 blur-[40px] rounded-full -mr-12 -mt-12 group-hover:bg-blue-600/20 transition-all" />
            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-3">
                   <div className="h-8 w-8 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center transition-all group-hover:rotate-[15deg] group-hover:scale-110">
                      <Diamond className="h-4 w-4 text-blue-400" />
                   </div>
                   <h4 className="font-black text-white text-[10px] uppercase tracking-[0.15em]">Neural Node</h4>
                </div>
                <button 
                  onClick={() => setIsUpgradeModalOpen(true)}
                  className="w-full py-2.5 bg-white text-slate-900 rounded-lg font-black text-[9px] uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all active:scale-95 shadow-lg"
                >
                    Enhance Matrix
                </button>
            </div>
        </div>

        {/* Theme & Layout Controls */}
        <div className="px-5 space-y-3 pb-8">
          <div className="h-px w-full bg-slate-200/50 dark:bg-slate-800/50 mb-4" />
          <div className="space-y-3">
             <ThemeSwitcher />
             <ThemeCustomizer />
             <LayoutCustomizer />
          </div>
        </div>
      </div>

      {/* Operator Status Section - Refined */}
      <div className="mt-auto px-4 pb-6 z-50">
        <div className="bg-slate-900 dark:bg-slate-800 rounded-2xl p-3 flex items-center gap-3 shadow-2xl relative overflow-hidden group border border-slate-800 dark:border-slate-700">
            {/* Abstract Background */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/20 rounded-full blur-[30px] -mr-10 -mt-10 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-16 h-16 bg-purple-500/10 rounded-full blur-[20px] -ml-8 -mb-8 pointer-events-none" />
            
            <div className="relative h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-lg group-hover:scale-105 transition-transform">
                {user?.name?.charAt(0) || 'A'}
                <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-emerald-500 border-2 border-slate-900 rounded-full" />
            </div>
            
            <div className="flex-1 min-w-0 z-10">
                <p className="text-[11px] font-black text-white uppercase tracking-wide truncate">{user?.name || 'Administrator'}</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider truncate mt-0.5">
                   {user?.role || 'System Operator'}
                </p>
            </div>
            
            <button 
                onClick={logout}
                className="h-8 w-8 flex items-center justify-center rounded-lg bg-white/5 text-slate-400 hover:bg-rose-500 hover:text-white transition-all z-10"
                title="Disconnect"
            >
                <LogOut className="h-4 w-4" />
            </button>
        </div>
      </div>
    </aside>
  );
};
