export type PlanType = "FREE" | "PRO" | "ENTERPRISE";

export interface PlanFeature {
  name: string;
  included: boolean;
  tooltip?: string;
}

export interface PlanConfig {
  id: PlanType;
  name: string;
  price: number;
  period: "monthly" | "yearly";
  description: string;
  features: PlanFeature[];
  limits: {
    users: number; // -1 for unlimited
    stores: number;
    invoices: number;
  };
  color: string;
  popular?: boolean;
}

export const PLANS: PlanConfig[] = [
  {
    id: "FREE",
    name: "Starter",
    price: 0,
    period: "monthly",
    description: "Perfect for small businesses just getting started.",
    color: "bg-slate-500",
    limits: {
      users: 5,
      stores: 2,
      invoices: 500,
    },
    features: [
      { name: "5 User Accounts", included: true },
      { name: "2 Store Locations", included: true },
      { name: "500 Invoices / Month", included: true },
      { name: "Basic Reports", included: true },
      { name: "Offline POS", included: true },
      { name: "Inventory Management", included: true },
      { name: "Priority Support", included: true },
    ],
  },
  {
    id: "PRO",
    name: "Growth",
    price: 1999,
    period: "monthly",
    description: "Everything you need to scale your retail operations.",
    color: "bg-blue-600",
    popular: true,
    limits: {
      users: 10,
      stores: 5,
      invoices: 5000,
    },
    features: [
      { name: "10 User Accounts", included: true },
      { name: "5 Store Locations", included: true },
      { name: "5,000 Invoices / Month", included: true },
      { name: "Advanced Analytics", included: true },
      { name: "Offline POS & Sync", included: true },
      { name: "Inventory Management", included: true },
      { name: "Email Support", included: true },
      { name: "Barcode Label Generation", included: true },
    ],
  },
  {
    id: "ENTERPRISE",
    name: "Scale",
    price: 4999,
    period: "monthly",
    description: "Unlimited power for high-volume businesses.",
    color: "bg-purple-600",
    limits: {
      users: -1,
      stores: -1,
      invoices: -1,
    },
    features: [
      { name: "Unlimited Users", included: true },
      { name: "Unlimited Stores", included: true },
      { name: "Unlimited Invoices", included: true },
      { name: "Custom Reports", included: true },
      { name: "API Access", included: true },
      { name: "Multi-Warehouse Sync", included: true },
      { name: "24/7 Phone Support", included: true },
      { name: "White-labeling", included: true },
    ],
  },
];
