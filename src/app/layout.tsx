import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { StoreProvider } from "@/context/StoreContext";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: {
    default: "BillingPro | Modern Retail Billing & POS SaaS",
    template: "%s | BillingPro"
  },
  description: "The ultimate SaaS platform for retail billing, POS, inventory, and customer management. Fast, secure, and built to scale for modern businesses.",
  keywords: ["POS", "Retail Billing", "Inventory Management", "SaaS", "Billing Software", "GST Billing"],
  authors: [{ name: "BillingPro Team" }],
  creator: "BillingPro",
  metadataBase: new URL("https://billingpro.com"),
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://billingpro.com",
    title: "BillingPro | Modern Retail Billing & POS SaaS",
    description: "Empower your retail business with our high-performance POS and billing solution.",
    siteName: "BillingPro",
  },
  twitter: {
    card: "summary_large_image",
    title: "BillingPro | Modern Retail Billing & POS SaaS",
    description: "The ultimate SaaS platform for retail billing, POS, inventory, and customer management.",
    creator: "@billingpro",
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/icon.png",
    apple: "/apple-icon.png",
  },
};

export const viewport = {
  themeColor: "#3b82f6",
  width: "device-width",
  initialScale: 1,
};

import { ThemeProvider } from "@/context/ThemeContext";
import { LayoutProvider } from "@/context/LayoutContext";
import { CommandPalette } from "@/components/ui/CommandPalette";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} ${jakarta.variable} font-sans min-h-screen bg-background text-foreground antialiased`}>
        <ThemeProvider>
          <LayoutProvider>
            <AuthProvider>
              <LanguageProvider>
                <StoreProvider>
                  {children}
                  <Toaster position="top-right" richColors />
                  <CommandPalette />
                </StoreProvider>
              </LanguageProvider>
            </AuthProvider>
          </LayoutProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
