import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Team Management",
  description: "Manage your business staff, roles, and permissions.",
};

export default function TeamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
