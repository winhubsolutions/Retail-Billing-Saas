import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "POS Billing",
  description: "Fast and reliable point of sale billing interface.",
};

export default function POSLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
