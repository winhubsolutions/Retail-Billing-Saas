"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { BottomNav } from "@/components/layout/BottomNav";
import { QuickActions } from "@/components/layout/QuickActions";
import { usePathname } from "next/navigation";
import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

export default function DashboardClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // Close sidebar on navigation to prevent mobile UX lag
    if (isSidebarOpen) {
      Promise.resolve().then(() => setIsSidebarOpen(false));
    }
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-500 overflow-hidden relative">
      {/* Desktop Navigation */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Mobile Drawer - Enhanced Glassmorphism */}
      <div className={cn(
        "fixed inset-0 z-[100] md:hidden transition-all duration-500",
        isSidebarOpen ? "visible" : "invisible"
      )}>
        <div 
          className={cn(
            "absolute inset-0 bg-slate-900/40 backdrop-blur-md transition-opacity duration-500",
            isSidebarOpen ? "opacity-100" : "opacity-0"
          )}
          onClick={() => setIsSidebarOpen(false)}
        />
        <div className={cn(
          "absolute left-4 top-4 bottom-4 w-[280px] transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]",
          isSidebarOpen ? "translate-x-0" : "-translate-x-[120%]"
        )}>
           <Sidebar />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-72 relative transition-all duration-200">
        <TopBar onMenuClick={() => setIsSidebarOpen(true)} />

        <main className="flex-1 p-4 md:p-6 pt-16 md:pt-20 overflow-y-auto h-screen custom-scrollbar relative z-10">
          <PermissionGuard>
            <div className="max-w-7xl mx-auto animate-in fade-in duration-200">
               {children}
            </div>
          </PermissionGuard>
        </main>

        <div className="md:hidden">
            <QuickActions />
            <BottomNav />
        </div>
      </div>
    </div>
  );
}
