# 🎨 Theme & Layout Customization System

## Overview

Complete customization system for the Retail Billing SaaS with theme presets, layout controls, and responsive sidebar/topbar navigation.

---

## 🌈 Theme System

### Theme Modes

- **Light Mode** - Clean, professional light theme
- **Dark Mode** - Eye-friendly dark theme
- **System Mode** - Follows OS preference

### Color Presets (6 Options)

1. **🌊 Ocean Blue** (Default) - Professional blue with high contrast
2. **🌲 Emerald Forest** - Fresh green for eco-friendly vibes
3. **👑 Royal Violet** - Elegant purple for premium feel
4. **🌹 Rose Gold** - Warm rose with modern elegance
5. **⚡ Golden Amber** - Warm amber for cozy atmosphere
6. **🗿 Slate Gray** - Neutral slate for minimalist design

### Components

- `ThemeSwitcher.tsx` - Light/Dark/System toggle
- `ThemeCustomizer.tsx` - Color preset selector
- `ThemeContext.tsx` - Theme state management
- `theme-presets.ts` - Color definitions

---

## 📐 Layout System

### Density Options

- **Compact** - Tighter spacing (0.75rem unit)
- **Comfortable** - Balanced spacing (1rem unit) - Default
- **Spacious** - Generous spacing (1.25rem unit)

### Sidebar Width

- **Narrow** - 240px
- **Default** - 288px
- **Wide** - 320px

### Font Size

- **Small** - 14px
- **Medium** - 16px - Default
- **Large** - 18px

### Toggle Options

- Show/Hide Breadcrumbs
- Compact Header Mode

### Components

- `LayoutCustomizer.tsx` - Layout controls UI
- `LayoutContext.tsx` - Layout state management

---

## 🧭 Navigation System

### Sidebar

**Location:** Left side, collapsible
**Features:**

- Categorized menu structure (Operations, Inventory, Records, Intelligence, System)
- Role-based access control
- Active route highlighting
- Smooth collapse/expand animations
- Theme & Layout controls at bottom
- User profile section

**Menu Categories:**

1. **Operations**
   - Overview
   - POS Billing
   - Sales Overview
   - Quotations

2. **Inventory**
   - Products
   - Stock Log
   - Purchases
   - Supplier Payments
   - Suppliers

3. **Records**
   - Customers
   - Expenses
   - Day Closing

4. **Intelligence**
   - Analytics
   - Reports

5. **System**
   - Stores
   - Teams
   - Configuration

### TopBar

**Location:** Top, fixed
**Features:**

- Hamburger menu (sidebar toggle)
- Global search bar
- Theme switcher (desktop)
- Notifications bell
- User menu dropdown
- Responsive design

### DashboardLayout

**Wrapper component** that integrates:

- Sidebar (left)
- TopBar (top)
- Main content area (responsive margins)

---

## 💾 Persistence

All settings are automatically saved to `localStorage`:

- Theme mode (light/dark/system)
- Color preset selection
- Layout density
- Sidebar width
- Font size
- Breadcrumb visibility
- Header compactness
- Sidebar collapsed state

---

## 🎯 Usage

### In Dashboard Pages

```tsx
import { DashboardLayout } from "@/components/layout/DashboardLayout";

export default function MyPage() {
  return (
    <DashboardLayout>
      <h1>Page Content</h1>
    </DashboardLayout>
  );
}
```

### Access Theme

```tsx
import { useTheme } from "@/context/ThemeContext";

const { theme, setTheme } = useTheme();
```

### Access Layout

```tsx
import { useLayout } from "@/context/LayoutContext";

const { settings, updateSettings, toggleSidebar } = useLayout();
```

---

## 📁 File Structure

```
src/
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx (Updated)
│   │   ├── TopBar.tsx (New)
│   │   ├── DashboardLayout.tsx (New)
│   │   └── LayoutCustomizer.tsx (New)
│   └── theme/
│       ├── ThemeSwitcher.tsx (New)
│       └── ThemeCustomizer.tsx (New)
├── context/
│   ├── ThemeContext.tsx (Updated)
│   └── LayoutContext.tsx (New)
├── lib/
│   └── theme-presets.ts (New)
└── app/
    ├── layout.tsx (Updated - Added LayoutProvider)
    └── globals.css (Updated - Added density CSS)
```

---

## 🎨 CSS Variables

### Theme Colors (HSL)

- `--primary`
- `--primary-foreground`
- `--secondary`
- `--accent`
- `--muted`
- `--background`
- `--foreground`

### Layout Variables

- `--sidebar-width` (240px | 288px | 320px)
- `--spacing-unit` (0.75rem | 1rem | 1.25rem)
- `--content-padding` (1rem | 1.5rem | 2rem)

### Data Attributes

- `data-density="compact|comfortable|spacious"`

---

## ✨ Features Highlights

1. **Instant Application** - All changes apply immediately
2. **Persistent State** - Settings survive page refreshes
3. **Responsive Design** - Mobile-friendly with adaptive layouts
4. **Smooth Animations** - 300ms transitions for all changes
5. **Accessibility** - Keyboard navigation support
6. **Role-Based** - Menu items filtered by user permissions
7. **Internationalization Ready** - Translation support built-in

---

## 🚀 Next Steps

To complete the implementation:

1. **Run Prisma Generate**

   ```bash
   npx prisma generate
   ```

2. **Wrap Dashboard Pages** with `DashboardLayout`

3. **Test Customization**
   - Try different themes
   - Adjust layout density
   - Toggle sidebar
   - Test on mobile

---

## 📝 Notes

- CSS warnings for `@theme` and `@apply` are expected (Tailwind v4)
- Prisma type errors will resolve after running `npx prisma generate`
- Theme preset changes sync automatically with light/dark mode
- Sidebar collapse state persists across sessions
