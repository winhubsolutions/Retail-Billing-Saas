// Custom Theme Presets for the Application

export interface ThemeColors {
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  muted: string;
  mutedForeground: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  light: ThemeColors;
  dark: ThemeColors;
}

export const themePresets: ThemePreset[] = [
  {
    id: "default",
    name: "Ocean Blue",
    description: "Professional blue theme with high contrast",
    light: {
      primary: "221.2 83.2% 53.3%",
      primaryForeground: "210 40% 98%",
      secondary: "210 40% 96.1%",
      secondaryForeground: "222.2 47.4% 11.2%",
      accent: "210 40% 96.1%",
      accentForeground: "222.2 47.4% 11.2%",
      muted: "210 40% 96.1%",
      mutedForeground: "215.4 16.3% 46.9%",
    },
    dark: {
      primary: "210 100% 66%",
      primaryForeground: "222 47% 11%",
      secondary: "222 47% 11%",
      secondaryForeground: "210 40% 98%",
      accent: "222 47% 11%",
      accentForeground: "210 40% 98%",
      muted: "222 47% 11%",
      mutedForeground: "215.4 16.3% 56.9%",
    },
  },
  {
    id: "emerald",
    name: "Emerald Forest",
    description: "Fresh green theme for eco-friendly vibes",
    light: {
      primary: "142.1 76.2% 36.3%",
      primaryForeground: "355.7 100% 97.3%",
      secondary: "240 4.8% 95.9%",
      secondaryForeground: "240 5.9% 10%",
      accent: "142.1 76.2% 36.3%",
      accentForeground: "355.7 100% 97.3%",
      muted: "240 4.8% 95.9%",
      mutedForeground: "240 3.8% 46.1%",
    },
    dark: {
      primary: "142.1 70.6% 45.3%",
      primaryForeground: "144.9 80.4% 10%",
      secondary: "240 3.7% 15.9%",
      secondaryForeground: "0 0% 98%",
      accent: "142.1 70.6% 45.3%",
      accentForeground: "144.9 80.4% 10%",
      muted: "240 3.7% 15.9%",
      mutedForeground: "240 5% 64.9%",
    },
  },
  {
    id: "violet",
    name: "Royal Violet",
    description: "Elegant purple theme for premium feel",
    light: {
      primary: "262.1 83.3% 57.8%",
      primaryForeground: "210 20% 98%",
      secondary: "220 14.3% 95.9%",
      secondaryForeground: "220.9 39.3% 11%",
      accent: "262.1 83.3% 57.8%",
      accentForeground: "210 20% 98%",
      muted: "220 14.3% 95.9%",
      mutedForeground: "220 8.9% 46.1%",
    },
    dark: {
      primary: "263.4 70% 50.4%",
      primaryForeground: "210 20% 98%",
      secondary: "215 27.9% 16.9%",
      secondaryForeground: "210 20% 98%",
      accent: "263.4 70% 50.4%",
      accentForeground: "210 20% 98%",
      muted: "215 27.9% 16.9%",
      mutedForeground: "217.9 10.6% 64.9%",
    },
  },
  {
    id: "rose",
    name: "Rose Gold",
    description: "Warm rose theme with modern elegance",
    light: {
      primary: "346.8 77.2% 49.8%",
      primaryForeground: "355.7 100% 97.3%",
      secondary: "240 4.8% 95.9%",
      secondaryForeground: "240 5.9% 10%",
      accent: "346.8 77.2% 49.8%",
      accentForeground: "355.7 100% 97.3%",
      muted: "240 4.8% 95.9%",
      mutedForeground: "240 3.8% 46.1%",
    },
    dark: {
      primary: "346.8 77.2% 49.8%",
      primaryForeground: "355.7 100% 97.3%",
      secondary: "240 3.7% 15.9%",
      secondaryForeground: "0 0% 98%",
      accent: "346.8 77.2% 49.8%",
      accentForeground: "355.7 100% 97.3%",
      muted: "240 3.7% 15.9%",
      mutedForeground: "240 5% 64.9%",
    },
  },
  {
    id: "amber",
    name: "Golden Amber",
    description: "Warm amber theme for cozy atmosphere",
    light: {
      primary: "24.6 95% 53.1%",
      primaryForeground: "26 83.3% 14.1%",
      secondary: "60 4.8% 95.9%",
      secondaryForeground: "24 9.8% 10%",
      accent: "24.6 95% 53.1%",
      accentForeground: "26 83.3% 14.1%",
      muted: "60 4.8% 95.9%",
      mutedForeground: "25 5.3% 44.7%",
    },
    dark: {
      primary: "47.9 95.8% 53.1%",
      primaryForeground: "26 83.3% 14.1%",
      secondary: "12 6.5% 15.1%",
      secondaryForeground: "60 9.1% 97.8%",
      accent: "47.9 95.8% 53.1%",
      accentForeground: "26 83.3% 14.1%",
      muted: "12 6.5% 15.1%",
      mutedForeground: "24 5.4% 63.9%",
    },
  },
  {
    id: "slate",
    name: "Slate Gray",
    description: "Neutral slate theme for minimalist design",
    light: {
      primary: "215.4 16.3% 46.9%",
      primaryForeground: "210 20% 98%",
      secondary: "210 40% 96.1%",
      secondaryForeground: "222.2 47.4% 11.2%",
      accent: "210 40% 96.1%",
      accentForeground: "222.2 47.4% 11.2%",
      muted: "210 40% 96.1%",
      mutedForeground: "215.4 16.3% 46.9%",
    },
    dark: {
      primary: "215 20.2% 65.1%",
      primaryForeground: "222.2 47.4% 11.2%",
      secondary: "217.2 32.6% 17.5%",
      secondaryForeground: "210 40% 98%",
      accent: "217.2 32.6% 17.5%",
      accentForeground: "210 40% 98%",
      muted: "217.2 32.6% 17.5%",
      mutedForeground: "215 20.2% 65.1%",
    },
  },
  {
    id: "cyberpunk",
    name: "Neon Matrix",
    description: "Futuristic high-contrast neon theme",
    light: {
      primary: "326 100% 50%",
      primaryForeground: "0 0% 100%",
      secondary: "180 100% 50%",
      secondaryForeground: "0 0% 0%",
      accent: "326 100% 50%",
      accentForeground: "0 0% 100%",
      muted: "240 5% 96%",
      mutedForeground: "240 4% 46%",
    },
    dark: {
      primary: "326 100% 60%",
      primaryForeground: "326 100% 10%",
      secondary: "180 100% 50%",
      secondaryForeground: "180 100% 10%",
      accent: "180 100% 50%",
      accentForeground: "0 0% 0%",
      muted: "240 10% 4%",
      mutedForeground: "240 5% 65%",
    },
  },
  {
    id: "midnight",
    name: "Midnight Onyx",
    description: "Blackout theme for OLED perfection",
    light: {
      primary: "0 0% 0%",
      primaryForeground: "0 0% 100%",
      secondary: "240 5% 96%",
      secondaryForeground: "0 0% 0%",
      accent: "0 0% 0%",
      accentForeground: "0 0% 100%",
      muted: "240 5% 96%",
      mutedForeground: "240 4% 46%",
    },
    dark: {
      primary: "0 0% 100%",
      primaryForeground: "0 0% 0%",
      secondary: "0 0% 5%",
      secondaryForeground: "0 0% 100%",
      accent: "0 0% 100%",
      accentForeground: "0 0% 0%",
      muted: "0 0% 2%",
      mutedForeground: "0 0% 60%",
    },
  },
];

export function applyThemePreset(presetId: string, mode: "light" | "dark") {
  const preset = themePresets.find((p) => p.id === presetId);
  if (!preset) return;

  const colors = mode === "light" ? preset.light : preset.dark;
  const root = document.documentElement;

  Object.entries(colors).forEach(([key, value]) => {
    const cssVar = `--${key.replace(/([A-Z])/g, "-$1").toLowerCase()}`;
    root.style.setProperty(cssVar, value);
  });
}
