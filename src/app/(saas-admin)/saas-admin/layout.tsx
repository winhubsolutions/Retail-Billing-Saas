import type { Metadata } from "next";
import { PermissionGuard } from "@/components/auth/PermissionGuard";

export const metadata: Metadata = {
  title: "SaaS Control Center",
  description: "Advanced administrative dashboard for platform management, analytics, and business scaling.",
};

export default function SaaSAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PermissionGuard>
        {children}
    </PermissionGuard>
  );
}
