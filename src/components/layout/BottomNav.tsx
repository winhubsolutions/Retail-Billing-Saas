"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Settings,
  Plus
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { name: "Home", icon: LayoutDashboard, href: "/dashboard" },
  { name: "Products", icon: Package, href: "/dashboard/catalog/products" },
  { name: "POS", icon: ShoppingCart, href: "/dashboard/pos", highlight: true },
  { name: "Orders", icon: ShoppingCart, href: "/dashboard/sales/invoices" },
  { name: "More", icon: Settings, href: "/dashboard/settings/business" },
];

export const BottomNav = () => {
  const pathname = usePathname();

  return (
    <div className="md:hidden fixed bottom-6 left-6 right-6 h-16 bg-slate-900/90 backdrop-blur-xl rounded-[2rem] z-50 px-8 border border-white/10 shadow-2xl">
      <div className="flex items-center justify-between h-full relative">
        {items.map((item) => {
          const isActive = pathname === item.href;
          
          if (item.highlight) {
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className="relative -top-8"
              >
                <div className="h-16 w-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white border-4 border-[#F1F4F9] shadow-xl shadow-blue-500/30 hover:scale-105 active:scale-95 transition-all">
                  <Plus className="h-7 w-7 stroke-[3px]" />
                </div>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 transition-all duration-300",
                isActive ? "text-blue-400 scale-110" : "text-slate-500 hover:text-slate-300"
              )}
            >
              <item.icon className={cn("h-5 w-5", isActive && "stroke-[2.5px]")} />
              <span className="text-[8px] font-black uppercase tracking-widest">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
