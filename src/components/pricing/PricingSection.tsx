"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import axios from "axios";
import { Check } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface PlanFeature {
    name: string;
    included: boolean;
}

interface Plan {
    id: string;
    name: string;
    price: number;
    description: string;
    popular: boolean;
    features: PlanFeature[];
}

export function PricingSection() {
  const [period, setPeriod] = useState<"monthly" | "yearly">("monthly");
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPlans() {
      try {
        const res = await axios.get("/api/saas-admin/plans");
        setPlans(res.data);
      } catch (error) {
        console.error("Failed to fetch plans:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchPlans();
  }, []);

  if (loading) {
      return (
          <div className="py-20 flex items-center justify-center">
              <div className="animate-pulse flex flex-col items-center gap-4">
                  <div className="h-12 w-12 bg-slate-200 rounded-full"></div>
                  <div className="h-4 w-32 bg-slate-200 rounded"></div>
              </div>
          </div>
      );
  }

  return (
    <div className="py-24 lg:py-32" id="pricing">
      <div className="container px-6 mx-auto">
        <div className="flex flex-col items-center justify-center space-y-6 text-center mb-20 max-w-3xl mx-auto">
          <div className="inline-block rounded-full bg-primary/10 border border-primary/20 px-4 py-1.5 text-xs font-black text-primary uppercase tracking-widest">
            Simple & Transparent
          </div>
          <h2 className="text-4xl md:text-6xl font-black tracking-tight text-slate-900 leading-tight">
            Plans that Grow with <span className="text-gradient">Your Vision</span>
          </h2>
          <p className="text-lg text-slate-500 font-medium max-w-xl">
            Start for free and unlock enterprise-grade capabilities as you scale. No hidden fees, no complex contracts.
          </p>

          <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 mt-6 relative">
            <button 
              onClick={() => setPeriod("monthly")}
              className={`relative z-10 px-8 py-2.5 rounded-xl text-sm font-black transition-all ${period === 'monthly' ? 'text-white' : 'text-slate-500 hover:text-slate-900'}`}
            >
              {period === 'monthly' && <div className="absolute inset-0 bg-slate-900 rounded-xl -z-10 shadow-xl shadow-slate-900/20" />}
              Monthly
            </button>
            <button 
              onClick={() => setPeriod("yearly")}
              className={`relative z-10 px-8 py-2.5 rounded-xl text-sm font-black transition-all ${period === 'yearly' ? 'text-white' : 'text-slate-500 hover:text-slate-900'}`}
            >
              {period === 'yearly' && <div className="absolute inset-0 bg-slate-900 rounded-xl -z-10 shadow-xl shadow-slate-900/20" />}
              Yearly <span className="text-[10px] text-green-400 font-black ml-1">-20%</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {plans.map((plan) => {
            const price = period === "yearly" ? plan.price * 10 : plan.price; 

            return (
              <div 
                key={plan.id}
                className={clsx(
                  "premium-card p-10 group flex flex-col",
                  plan.popular && "border-primary/20 ring-4 ring-primary/5 scale-[1.05] z-10 shadow-primary/10"
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20">
                    Recommended
                  </div>
                )}

                <div className="mb-10">
                  <h3 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4">{plan.name}</h3>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-5xl font-black text-slate-900">
                      {formatCurrency(price)}
                    </span>
                    <span className="text-slate-400 font-black text-xs uppercase tracking-widest">
                      / {period === "yearly" ? "yr" : "mo"}
                    </span>
                  </div>
                  <p className="text-slate-500 font-medium mt-6 text-sm leading-relaxed">{plan.description}</p>
                </div>

                <div className="h-[1px] w-full bg-slate-100 mb-10" />

                <ul className="space-y-5 mb-12 flex-1">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-4 text-sm font-bold text-slate-600">
                      <div className={clsx(
                        "h-6 w-6 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                        feature.included ? "bg-green-100 text-green-600" : "bg-slate-50 text-slate-300"
                      )}>
                        {feature.included ? <Check className="h-4 w-4 stroke-[3]" /> : <div className="h-1.5 w-1.5 rounded-full bg-current" />}
                      </div>
                      <span className={clsx(!feature.included && "text-slate-300 line-through")}>
                        {feature.name}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/register"
                  className={clsx(
                    "w-full py-4 px-6 rounded-2xl text-center font-black text-sm uppercase tracking-widest transition-all active:scale-[0.98]",
                    plan.popular 
                      ? "bg-primary text-white shadow-2xl shadow-primary/20 hover:bg-slate-900 hover:shadow-slate-900/20" 
                      : "bg-slate-100 text-slate-900 hover:bg-slate-200"
                  )}
                >
                  Get Started
                </Link>
              </div>
            );
          })}
        </div>
        
        <div className="mt-20 text-center">
            <p className="text-slate-400 font-bold text-sm">
                Need a custom plan? <Link href="#" className="text-primary hover:underline underline-offset-4">Talk to an expert</Link>
            </p>
        </div>
      </div>
    </div>
  );
}
