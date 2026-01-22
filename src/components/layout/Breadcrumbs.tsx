"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home, ShoppingCart, Package, Users, FileText, Settings, BarChart3, Sparkles, Wallet, Store, TrendingUp, Warehouse, CalendarClock } from "lucide-react";
import { useLayout } from "@/context/LayoutContext";

// Map route segments to icons
const getIconForSegment = (segment: string) => {
  const iconMap: Record<string, React.ElementType> = {
    'pos': ShoppingCart,
    'sales': FileText,
    'quotations': TrendingUp,
    'products': Package,
    'catalog': Package,
    'inventory': Warehouse,
    'purchases': Sparkles,
    'payments': Wallet,
    'suppliers': Store,
    'customers': Users,
    'finance': Wallet,
    'expenses': Wallet,
    'day-close': CalendarClock,
    'analytics': TrendingUp,
    'reports': BarChart3,
    'settings': Settings,
    'stores': Store,
    'users': Users,
    'business': Settings,
  };
  
  return iconMap[segment] || FileText;
};

export const Breadcrumbs = () => {
  const pathname = usePathname();
  const { settings } = useLayout();

  if (!settings.showBreadcrumbs) return null;

  const paths = pathname.split("/").filter(Boolean);
  
  const breadcrumbs = paths.map((path, index) => {
    const href = "/" + paths.slice(0, index + 1).join("/");
    const label = path
      .split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
    
    const Icon = getIconForSegment(path);
    
    return { href, label, Icon };
  });

  return (
    <nav className="flex items-center gap-2 text-sm mb-6 px-1">
      <Link
        href="/dashboard"
        className="group flex items-center gap-2 px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
      >
        <Home className="h-4 w-4 transition-transform group-hover:scale-110" />
        <span className="hidden sm:inline font-medium">Home</span>
      </Link>
      
      {breadcrumbs.map((crumb, index) => (
        <div key={crumb.href} className="flex items-center gap-2">
          <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
          {index === breadcrumbs.length - 1 ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/5 border border-primary/10">
              <crumb.Icon className="h-4 w-4 text-primary" />
              <span className="font-bold text-foreground">{crumb.label}</span>
            </div>
          ) : (
            <Link
              href={crumb.href}
              className="group flex items-center gap-2 px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
            >
              <crumb.Icon className="h-4 w-4 transition-transform group-hover:scale-110" />
              <span className="font-medium">{crumb.label}</span>
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
};
