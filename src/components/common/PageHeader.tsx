import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, description, action, breadcrumbs }) => {
  return (
   <div className="flex flex-col gap-6 mb-12 animate-in fade-in slide-in-from-top-4 duration-1000 relative">
      {/* Dynamic Background Title Effect */}
      <div className="absolute -top-14 left-0 w-full overflow-hidden pointer-events-none select-none -z-10 opacity-[0.02] dark:opacity-[0.05]">
         <h2 className="text-[140px] font-black uppercase tracking-tighter whitespace-nowrap leading-none transition-all duration-1000 text-slate-900 dark:text-white">
            {title}
         </h2>
      </div>

      {breadcrumbs && (
        <nav className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2 relative z-10">
          <Link href="/dashboard" className="hover:text-blue-600 transition-all flex items-center gap-2 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md px-4 py-2 rounded-full border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
             <Home className="h-3 w-3" />
             Matrix Core
          </Link>
          {breadcrumbs.map((item, index) => (
            <React.Fragment key={index}>
              <ChevronRight className="h-3 w-3 text-slate-300" />
              {item.href ? (
                <Link href={item.href} className="hover:text-blue-600 transition-all">
                  {item.label}
                </Link>
              ) : (
                <span className="text-slate-900 dark:text-white/80">{item.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}
      
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
        <div className="space-y-3">
           <div className="flex items-center gap-5">
              <div className="h-10 w-2 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full shadow-[0_0_15px_rgba(37,99,235,0.4)]" />
              <div className="flex flex-col">
                 <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-[base] uppercase leading-none drop-shadow-sm">{title}</h1>
              </div>
           </div>
           {description && (
             <p className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-[0.4em] max-w-2xl leading-relaxed ml-7">
               {description}
             </p>
           )}
        </div>
        
        {action && (
          <div className="flex items-center gap-3 lg:ml-auto">
             {action}
          </div>
        )}
      </div>
      
      <div className="h-px w-full bg-gradient-to-r from-slate-200/50 via-slate-200/50 to-transparent dark:from-slate-800 dark:via-slate-800 mt-2 relative z-10" />
    </div>
  );
};
