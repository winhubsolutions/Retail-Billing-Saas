"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { KeyboardShortcutsModal } from "@/components/ui/KeyboardShortcutsModal";
import { useLayout } from "@/context/LayoutContext";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { settings } = useLayout();

  return (
    <div className="min-h-screen bg-background">
      {/* Keyboard Shortcuts Modal */}
      <KeyboardShortcutsModal />

      {/* Sidebar */}
      <Sidebar />

      {/* TopBar */}
      <TopBar />

      {/* Main Content */}
      <main
        className={cn(
          "transition-all duration-300",
          settings.sidebarCollapsed ? "ml-0" : "ml-[var(--sidebar-width)]",
          settings.compactHeader ? "pt-20" : "pt-28"
        )}
      >
        <div className="p-6">
          <Breadcrumbs />
          {children}
        </div>
      </main>
    </div>
  );
};
