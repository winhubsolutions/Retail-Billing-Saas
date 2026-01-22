"use client";

import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
  className
}: EmptyStateProps) => {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in-95 duration-500",
      className
    )}>
      <div className="h-20 w-20 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-slate-800 flex items-center justify-center mb-6 shadow-sm group">
        <Icon className="h-10 w-10 text-slate-300 dark:text-slate-600 group-hover:scale-110 transition-transform duration-300" />
      </div>
      <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">
        {title}
      </h3>
      <p className="text-sm font-medium text-slate-400 max-w-sm leading-relaxed mb-8">
        {description}
      </p>
      {action && (
        <div className="transition-all hover:scale-105 active:scale-95">
          {action}
        </div>
      )}
    </div>
  );
};
