"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type LayoutDensity = "comfortable" | "compact" | "spacious";
export type SidebarWidth = "default" | "wide" | "narrow";
export type FontSize = "small" | "medium" | "large";

interface LayoutSettings {
  density: LayoutDensity;
  sidebarWidth: SidebarWidth;
  fontSize: FontSize;
  sidebarCollapsed: boolean;
  showBreadcrumbs: boolean;
  compactHeader: boolean;
}

interface LayoutContextType {
  settings: LayoutSettings;
  updateSettings: (settings: Partial<LayoutSettings>) => void;
  toggleSidebar: () => void;
}

const defaultSettings: LayoutSettings = {
  density: "comfortable",
  sidebarWidth: "default",
  fontSize: "medium",
  sidebarCollapsed: false,
  showBreadcrumbs: true,
  compactHeader: false,
};

const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

export const LayoutProvider = ({ children }: { children: React.ReactNode }) => {
  const [settings, setSettings] = useState<LayoutSettings>(defaultSettings);
  const [mounted, setMounted] = useState(false);

  // Load saved settings on mount
  useEffect(() => {
    const saved = localStorage.getItem("layoutSettings");
    if (saved) {
      try {
        // eslint-disable-next-line
        setSettings(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse layout settings:", e);
      }
    }
    setMounted(true);
  }, []);

  // Apply settings to document
  useEffect(() => {
    if (!mounted) return;

    const root = document.documentElement;

    // Apply density
    root.setAttribute("data-density", settings.density);

    // Apply font size
    const fontSizes = {
      small: "14px",
      medium: "16px",
      large: "18px",
    };
    root.style.fontSize = fontSizes[settings.fontSize];

    // Apply sidebar width
    const sidebarWidths = {
      narrow: "240px",
      default: "288px",
      wide: "320px",
    };
    root.style.setProperty("--sidebar-width", sidebarWidths[settings.sidebarWidth]);

    // Save to localStorage
    localStorage.setItem("layoutSettings", JSON.stringify(settings));
  }, [settings, mounted]);

  const updateSettings = (newSettings: Partial<LayoutSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const toggleSidebar = () => {
    setSettings((prev) => ({ ...prev, sidebarCollapsed: !prev.sidebarCollapsed }));
  };

  return (
    <LayoutContext.Provider value={{ settings, updateSettings, toggleSidebar }}>
      {children}
    </LayoutContext.Provider>
  );
};

export const useLayout = () => {
  const context = useContext(LayoutContext);
  if (context === undefined) {
    throw new Error("useLayout must be used within a LayoutProvider");
  }
  return context;
};
