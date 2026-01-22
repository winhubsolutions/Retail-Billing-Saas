import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings",
  description: "Configure your business profile, tax settings, and preferences.",
};

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
