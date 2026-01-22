import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Inventory & Products",
  description: "Manage your product catalog, stock levels, and categories.",
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
