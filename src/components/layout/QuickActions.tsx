import { useState } from "react";
import { Plus, FileText, Package, Users, ShoppingCart, CalendarClock } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

export const QuickActions = () => {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    { name: "New Invoice", icon: FileText, href: "/dashboard/sales/invoices", color: "bg-blue-600", shadow: "shadow-blue-500/20" },
    { name: "POS Billing", icon: ShoppingCart, href: "/dashboard/pos", color: "bg-blue-500", shadow: "shadow-blue-400/20" },
    { name: "Add Product", icon: Package, href: "/dashboard/catalog/products", color: "bg-blue-400", shadow: "shadow-blue-300/20" },
    { name: "Add Customer", icon: Users, href: "/dashboard/customers", color: "bg-blue-300", shadow: "shadow-blue-200/20" },
    { name: "Day Close", icon: CalendarClock, href: "/dashboard/finance/day-close", color: "bg-slate-400", shadow: "shadow-slate-400/20" },
  ];

  return (
    <div className="fixed bottom-8 right-8 z-[60] flex flex-col items-end">
      {/* Action Menu */}
      <div className={cn(
        "flex flex-col gap-3 mb-6 transition-all duration-500 transition-expo",
        isOpen ? "translate-y-0 opacity-100 scale-100" : "translate-y-10 opacity-0 scale-75 pointer-events-none"
      )}>
        {actions.map((action, i) => (
          <Link
            key={i}
            href={action.href}
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-4 group"
            style={{ transitionDelay: `${i * 50}ms` }}
          >
            <span className="bg-card/80 backdrop-blur-md px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-2xl border border-white/10 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0">
              {action.name}
            </span>
            <div className={cn(
              "h-14 w-14 rounded-[1.5rem] flex items-center justify-center text-white shadow-2xl transition-all hover:scale-110 active:scale-90",
              action.color,
              action.shadow
            )}>
              <action.icon className="h-6 w-6" />
            </div>
          </Link>
        ))}
      </div>

      {/* Main Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "h-16 w-16 rounded-[2rem] flex items-center justify-center text-white shadow-2xl transition-all duration-500 active:scale-95 group relative overflow-hidden",
          isOpen ? "bg-slate-900 rotate-45" : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/40"
        )}
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        {isOpen ? (
          <Plus className="h-8 w-8 stroke-[3.5px] rotate-45" />
        ) : (
          <Plus className="h-8 w-8 stroke-[3.5px]" />
        )}
      </button>

      {/* Backdrop for desktop/mobile when open */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-[2px] -z-10 transition-opacity duration-500"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};
