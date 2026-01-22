import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register | BillingPro",
  description: "Start your free trial today. Create your retail business account in minutes.",
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
