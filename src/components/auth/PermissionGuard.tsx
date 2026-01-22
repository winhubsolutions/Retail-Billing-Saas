"use client";

import { useAuth } from "@/context/AuthContext";
import { canAccessRoute, Role } from "@/lib/permissions";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2, ShieldAlert } from "lucide-react";

export function PermissionGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isAuthorized = user ? canAccessRoute(user.role as Role, pathname) : false;

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-muted-foreground font-black uppercase tracking-widest text-xs animate-pulse">Verifying Permissions...</p>
      </div>
    );
  }

  if (!user) return null;

  if (!isAuthorized) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center text-center p-6 space-y-6">
        <div className="h-20 w-20 bg-red-50 rounded-full flex items-center justify-center text-red-500 animate-bounce">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight">Access Denied</h2>
          <p className="text-muted-foreground max-w-sm mx-auto font-bold mt-2">
            You don&apos;t have the required permissions to access this feature. Please contact your administrator.
          </p>
        </div>
        <button 
          onClick={() => router.push("/dashboard")}
          className="bg-primary text-primary-foreground px-8 py-3 rounded-2xl font-black shadow-lg shadow-primary/20 hover:-translate-y-1 transition-all"
        >
          BACK TO DASHBOARD
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
