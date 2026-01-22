import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Features",
  description: "Explore the powerful features of BillingPro, including POS, inventory tracking, analytics, and more.",
};

export default function FeaturesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
