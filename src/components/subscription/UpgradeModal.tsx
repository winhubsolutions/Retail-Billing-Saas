"use client";

import { useEffect, useState } from "react";
import { X, Check, Zap, Shield, Star, Crown, Package } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/** ----------------------------
 * ✅ Plan Types (No Any)
 * ---------------------------- */
type PlanPeriod = "monthly" | "yearly";

interface PlanFeature {
  name: string;
  included: boolean;
}

interface Plan {
  id: string;
  name: string;
  price: number;
  period: PlanPeriod;
  popular?: boolean;
  features?: PlanFeature[];
}

/** ----------------------------
 * ✅ Razorpay Types
 * ---------------------------- */
interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string | undefined;
  amount: number;
  currency: string;
  name: string;
  description: string;
  handler: (response: RazorpayResponse) => void;
  prefill?: {
    name?: string;
    email?: string;
  };
  theme?: {
    color?: string;
  };
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => { open: () => void };
  }
}

/** ----------------------------
 * ✅ API Response Type
 * ---------------------------- */
interface CreateOrderResponse {
  id: string;
  amount: number;
  currency: string;
  message?: string;
}

export const UpgradeModal = ({ isOpen, onClose }: UpgradeModalProps) => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [processing, setProcessing] = useState(false);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      fetchPlans();
    }
  }, [isOpen]);

  const fetchPlans = async () => {
    try {
      setLoading(true);

      const res = await axios.get<Plan[]>("/api/saas-admin/plans");
      const paidPlans = res.data.filter((p) => p.price > 0);

      setPlans(paidPlans);

      if (paidPlans.length > 0) {
        setSelectedPlan(paidPlans[0].id);
      } else {
        setSelectedPlan("");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load plans");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const loadRazorpay = () => {
    return new Promise<boolean>((resolve) => {
      // ✅ already loaded (avoid duplicate script)
      if (typeof window !== "undefined" && window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  const handleUpgrade = async () => {
    if (!selectedPlan) {
      toast.error("Please select a plan");
      return;
    }

    setProcessing(true);

    try {
      // ✅ Load Razorpay SDK
      const sdkLoaded = await loadRazorpay();
      if (!sdkLoaded) {
        toast.error("Razorpay SDK failed to load");
        return;
      }

      // ✅ Find selected plan
      const planObj = plans.find((p) => p.id === selectedPlan);
      if (!planObj) {
        toast.error("Invalid plan selected");
        return;
      }

      // ✅ Create Order (backend should convert to paise)
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: selectedPlan,
          amount: planObj.price,
        }),
      });

      const order: CreateOrderResponse = await orderRes.json();

      if (!orderRes.ok) {
        throw new Error(order.message || "Failed to create order");
      }

      // ✅ Razorpay options
      const options: RazorpayOptions = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "Aura Billing",
        description: `Upgrade to ${planObj.name} Matrix`,
        handler: async function () {
          toast.success("Transaction Synced! Upgrading matrix...");

          setTimeout(() => {
            router.push("/dashboard/subscription/success");
          }, 1200);

          onClose();
        },
        prefill: {
          name: "Aura Administrator",
          email: "admin@aurabilling.com",
        },
        theme: {
          color: "#2563eb",
        },
      };

      // ✅ Open Razorpay
      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error: unknown) {
      console.error(error);
      const msg =
        error instanceof Error ? error.message : "Payment initialization protocol failed";
      toast.error(msg);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2.5rem] p-2 border border-slate-200 dark:border-slate-800 shadow-2xl relative flex flex-col md:flex-row">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full z-10 transition-colors"
        >
          <X className="h-5 w-5 text-slate-500 dark:text-slate-400" />
        </button>

        {/* Left Side - Visual */}
        <div className="w-full md:w-2/5 bg-slate-950 text-white p-10 rounded-[2rem] flex flex-col justify-between relative overflow-hidden ring-1 ring-white/10">
          <div className="absolute top-0 right-0 h-64 w-64 bg-blue-600/20 rounded-full blur-[80px] -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 h-64 w-64 bg-indigo-600/20 rounded-full blur-[80px] -ml-32 -mb-32"></div>

          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 bg-blue-500/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-blue-500/20 text-blue-400 shadow-lg shadow-blue-500/10">
              <Crown className="h-3 w-3" /> Enterprise Tier
            </div>

            <h2 className="text-3xl font-black leading-tight tracking-tight">
              Unlock the full power of <span className="text-blue-500">Aura Billing</span>
            </h2>

            <p className="text-slate-400 font-bold text-xs uppercase tracking-wider leading-relaxed">
              Deploy advanced BI clusters, unlimited node access, and priority support to scale your enterprise logistics.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-4 mt-8">
            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 backdrop-blur-sm flex items-center gap-4">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                 <Zap className="h-5 w-5 text-blue-400" />
              </div>
              <div className="space-y-0.5">
                 <p className="text-xs font-black uppercase tracking-wider text-white">Quantum Speed POS</p>
                 <p className="text-[10px] text-slate-400">Zero-latency transaction processing</p>
              </div>
            </div>

            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 backdrop-blur-sm flex items-center gap-4">
              <div className="p-2 bg-emerald-500/20 rounded-lg">
                 <Shield className="h-5 w-5 text-emerald-400" />
              </div>
              <div className="space-y-0.5">
                 <p className="text-xs font-black uppercase tracking-wider text-white">Military Grade Security</p>
                 <p className="text-[10px] text-slate-400">Encrypted ledger & data vaults</p>
              </div>
            </div>

            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 backdrop-blur-sm flex items-center gap-4">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                 <Star className="h-5 w-5 text-purple-400" />
              </div>
              <div className="space-y-0.5">
                 <p className="text-xs font-black uppercase tracking-wider text-white">Deep Analytics</p>
                 <p className="text-[10px] text-slate-400">Predictive reporting & AI insights</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Plans */}
        <div className="flex-1 p-8 md:p-10 space-y-8 bg-white dark:bg-slate-900">
          <div className="text-center md:text-left">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Select Matrix Tier</h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider mt-1">Simple pricing, cancel anytime.</p>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-4">
                <Package className="h-8 w-8 text-blue-600 animate-bounce" />
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                  Synchronizing Plans...
                </p>
              </div>
            ) : plans.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500 font-medium bg-slate-50 dark:bg-slate-800 rounded-2xl">
                No paid plans available.
              </div>
            ) : (
              plans.map((plan) => (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`p-6 rounded-2xl border-2 cursor-pointer transition-all relative group ${
                    selectedPlan === plan.id
                      ? plan.popular
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/10 shadow-xl shadow-blue-500/10 dark:shadow-blue-900/20"
                        : "border-blue-500 bg-blue-50 dark:bg-blue-900/10 shadow-xl shadow-blue-500/10"
                      : "border-slate-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-blue-800 bg-white dark:bg-slate-950"
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 right-6 bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-lg shadow-blue-600/20">
                      Best Value
                    </div>
                  )}

                  <div className="flex justify-between items-center mb-2">
                    <span className="font-black text-base uppercase tracking-wider flex items-center gap-3 text-slate-900 dark:text-white">
                      {plan.id.toUpperCase().includes("PRO") ? (
                        <Zap className="h-4 w-4 text-blue-500" />
                      ) : (
                        <Shield className="h-4 w-4 text-emerald-500" />
                      )}
                      {plan.name}
                    </span>

                    {selectedPlan === plan.id && (
                      <div
                        className={`h-5 w-5 rounded-full flex items-center justify-center ${
                          plan.popular ? "bg-blue-600" : "bg-blue-600"
                        }`}
                      >
                        <Check className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">
                      {formatCurrency(plan.price)}
                    </span>
                    <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider">
                      / {plan.period === "monthly" ? "mo" : "yr"}
                    </span>
                  </div>

                  <ul className="space-y-2">
                    {plan.features
                      ?.filter((f) => f.included)
                      .slice(0, 3)
                      .map((f, i) => (
                        <li
                          key={`${plan.id}-feature-${i}`}
                          className="flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide"
                        >
                          <Check className="h-3 w-3 text-blue-500" /> {f.name}
                        </li>
                      ))}
                  </ul>
                </div>
              ))
            )}
          </div>

          <button
            onClick={handleUpgrade}
            disabled={processing || loading || plans.length === 0}
            className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-black uppercase tracking-[0.2em] rounded-xl shadow-xl hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {processing
              ? "Initializing Transaction..."
              : `Deploy ${
                  plans.find((p) => p.id === selectedPlan)?.name || "Plan"
                }`}
          </button>

          <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center justify-center gap-2">
            <Shield className="h-3 w-3" /> Encrypted and secured by Razorpay
          </p>
        </div>
      </div>
    </div>
  );
};
