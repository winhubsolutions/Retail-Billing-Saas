"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { applyThemePreset } from "@/lib/theme-presets";

type Theme = "dark" | "light" | "system";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  preset: string;
  setPreset: (presetId: string) => void;
  resetTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setThemeState] = useState<Theme>("light");
  const [preset, setPresetState] = useState<string>("default");
  const [mounted, setMounted] = useState(false);

  // Initialize theme and preset on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as Theme | null;
    const savedPreset = localStorage.getItem("themePreset");
    

    // eslint-disable-next-line
    if (savedTheme) setThemeState(savedTheme);
    if (savedPreset) setPresetState(savedPreset);
    
    setMounted(true);
  }, []);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem("theme", newTheme);
  };

  const setPreset = (newPreset: string) => {
    setPresetState(newPreset);
    localStorage.setItem("themePreset", newPreset);
  };

  const resetTheme = () => {
    setTheme("system");
    setPreset("default");
  };

  // Apply visual changes whenever theme or preset changes
  useEffect(() => {
    if (!mounted) return;

    const root = window.document.documentElement;
    
    // 1. Handle Class Lists for Dark Mode
    root.classList.remove("light", "dark");

    let activeMode: "light" | "dark";
    
    if (theme === "system") {
      activeMode = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    } else {
      activeMode = theme;
    }
    
    root.classList.add(activeMode);
    
    // 2. Apply CSS Variables for Color Preset
    applyThemePreset(preset, activeMode);

  }, [theme, preset, mounted]);

  // Listen for system preference changes if in system mode
  useEffect(() => {
    if (theme !== "system") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      // Trigger re-run of main effect by just invalidating/forcing update if needed
      // Actually, since the main effect depends on 'theme', it won't re-run just because media query changed
      // We need to handle this dynamic update.
      const root = window.document.documentElement;
       root.classList.remove("light", "dark");
       const newMode = mediaQuery.matches ? "dark" : "light";
       root.classList.add(newMode);
       applyThemePreset(preset, newMode);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme, preset]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, preset, setPreset, resetTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
