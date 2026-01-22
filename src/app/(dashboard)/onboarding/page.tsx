"use client";

import { PageHeader } from "@/components/common/PageHeader";
import { Store, ArrowRight, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function OnboardingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-card p-8 rounded-3xl border shadow-2xl space-y-8 text-center">
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <Store className="h-10 w-10 text-primary" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Setup your business</h1>
          <p className="text-muted-foreground">Just a few more details to get your billing system ready.</p>
        </div>
        
        <div className="text-left space-y-4">
            <div className="flex items-center gap-4 p-4 border rounded-xl hover:bg-muted/50 transition-colors cursor-pointer group">
                <CheckCircle2 className="h-6 w-6 text-green-500" />
                <div className="flex-1">
                    <p className="font-bold">Business Registered</p>
                    <p className="text-xs text-muted-foreground">Complete</p>
                </div>
            </div>
             <div className="flex items-center gap-4 p-4 border rounded-xl hover:bg-muted/50 transition-colors cursor-pointer group">
                <div className="h-6 w-6 border-2 rounded-full border-primary flex items-center justify-center text-xs font-bold text-primary">2</div>
                <div className="flex-1">
                    <p className="font-bold">Setup Inventory</p>
                    <p className="text-xs text-muted-foreground">Define your first categories</p>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-all" />
            </div>
        </div>

        <button 
          onClick={() => router.push("/dashboard")}
          className="w-full bg-primary text-primary-foreground py-4 rounded-2xl font-black shadow-lg hover:shadow-primary/30 transition-all"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}
