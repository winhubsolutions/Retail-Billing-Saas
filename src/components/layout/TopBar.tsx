"use client";

import { useLayout } from "@/context/LayoutContext";
import { Bell, Search, Menu, Zap, Plus, ShoppingCart, Package, Users as UsersIcon, Wallet, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { NotificationsPanel } from "@/components/ui/NotificationsPanel";
import { useState } from "react";
import Link from "next/link";
import { StoreSwitcher } from "@/components/store/StoreSwitcher";
import { LanguageSwitcher } from "@/components/language/LanguageSwitcher";

interface TopBarProps {
  onMenuClick?: () => void;
}

export const TopBar = ({ onMenuClick }: TopBarProps) => {
  const { settings, toggleSidebar } = useLayout();
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const quickActions = [
    { label: "New Sale", icon: ShoppingCart, href: "/dashboard/pos", color: "text-blue-500" },
    { label: "Add Product", icon: Package, href: "/dashboard/catalog/products", color: "text-green-500" },
    { label: "New Customer", icon: UsersIcon, href: "/dashboard/customers", color: "text-purple-500" },
    { label: "Record Expense", icon: Wallet, href: "/dashboard/finance/expenses", color: "text-orange-500" },
  ];

  return (
    <header
      className={cn(
        "fixed top-0 right-0 z-[60] transition-all duration-300",
        settings.sidebarCollapsed ? "left-0" : "left-0 md:left-72",
        settings.compactHeader ? "h-14" : "h-20"
      )}
    >
      <div className="h-full px-6 flex items-center justify-between bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-800/50 shadow-sm shadow-slate-900/5">
        {/* Left Section */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => {
              if (onMenuClick) {
                onMenuClick(); // Mobile
              } else {
                toggleSidebar(); // Desktop
              }
            }}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all active:scale-95 group"
            title="Toggle Sidebar"
          >
            <Menu className="h-5 w-5 text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white" />
          </button>

          {/* Search Bar - Modernized */}
          <div className="relative hidden lg:block group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="Deep search operations..."
              className="pl-11 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-700/50 rounded-xl text-xs font-black tracking-wide outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 w-80 lg:w-96 transition-all placeholder:uppercase placeholder:tracking-widest placeholder:opacity-50"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 bg-slate-200 dark:bg-slate-700 rounded text-[9px] font-black text-slate-500 opacity-50">⌘K</div>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:block">
            <StoreSwitcher />
          </div>
          
          {/* Quick Actions - Enhanced */}
          <div className="relative">
            <button
              onClick={() => setShowQuickActions(!showQuickActions)}
              className="flex items-center gap-3 px-4 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl hover:shadow-xl hover:shadow-slate-900/20 transition-all active:scale-95 shadow-lg group"
              title="Quick Actions"
            >
              <Zap className="h-4 w-4 animate-pulse group-hover:scale-110 transition-transform" />
              <span className="hidden xl:inline text-[10px] font-black uppercase tracking-widest">Execute Action</span>
              <Plus className="h-3 w-3 opacity-50" />
            </button>

            {showQuickActions && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowQuickActions(false)}
                />
                <div className="absolute right-0 top-full mt-4 w-72 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/50 dark:border-slate-800/50 rounded-2xl shadow-2xl z-50 p-3 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800/50 mb-2">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Rapid Deployment</p>
                  </div>
                  <div className="space-y-1">
                    {quickActions.map((action) => (
                      <Link
                        key={action.href}
                        href={action.href}
                        onClick={() => setShowQuickActions(false)}
                        className="flex items-center gap-4 px-3 py-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-all group"
                      >
                        <div className={cn("p-2 rounded-lg bg-slate-50 dark:bg-slate-800 group-hover:scale-110 transition-transform shadow-sm", action.color)}>
                          <action.icon className="h-4 w-4" />
                        </div>
                        <span className="text-[11px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-200">{action.label}</span>
                        <ChevronRight className="ml-auto h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Core Utilities */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl">
            <div className="hidden lg:block border-r border-slate-200 dark:border-slate-700 pr-1 mr-1">
              <ThemeSwitcher />
            </div>

            <div className="hidden sm:block border-r border-slate-200 dark:border-slate-700 pr-1 mr-1">
              <LanguageSwitcher />
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2.5 hover:bg-slate-200 dark:hover:bg-white/10 rounded-xl transition-all active:scale-95 group"
              >
                <Bell className="h-5 w-5 text-slate-600 dark:text-slate-400 group-hover:scale-110" />
                <span className="absolute top-2 right-2 h-2.5 w-2.5 bg-rose-600 border-2 border-white dark:border-slate-900 rounded-full shadow-lg shadow-rose-600/30"></span>
              </button>
              
              <NotificationsPanel
                isOpen={showNotifications}
                onClose={() => setShowNotifications(false)}
              />
            </div>
          </div>


        </div>
      </div>
    </header>
  );
};
