"use client";

import { useLayout } from "@/context/LayoutContext";
import { Settings2, Maximize2, Minimize2, Type, Layout, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

export const LayoutCustomizer = () => {
  const { settings, updateSettings } = useLayout();
  const [isOpen, setIsOpen] = useState(false);

  const densityOptions = [
    { value: "compact" as const, label: "Compact", icon: Minimize2 },
    { value: "comfortable" as const, label: "Comfortable", icon: Layout },
    { value: "spacious" as const, label: "Spacious", icon: Maximize2 },
  ];

  const sidebarOptions = [
    { value: "narrow" as const, label: "Narrow" },
    { value: "default" as const, label: "Default" },
    { value: "wide" as const, label: "Wide" },
  ];

  const fontSizeOptions = [
    { value: "small" as const, label: "Small" },
    { value: "medium" as const, label: "Medium" },
    { value: "large" as const, label: "Large" },
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-muted/50 hover:bg-muted rounded-xl border border-border/50 transition-all font-bold text-xs uppercase tracking-wider"
      >
        <Settings2 className="h-4 w-4" />
        <span className="hidden sm:inline">Layout</span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute bottom-full left-0 mb-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-[60] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm uppercase tracking-wider">
                Layout Settings
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                ✕
              </button>
            </div>

            {/* Density */}
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                Density
              </label>
              <div className="grid grid-cols-3 gap-2">
                {densityOptions.map((option) => {
                  const Icon = option.icon;
                  const isSelected = settings.density === option.value;
                  
                  return (
                    <button
                      key={option.value}
                      onClick={() => updateSettings({ density: option.value })}
                      className={cn(
                        "relative p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2",
                        isSelected
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      {isSelected && (
                        <div className="absolute top-1 right-1 h-4 w-4 bg-primary rounded-full flex items-center justify-center">
                          <Check className="h-2.5 w-2.5 text-primary-foreground" />
                        </div>
                      )}
                      <Icon className="h-5 w-5" />
                      <span className="text-[10px] font-bold">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sidebar Width */}
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                Sidebar Width
              </label>
              <div className="grid grid-cols-3 gap-2">
                {sidebarOptions.map((option) => {
                  const isSelected = settings.sidebarWidth === option.value;
                  
                  return (
                    <button
                      key={option.value}
                      onClick={() => updateSettings({ sidebarWidth: option.value })}
                      className={cn(
                        "relative p-2 rounded-lg border-2 transition-all text-xs font-bold",
                        isSelected
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      {isSelected && (
                        <Check className="absolute top-1 right-1 h-3 w-3 text-primary" />
                      )}
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Font Size */}
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <Type className="h-3 w-3" /> Font Size
              </label>
              <div className="grid grid-cols-3 gap-2">
                {fontSizeOptions.map((option) => {
                  const isSelected = settings.fontSize === option.value;
                  
                  return (
                    <button
                      key={option.value}
                      onClick={() => updateSettings({ fontSize: option.value })}
                      className={cn(
                        "relative p-2 rounded-lg border-2 transition-all text-xs font-bold",
                        isSelected
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      {isSelected && (
                        <Check className="absolute top-1 right-1 h-3 w-3 text-primary" />
                      )}
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Toggle Options */}
            <div className="space-y-2 pt-2 border-t border-border">
              <label className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 cursor-pointer">
                <span className="text-xs font-bold">Show Breadcrumbs</span>
                <input
                  type="checkbox"
                  checked={settings.showBreadcrumbs}
                  onChange={(e) => updateSettings({ showBreadcrumbs: e.target.checked })}
                  className="h-4 w-4 rounded border-border"
                />
              </label>
              
              <label className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 cursor-pointer">
                <span className="text-xs font-bold">Compact Header</span>
                <input
                  type="checkbox"
                  checked={settings.compactHeader}
                  onChange={(e) => updateSettings({ compactHeader: e.target.checked })}
                  className="h-4 w-4 rounded border-border"
                />
              </label>
            </div>

            <div className="pt-2 border-t border-border">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                💡 Settings saved automatically
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
