import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard | BillingPro",
  description: "Real-time sales, inventory, and analytics overview for your business.",
};

export default function DashboardPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
