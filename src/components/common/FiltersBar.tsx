"use client";

import { Search, Filter, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterOption {
  label: string;
  value: string;
}

interface FiltersBarProps {
  searchPlaceHolder?: string;
  onSearchChange: (value: string) => void;
  searchValue: string;
  filters?: {
    label: string;
    options: FilterOption[];
    value: string;
    onChange: (value: string) => void;
  }[];
  onClear?: () => void;
  className?: string;
}

export const FiltersBar = ({
  searchPlaceHolder = "Search...",
  onSearchChange,
  searchValue,
  filters = [],
  onClear,
  className
}: FiltersBarProps) => {
  return (
    <div className={cn(
      "flex flex-col md:flex-row items-center justify-between gap-4 p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm mb-6",
      className
    )}>
      {/* Search Input */}
      <div className="relative w-full md:w-96 group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
        <input
          type="text"
          placeholder={searchPlaceHolder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-medium outline-none ring-1 ring-slate-100 dark:ring-slate-700 focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-400"
        />
        {searchValue && (
          <button
            onClick={() => onSearchChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors"
          >
            <X className="h-3 w-3 text-slate-400" />
          </button>
        )}
      </div>

      {/* Filters & Actions */}
      <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
        {filters.map((filter, index) => (
          <div key={index} className="relative group min-w-[120px]">
            <select
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
              className="appearance-none w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl py-3 pl-4 pr-10 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 outline-none cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              <option value="">{filter.label}</option>
              {filter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>
        ))}
        
        {onClear && (
           <button
             onClick={onClear}
             className="px-4 py-3 text-xs font-bold text-slate-400 hover:text-rose-500 uppercase tracking-wider transition-colors whitespace-nowrap"
           >
             Reset Filters
           </button>
        )}
      </div>
    </div>
  );
};


