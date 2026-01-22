"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  Settings,
  Activity,
  FileText,
  Package,
  CheckCircle,
  XCircle,
  Plus,
  Edit3,
  Trash2,
  Search,
  Loader2,
  DollarSign,
  TrendingUp,
  History
} from "lucide-react";
import { toast } from "sonner";
import { cn, formatCurrency } from "@/lib/utils";

// Removed static PLANS import to use dynamic ones from DB

// Types
interface Business {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  subscription: {
    plan: "FREE" | "PRO" | "ENTERPRISE";
    status: string;
  } | null;
  _count: {
    users: number;
    stores: number;
  };
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  business: {
    name: string;
  };
}

interface GlobalInvoice {
  id: string;
  invoiceNumber: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  paymentMethod: string;
  business: {
    name: string;
  };
}

interface GlobalLog {
  id: string;
  action: string;
  description: string;
  user: string;
  timestamp: string;
}

interface SubscriptionPayment {
    id: string;
    businessName: string;
    plan: string;
    amount: number;
    status: "success" | "pending" | "failed";
    method: string;
    date: string;
}

interface PlanTier {
  id: string;
  name: string;
  price: number;
  period: string;
  description: string;
  features: { name: string; included: boolean }[];
  limits: { users: number; stores: number; invoices: number };
  color: string;
  popular: boolean;
}

interface Analytics {
  overview: {
    totalBusinesses: number;
    totalUsers: number;
    mrr: number;
    activeSubscriptions: number;
  };
  planDistribution: Record<string, number>;
}

export default function SaaSAdminPage() {
  const { user, loading: isLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"overview" | "businesses" | "users" | "subscriptions" | "payments" | "plans" | "invoices" | "logs" | "settings">("overview");
  
  // Data State
  const [stats, setStats] = useState<Analytics | null>(null);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [invoices, setInvoices] = useState<GlobalInvoice[]>([]);
  const [logs, setLogs] = useState<GlobalLog[]>([]);
  const [dynamicPlans, setDynamicPlans] = useState<PlanTier[]>([]);
  const [payments, setPayments] = useState<SubscriptionPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Edit State
  const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);
  const [planForm, setPlanForm] = useState({ plan: "FREE", status: "active" });

  // Plan Management State
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PlanTier | null>(null);
  const [planTierForm, setPlanTierForm] = useState<Partial<PlanTier>>({
      id: "",
      name: "",
      price: 0,
      period: "monthly",
      description: "",
      features: [
          { name: "Unlimited Products", included: true },
          { name: "Advanced Analytics", included: false },
          { name: "Barcode Scanner", included: false }
      ],
      limits: { users: 5, stores: 1, invoices: 100 },
      color: "bg-blue-600",
      popular: false
  });

  interface SystemSettings {
    razorpay: {
        configured: boolean;
        keyIdPrefix: string;
        mode: string;
    };
    email: {
        configured: boolean;
        host: string;
    };
    env: string;
  }

  const [systemStatus, setSystemStatus] = useState<SystemSettings | null>(null);

  useEffect(() => {
    if (!isLoading && user) {
      if (user.email !== "admin@stosnire.com") {
        toast.error("Unauthorized Access");
        router.push("/dashboard");
        return;
      }
      fetchData();
    }
  }, [user, isLoading, router]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, bizRes, usersRes, settingsRes, invRes, logsRes, plansRes] = await Promise.all([
        axios.get("/api/saas-admin/analytics"),
        axios.get("/api/saas-admin/businesses"),
        axios.get("/api/saas-admin/users"),
        axios.get("/api/saas-admin/settings").catch(() => ({ data: null })),
        axios.get("/api/saas-admin/invoices").catch(() => ({ data: [] })),
        axios.get("/api/saas-admin/logs").catch(() => ({ data: [] })),
        axios.get("/api/saas-admin/plans").catch(() => ({ data: [] })),
      ]);
      setStats(statsRes.data);
      setBusinesses(bizRes.data);
      setUsers(usersRes.data);
      setSystemStatus(settingsRes.data);
      setInvoices(invRes.data);
      setLogs(logsRes.data);
      setDynamicPlans(plansRes.data);
      
      // Generate some mock payment data for the "Payments" tab
      const mockPayments: SubscriptionPayment[] = [
          { id: "PAY-001", businessName: bizRes.data[0]?.name || "Big Retail", plan: "PRO", amount: 4999, status: "success", method: "Razorpay", date: new Date().toISOString() },
          { id: "PAY-002", businessName: bizRes.data[1]?.name || "Fast Store", plan: "ENTERPRISE", amount: 14999, status: "success", method: "Stripe", date: new Date(Date.now() - 86400000).toISOString() },
          { id: "PAY-003", businessName: "Local Market", plan: "PRO", amount: 499, status: "failed", method: "PayPal", date: new Date(Date.now() - 172800000).toISOString() },
      ];
      setPayments(mockPayments);
    } catch {
      toast.error("Failed to load SaaS data");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePlan = async () => {
    try {
        if (editingPlan) {
            await axios.put("/api/saas-admin/plans", planTierForm);
            toast.success("Plan updated successfully");
        } else {
            await axios.post("/api/saas-admin/plans", planTierForm);
            toast.success("Plan created successfully");
        }
        setIsPlanModalOpen(false);
        fetchData();
    } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to save plan");
    }
  };

  const handleDeletePlan = async (id: string) => {
    if (!confirm("Are you sure you want to delete this plan? This may affect existing subscribers.")) return;
    try {
        await axios.delete(`/api/saas-admin/plans?id=${id}`);
        toast.success("Plan deleted successfully");
        fetchData();
    } catch {
        toast.error("Failed to delete plan");
    }
  };

  const handleUpdateSubscription = async () => {
    if (!editingBusiness) return;
    try {
      await axios.put("/api/saas-admin/businesses", {
        businessId: editingBusiness.id,
        plan: planForm.plan,
        status: planForm.status
      });
      toast.success("Business updated successfully");
      setEditingBusiness(null);
      fetchData();
    } catch {
      toast.error("Update failed");
    }
  };

  const filteredBusinesses = businesses.filter(b => 
    b.name.toLowerCase().includes(search.toLowerCase()) || 
    b.email.toLowerCase().includes(search.toLowerCase())
  );

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading || loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white p-6 flex flex-col fixed h-full z-10 overflow-y-auto">
        <div className="flex items-center gap-3 mb-10 shrink-0">
          <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-xl">
            S
          </div>
          <span className="font-bold text-lg">SaaS Admin</span>
        </div>

        <nav className="space-y-1 flex-1">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 px-2">Dashboards</p>
          <button 
            onClick={() => setActiveTab("overview")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'overview' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-white/5 text-slate-400'}`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span className="text-sm font-medium">Overview</span>
          </button>
          
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 mt-6 px-2">Management</p>
          <button 
             onClick={() => setActiveTab("businesses")}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'businesses' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-white/5 text-slate-400'}`}
          >
            <Building2 className="h-4 w-4" />
            <span className="text-sm font-medium">Businesses</span>
          </button>
          <button 
             onClick={() => setActiveTab("users")}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'users' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-white/5 text-slate-400'}`}
          >
            <Users className="h-4 w-4" />
            <span className="text-sm font-medium">Users</span>
          </button>
          
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 mt-6 px-2">Finance</p>
          <button 
             onClick={() => setActiveTab("subscriptions")}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'subscriptions' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-white/5 text-slate-400'}`}
          >
            <CreditCard className="h-4 w-4" />
            <span className="text-sm font-medium">Subscriptions</span>
          </button>
          <button 
             onClick={() => setActiveTab("payments")}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'payments' ? 'bg-blue-600 shadow-lg shadow-blue-900/20 text-white' : 'hover:bg-white/5 text-slate-400'}`}
          >
            <DollarSign className="h-4 w-4" />
            <span className="text-sm font-medium">Payments</span>
          </button>
           <button 
             onClick={() => setActiveTab("invoices")}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'invoices' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-white/5 text-slate-400'}`}
          >
            <FileText className="h-4 w-4" />
            <span className="text-sm font-medium">Invoices</span>
          </button>

          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 mt-6 px-2">System</p>
          <button 
             onClick={() => setActiveTab("plans")}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'plans' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-white/5 text-slate-400'}`}
          >
            <Package className="h-4 w-4" />
            <span className="text-sm font-medium">Plans & Pricing</span>
          </button>
          <button 
             onClick={() => setActiveTab("logs")}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'logs' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-white/5 text-slate-400'}`}
          >
            <History className="h-4 w-4" />
            <span className="text-sm font-medium">Audit Logs</span>
          </button>
          <button 
             onClick={() => setActiveTab("settings")}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-white/5 text-slate-400'}`}
          >
            <Settings className="h-4 w-4" />
            <span className="text-sm font-medium">Settings</span>
          </button>
        </nav>
        
        <div className="pt-6 border-t border-slate-800 mt-6">
            <button onClick={() => router.push("/dashboard")} className="w-full py-2 text-sm text-slate-400 hover:text-white transition-colors">
                Back to App
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        
        {activeTab === "overview" && stats && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h1 className="text-3xl font-black text-slate-900">Platform Overview</h1>
              <p className="text-slate-500 font-medium">Monitoring {stats.overview.totalBusinesses} active businesses.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
               <div className="bg-white p-6 rounded-3xl border shadow-sm">
                  <div className="flex items-center gap-4">
                     <div className="h-12 w-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                        <DollarSign className="h-6 w-6 text-blue-600" />
                     </div>
                     <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Est. MRR</p>
                        <p className="text-2xl font-black text-slate-900">{formatCurrency(stats.overview.mrr)}</p>
                     </div>
                  </div>
               </div>
               <div className="bg-white p-6 rounded-3xl border shadow-sm">
                  <div className="flex items-center gap-4">
                     <div className="h-12 w-12 bg-purple-50 rounded-2xl flex items-center justify-center">
                        <Building2 className="h-6 w-6 text-purple-600" />
                     </div>
                     <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Businesses</p>
                        <p className="text-2xl font-black text-slate-900">{stats.overview.totalBusinesses}</p>
                     </div>
                  </div>
               </div>
               <div className="bg-white p-6 rounded-3xl border shadow-sm">
                  <div className="flex items-center gap-4">
                     <div className="h-12 w-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
                        <TrendingUp className="h-6 w-6 text-emerald-600" />
                     </div>
                     <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Subs</p>
                        <p className="text-2xl font-black text-slate-900">{stats.overview.activeSubscriptions}</p>
                     </div>
                  </div>
               </div>
               <div className="bg-white p-6 rounded-3xl border shadow-sm">
                  <div className="flex items-center gap-4">
                     <div className="h-12 w-12 bg-orange-50 rounded-2xl flex items-center justify-center">
                        <Users className="h-6 w-6 text-orange-600" />
                     </div>
                     <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Users</p>
                        <p className="text-2xl font-black text-slate-900">{stats.overview.totalUsers}</p>
                     </div>
                  </div>
               </div>
            </div>

            <div className="bg-white rounded-3xl border shadow-sm p-8">
                <h3 className="font-bold text-lg mb-6">Plan Distribution</h3>
                <div className="flex items-end gap-4 h-40">
                    {Object.entries(stats.planDistribution).map(([planId, count]) => {
                        const percentage = (count / stats.overview.totalBusinesses) * 100;
                        const plan = dynamicPlans.find(p => p.id === planId);
                        const colorClass = plan?.color || (planId === 'FREE' ? 'bg-slate-300' : 'bg-blue-500');
                        
                        return (
                            <div key={planId} className="flex-1 flex flex-col justify-end gap-2 group relative">
                                <div 
                                    className={`w-full ${colorClass} rounded-t-xl transition-all group-hover:opacity-80 shadow-lg shadow-black/5`} 
                                    style={{ height: `${percentage}%` }}
                                >
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                        {Math.round(percentage)}%
                                    </div>
                                </div>
                                <p className="text-center text-[10px] font-black text-slate-500 uppercase tracking-tighter truncate px-1">
                                    {plan?.name || planId} ({count})
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
          </div>
        )}

        {activeTab === "businesses" && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-slate-900">Manage Businesses</h1>
                    <p className="text-slate-500 font-medium">{businesses.length} Total Registered Companies</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Search businesses..." 
                        className="pl-10 pr-4 py-2 rounded-xl border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 outline-none w-64 bg-white"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
             </div>

             <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b">
                        <tr>
                            <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Business Name</th>
                            <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Subscription</th>
                            <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Status</th>
                            <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Usage</th>
                            <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredBusinesses.map(biz => (
                            <tr key={biz.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4">
                                    <p className="font-bold text-slate-900">{biz.name}</p>
                                    <p className="text-xs text-slate-500">{biz.email}</p>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${
                                        biz.subscription?.plan === 'ENTERPRISE' ? 'bg-purple-100 text-purple-700' :
                                        biz.subscription?.plan === 'PRO' ? 'bg-blue-100 text-blue-700' :
                                        'bg-slate-100 text-slate-600'
                                    }`}>
                                        {biz.subscription?.plan || "FREE"}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    {biz.subscription?.status === 'active' ? (
                                        <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-xs">
                                            <CheckCircle className="h-3.5 w-3.5" /> Active
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1.5 text-rose-500 font-bold text-xs">
                                            <XCircle className="h-3.5 w-3.5" /> Suspended
                                        </div>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-xs text-slate-500 font-medium">
                                    {biz._count.users} Users • {biz._count.stores} Stores
                                </td>
                                <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                                    <button 
                                        onClick={() => {
                                            setEditingBusiness(biz);
                                            setPlanForm({ 
                                                plan: biz.subscription?.plan || "FREE", 
                                                status: biz.subscription?.status || "active" 
                                            });
                                        }}
                                        className="text-blue-600 font-bold text-xs hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                                    >
                                        Manage
                                    </button>
                                    <button 
                                        onClick={() => {
                                            toast.success(`Impersonating ${biz.name}...`);
                                            // Logic to set a special cookie or session
                                        }}
                                        className="text-slate-600 font-bold text-xs hover:bg-slate-50 px-3 py-1.5 rounded-lg transition-colors border border-transparent hover:border-slate-200"
                                    >
                                        Impersonate
                                    </button>
                                    <button 
                                        onClick={() => {
                                            const newStatus = biz.subscription?.status === 'active' ? 'suspended' : 'active';
                                            const promise = axios.put("/api/saas-admin/businesses", {
                                                businessId: biz.id,
                                                status: newStatus
                                            });
                                            
                                            toast.promise(promise, {
                                                loading: `${newStatus === 'suspended' ? 'Blocking' : 'Unblocking'} business...`,
                                                success: `Business ${newStatus === 'suspended' ? 'blocked' : 'unblocked'}`,
                                                error: 'Action failed'
                                            });

                                            promise.then(() => fetchData());
                                        }}
                                        className={cn(
                                            "font-bold text-xs px-3 py-1.5 rounded-lg transition-colors border",
                                            biz.subscription?.status === 'active' 
                                                ? "text-rose-600 border-rose-100 hover:bg-rose-50" 
                                                : "text-emerald-600 border-emerald-100 hover:bg-emerald-50"
                                        )}
                                    >
                                        {biz.subscription?.status === 'active' ? 'Block' : 'Unblock'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             </div>
          </div>
        )}

        {activeTab === "users" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="flex items-center justify-between">
                  <div>
                      <h1 className="text-3xl font-black text-slate-900">All Users</h1>
                      <p className="text-slate-500 font-medium">{users.length} Registered Accounts</p>
                  </div>
                  <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input 
                          type="text" 
                          placeholder="Search users..." 
                          className="pl-10 pr-4 py-2 rounded-xl border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 outline-none w-64 bg-white"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                      />
                  </div>
               </div>
  
               <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
                  <table className="w-full text-left">
                      <thead className="bg-slate-50 border-b">
                          <tr>
                              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">User Name</th>
                              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Role</th>
                              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Business</th>
                              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Joined</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                          {filteredUsers.map(u => (
                              <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                                  <td className="px-6 py-4">
                                      <p className="font-bold text-slate-900">{u.name}</p>
                                      <p className="text-xs text-slate-500">{u.email}</p>
                                  </td>
                                  <td className="px-6 py-4">
                                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${
                                          u.role === 'OWNER' ? 'bg-purple-100 text-purple-700' :
                                          u.role === 'ADMIN' ? 'bg-blue-100 text-blue-700' :
                                          'bg-slate-100 text-slate-600'
                                      }`}>
                                          {u.role}
                                      </span>
                                  </td>
                                  <td className="px-6 py-4 text-sm font-bold text-slate-700">
                                      {u.business.name}
                                  </td>
                                  <td className="px-6 py-4 text-xs text-slate-500 font-medium">
                                      {new Date(u.createdAt).toLocaleDateString()}
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
               </div>
            </div>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && systemStatus && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                   <h1 className="text-3xl font-black text-slate-900">System Settings</h1>
                   <p className="text-slate-500 font-medium">Monitor and configure system integrations.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Razorpay Status */}
                    <div className="bg-white p-8 rounded-3xl border shadow-sm">
                        <div className="flex items-start justify-between mb-4">
                            <div className="h-12 w-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                                <CreditCard className="h-6 w-6 text-blue-600" />
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wide ${systemStatus.razorpay.configured ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {systemStatus.razorpay.configured ? 'Connected' : 'Not Connected'}
                            </span>
                        </div>
                        <h3 className="text-xl font-black text-slate-900 mb-1">Razorpay Payments</h3>
                         <p className="text-sm text-slate-500 mb-6">Payment gateway configuration for subscriptions.</p>
                        
                        <div className="space-y-3 p-4 bg-slate-50 rounded-2xl">
                             <div className="flex justify-between text-sm">
                                <span className="text-slate-500 font-medium">Key Prefix</span>
                                <span className="font-bold text-slate-900">{systemStatus.razorpay.keyIdPrefix}</span>
                            </div>
                             <div className="flex justify-between text-sm">
                                <span className="text-slate-500 font-medium">Mode</span>
                                <span className="font-bold text-slate-900">{systemStatus.razorpay.mode}</span>
                            </div>
                        </div>
                    </div>

                    {/* Email Status */}
                     <div className="bg-white p-8 rounded-3xl border shadow-sm">
                        <div className="flex items-start justify-between mb-4">
                            <div className="h-12 w-12 bg-orange-50 rounded-2xl flex items-center justify-center">
                                <FileText className="h-6 w-6 text-orange-600" />
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wide ${systemStatus.email.configured ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {systemStatus.email.configured ? 'Connected' : 'Not Connected'}
                            </span>
                        </div>
                        <h3 className="text-xl font-black text-slate-900 mb-1">Email Service</h3>
                         <p className="text-sm text-slate-500 mb-6">SMTP configuration for automated emails.</p>
                        
                        <div className="space-y-3 p-4 bg-slate-50 rounded-2xl">
                             <div className="flex justify-between text-sm">
                                <span className="text-slate-500 font-medium">Host</span>
                                <span className="font-bold text-slate-900">{systemStatus.email.host}</span>
                            </div>
                             <div className="flex justify-between text-sm">
                                <span className="text-slate-500 font-medium">Environment</span>
                                <span className="font-bold text-slate-900 uppercase">{systemStatus.env}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* Subscriptions Tab */}
        {activeTab === "subscriptions" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div>
                   <h1 className="text-3xl font-black text-slate-900">Subscriptions</h1>
                   <p className="text-slate-500 font-medium">Monitor all active and past subscriptions.</p>
               </div>
               <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
                  <table className="w-full text-left">
                      <thead className="bg-slate-50 border-b">
                          <tr>
                              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Business</th>
                              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Plan</th>
                              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Status</th>
                              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Renewal Date</th>
                              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest text-right">Amount</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                          {businesses.filter(b => b.subscription).map(biz => (
                              <tr key={biz.id} className="hover:bg-slate-50 transition-colors">
                                  <td className="px-6 py-4 font-bold text-slate-900">{biz.name}</td>
                                  <td className="px-6 py-4">
                                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${
                                          biz.subscription?.plan === 'ENTERPRISE' ? 'bg-purple-100 text-purple-700' :
                                          biz.subscription?.plan === 'PRO' ? 'bg-blue-100 text-blue-700' :
                                          'bg-slate-100 text-slate-600'
                                      }`}>
                                          {biz.subscription?.plan}
                                      </span>
                                  </td>
                                  <td className="px-6 py-4">
                                      {biz.subscription?.status === 'active' ? (
                                          <span className="text-emerald-600 font-bold text-xs flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Active</span>
                                      ) : (
                                          <span className="text-rose-500 font-bold text-xs flex items-center gap-1"><XCircle className="h-3 w-3" /> Inactive</span>
                                      )}
                                  </td>
                                  <td className="px-6 py-4 text-xs text-slate-500 font-medium">
                                      {new Date().toLocaleDateString()} {/* Mock date */}
                                  </td>
                                   <td className="px-6 py-4 text-right font-bold text-slate-700">
                                      {formatCurrency(dynamicPlans.find(p => p.id === biz.subscription?.plan)?.price || 0)}
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
               </div>
            </div>
        )}

        {/* Payments Tab */}
        {activeTab === "payments" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="flex items-center justify-between">
                   <div>
                       <h1 className="text-3xl font-black text-slate-900">Platform Revenue</h1>
                       <p className="text-slate-500 font-medium">Tracking subscription payments and transaction health.</p>
                   </div>
                   <div className="flex gap-4">
                       <div className="bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-100 flex items-center gap-2">
                           <TrendingUp className="h-4 w-4 text-emerald-600" />
                           <span className="text-xs font-black text-emerald-700 uppercase">98.2% Success Rate</span>
                       </div>
                   </div>
               </div>
               
               <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b text-xs font-black text-slate-500 uppercase tracking-widest">
                            <tr>
                                <th className="px-6 py-4">Transaction ID</th>
                                <th className="px-6 py-4">Business</th>
                                <th className="px-6 py-4">Amount</th>
                                <th className="px-6 py-4">Method</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 italic">
                            {payments.map(pay => (
                                <tr key={pay.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 font-bold text-slate-900">{pay.id}</td>
                                    <td className="px-6 py-4">
                                        <p className="font-bold text-slate-700 text-sm">{pay.businessName}</p>
                                        <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{pay.plan} Plan</p>
                                    </td>
                                    <td className="px-6 py-4 font-black text-blue-600">{formatCurrency(pay.amount)}</td>
                                    <td className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">{pay.method}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                            pay.status === 'success' ? 'bg-emerald-100 text-emerald-700' : 
                                            pay.status === 'failed' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                                        }`}>
                                            {pay.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-xs text-slate-400 font-medium text-right">
                                        {new Date(pay.date).toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
               </div>
            </div>
        )}

        {/* Plans Tab */}
        {activeTab === "plans" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="flex items-center justify-between">
                   <div>
                       <h1 className="text-3xl font-black text-slate-900">Plans & Pricing</h1>
                       <p className="text-slate-500 font-medium">Manage subscription tiers and features.</p>
                   </div>
                   <button 
                    onClick={() => {
                        setEditingPlan(null);
                        setPlanTierForm({
                            id: "", name: "", price: 0, period: "monthly", 
                            description: "", features: [
                                { name: "Unlimited Products", included: true },
                                { name: "Analytics", included: false }
                            ],
                            limits: { users: 5, stores: 1, invoices: 100 },
                            color: "bg-blue-600", popular: false
                        });
                        setIsPlanModalOpen(true);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-600/20 hover:scale-105 transition-all flex items-center gap-2"
                   >
                       <Plus className="h-4 w-4" /> Create New Plan
                   </button>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   {dynamicPlans.map(plan => (
                       <div key={plan.id} className="bg-white rounded-[2rem] border shadow-lg shadow-slate-200/50 p-8 flex flex-col relative overflow-hidden group">
                           {plan.popular && (
                               <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-black px-4 py-1 rounded-bl-xl uppercase tracking-widest shadow-lg">
                                   Most Popular
                               </div>
                           )}

                           <div className="mb-6">
                               <div className={`h-12 w-12 ${plan.color} rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg`}>
                                   <Package className="h-6 w-6" />
                               </div>
                               <div className="flex justify-between items-start">
                                   <div>
                                       <h3 className="text-2xl font-black text-slate-900">{plan.name}</h3>
                                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{plan.id}</p>
                                   </div>
                                   <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                       <button 
                                            onClick={() => {
                                                setEditingPlan(plan);
                                                setPlanTierForm(plan);
                                                setIsPlanModalOpen(true);
                                            }}
                                            className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                                       >
                                           <Edit3 className="h-4 w-4" />
                                       </button>
                                       <button 
                                            onClick={() => handleDeletePlan(plan.id)}
                                            className="p-2 hover:bg-rose-50 text-rose-600 rounded-lg transition-colors"
                                       >
                                           <Trash2 className="h-4 w-4" />
                                       </button>
                                   </div>
                               </div>
                               <p className="text-slate-500 text-xs font-medium mt-2">{plan.description}</p>
                           </div>

                           <div className="mb-8">
                               <h3 className="text-4xl font-black text-slate-900 leading-none">
                                   {formatCurrency(plan.price)}
                                   <span className="text-sm text-slate-400 font-bold ml-1 uppercase tracking-tighter">
                                       / {plan.period === 'monthly' ? 'mo' : 'yr'}
                                   </span>
                               </h3>
                           </div>
                           
                           <div className="space-y-6 flex-1">
                               {/* Limits */}
                               <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Platform Limits</p>
                                   <div className="flex justify-between items-center text-xs font-bold">
                                       <span className="text-slate-500">Users</span>
                                       <span className="text-slate-900">{plan.limits.users === -1 ? 'Unlimited' : plan.limits.users}</span>
                                   </div>
                                   <div className="flex justify-between items-center text-xs font-bold">
                                       <span className="text-slate-500">Stores</span>
                                       <span className="text-slate-900">{plan.limits.stores === -1 ? 'Unlimited' : plan.limits.stores}</span>
                                   </div>
                                   <div className="flex justify-between items-center text-xs font-bold">
                                       <span className="text-slate-500">Invoices</span>
                                       <span className="text-slate-900">{plan.limits.invoices === -1 ? 'Unlimited' : `${plan.limits.invoices}/mo`}</span>
                                   </div>
                               </div>

                               {/* Features */}
                               <div className="space-y-2.5">
                                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Features</p>
                                   {plan.features?.map((feat, i) => (
                                       <div key={i} className={`flex items-center gap-3 text-xs font-bold ${feat.included ? 'text-slate-700' : 'text-slate-300'}`}>
                                           {feat.included ? (
                                               <div className="h-5 w-5 bg-emerald-50 rounded-full flex items-center justify-center shrink-0">
                                                   <CheckCircle className="h-3 w-3 text-emerald-500" />
                                               </div>
                                           ) : (
                                               <div className="h-5 w-5 bg-slate-50 rounded-full flex items-center justify-center shrink-0">
                                                   <XCircle className="h-3 w-3 text-slate-300" />
                                               </div>
                                           )}
                                           {feat.name}
                                       </div>
                                   ))}
                               </div>
                           </div>
                       </div>
                   ))}
                   {dynamicPlans.length === 0 && (
                       <div className="col-span-3 py-20 bg-white rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center">
                           <Package className="h-12 w-12 text-slate-200 mb-4" />
                           <p className="text-slate-400 font-black uppercase tracking-widest text-sm">No plans configured</p>
                           <button 
                                onClick={() => setIsPlanModalOpen(true)}
                                className="mt-4 text-blue-600 font-black text-xs uppercase tracking-widest hover:underline"
                           >
                               Add your first plan
                           </button>
                       </div>
                   )}
               </div>
            </div>
        )}

        {/* Invoices Tab */}
        {activeTab === "invoices" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900">Global Invoices</h1>
                        <p className="text-slate-500 font-medium font-bold">Live feed of invoices generated across the platform.</p>
                    </div>
               </div>
               <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
                   <table className="w-full text-left">
                       <thead className="bg-slate-50 border-b">
                           <tr>
                               <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Invoice</th>
                               <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Business</th>
                               <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Amount</th>
                               <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest text-right">Date</th>
                           </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-100">
                           {invoices.map(inv => (
                               <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                                   <td className="px-6 py-4">
                                       <p className="font-bold text-slate-900">{inv.invoiceNumber}</p>
                                       <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{inv.paymentMethod}</p>
                                   </td>
                                   <td className="px-6 py-4 text-sm font-bold text-slate-700">
                                       {inv.business.name}
                                   </td>
                                   <td className="px-6 py-4 text-sm font-black text-blue-600">
                                       {formatCurrency(inv.totalAmount)}
                                   </td>
                                   <td className="px-6 py-4 text-right text-xs text-slate-500 font-medium">
                                       {new Date(inv.createdAt).toLocaleString()}
                                   </td>
                               </tr>
                           ))}
                           {invoices.length === 0 && (
                               <tr>
                                   <td colSpan={4} className="px-6 py-20 text-center">
                                       <div className="mx-auto w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                                           <FileText className="h-8 w-8 text-slate-400" />
                                       </div>
                                       <h3 className="text-lg font-bold text-slate-900">No Invoices Generated</h3>
                                       <p className="text-slate-500 text-sm">Invoices generated by businesses will appear here.</p>
                                   </td>
                               </tr>
                           )}
                       </tbody>
                   </table>
               </div>
            </div>
        )}

        {/* Audit Logs Tab */}
        {activeTab === "logs" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div>
                   <h1 className="text-3xl font-black text-slate-900">Audit Logs</h1>
                   <p className="text-slate-500 font-medium font-bold">System activities and security events.</p>
               </div>
               <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
                   <div className="p-4 border-b bg-slate-50/50 flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                       <Activity className="h-4 w-4" /> Recent Activity
                   </div>
                   <div className="divide-y divide-slate-100">
                       {logs.map(log => (
                           <div key={log.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                               <div className="flex items-center gap-4">
                                   <div className={`h-2 w-2 rounded-full ${log.action.includes('USER') ? 'bg-blue-500' : 'bg-purple-500'}`}></div>
                                   <div>
                                       <p className="text-sm font-bold text-slate-800">{log.description}</p>
                                       <p className="text-xs text-slate-500 font-medium">By {log.user} • {log.action}</p>
                                   </div>
                               </div>
                               <span className="text-xs font-bold text-slate-400 italic">{new Date(log.timestamp).toLocaleString()}</span>
                           </div>
                       ))}
                       {logs.length === 0 && (
                           <div className="p-12 text-center text-slate-500 font-bold uppercase tracking-widest text-xs opacity-50">
                               No logs available for this session
                           </div>
                       )}
                   </div>
               </div>
            </div>
        )}

      </main>

      {/* Edit Business Subscription Modal */}
      {editingBusiness && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md animate-in zoom-in-95 duration-200">
                <h3 className="font-bold text-lg mb-1">Manage Subscription</h3>
                <p className="text-sm text-slate-500 mb-6">Update plan for {editingBusiness.name}</p>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Plan</label>
                        <select 
                            className="w-full p-2 rounded-xl bg-slate-100 border-none outline-none font-bold text-sm"
                            value={planForm.plan}
                            onChange={(e) => setPlanForm({...planForm, plan: e.target.value as any})}
                        >
                            {dynamicPlans.map(plan => (
                                <option key={plan.id} value={plan.id}>
                                    {plan.name} - {formatCurrency(plan.price)}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Status</label>
                        <select 
                            className="w-full p-2 rounded-xl bg-slate-100 border-none outline-none font-bold text-sm"
                            value={planForm.status}
                            onChange={(e) => setPlanForm({...planForm, status: e.target.value})}
                        >
                            <option value="active">Active</option>
                            <option value="suspended">Suspended / Blocked</option>
                        </select>
                    </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                    <button 
                        onClick={() => setEditingBusiness(null)}
                        className="px-4 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-xl"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleUpdateSubscription}
                        className="px-4 py-2 text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 rounded-xl shadow-lg shadow-blue-600/20"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Plan CRUD Modal */}
      {isPlanModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
                  <div className="p-8">
                      <div className="flex justify-between items-start mb-8">
                          <div>
                              <h3 className="text-2xl font-black text-slate-900">{editingPlan ? 'Edit Plan Tier' : 'Create New Plan Tier'}</h3>
                              <p className="text-sm text-slate-500 font-medium">Configure pricing, limits, and features.</p>
                          </div>
                          <button onClick={() => setIsPlanModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full">
                              <XCircle className="h-6 w-6 text-slate-400" />
                          </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-4">
                              <div>
                                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Plan ID (Locked for edits)</label>
                                  <input 
                                    type="text" 
                                    disabled={!!editingPlan}
                                    placeholder="e.g. ULTRA_PRO"
                                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-600 outline-none font-bold text-sm"
                                    value={planTierForm.id}
                                    onChange={(e) => setPlanTierForm({...planTierForm, id: e.target.value.toUpperCase()})}
                                  />
                              </div>
                              <div>
                                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Display Name</label>
                                  <input 
                                    type="text" 
                                    placeholder="e.g. Ultra Pro"
                                    className="w-full px-4 py-2.5 rounded-xl bg-slate-100 border-none outline-none font-bold text-sm"
                                    value={planTierForm.name}
                                    onChange={(e) => setPlanTierForm({...planTierForm, name: e.target.value})}
                                  />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                  <div>
                                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Price (INR)</label>
                                      <input 
                                        type="number" 
                                        className="w-full px-4 py-2.5 rounded-xl bg-slate-100 border-none outline-none font-bold text-sm"
                                        value={planTierForm.price}
                                        onChange={(e) => setPlanTierForm({...planTierForm, price: parseFloat(e.target.value)})}
                                      />
                                  </div>
                                  <div>
                                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Period</label>
                                      <select 
                                        className="w-full px-4 py-2.5 rounded-xl bg-slate-100 border-none outline-none font-bold text-sm"
                                        value={planTierForm.period}
                                        onChange={(e) => setPlanTierForm({...planTierForm, period: e.target.value})}
                                      >
                                          <option value="monthly">Monthly</option>
                                          <option value="yearly">Yearly</option>
                                      </select>
                                  </div>
                              </div>
                              <div>
                                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Description</label>
                                  <textarea 
                                    rows={3}
                                    className="w-full px-4 py-2.5 rounded-xl bg-slate-100 border-none outline-none font-bold text-sm resize-none"
                                    value={planTierForm.description}
                                    onChange={(e) => setPlanTierForm({...planTierForm, description: e.target.value})}
                                  />
                              </div>
                          </div>

                          <div className="space-y-6">
                              <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-3">Resource Limits (-1 = Unlimited)</p>
                                  <div className="space-y-3">
                                      <div className="flex justify-between items-center bg-white p-2 rounded-lg">
                                          <span className="text-xs font-bold text-slate-600">Max Users</span>
                                          <input 
                                            type="number" 
                                            className="w-16 text-right font-black text-blue-600 outline-none"
                                            value={planTierForm.limits?.users}
                                            onChange={(e) => setPlanTierForm({...planTierForm, limits: {...planTierForm.limits!, users: parseInt(e.target.value)}})}
                                          />
                                      </div>
                                      <div className="flex justify-between items-center bg-white p-2 rounded-lg">
                                          <span className="text-xs font-bold text-slate-600">Max Stores</span>
                                          <input 
                                            type="number" 
                                            className="w-16 text-right font-black text-blue-600 outline-none"
                                            value={planTierForm.limits?.stores}
                                            onChange={(e) => setPlanTierForm({...planTierForm, limits: {...planTierForm.limits!, stores: parseInt(e.target.value)}})}
                                          />
                                      </div>
                                      <div className="flex justify-between items-center bg-white p-2 rounded-lg">
                                          <span className="text-xs font-bold text-slate-600">Monthly Invoices</span>
                                          <input 
                                            type="number" 
                                            className="w-16 text-right font-black text-blue-600 outline-none"
                                            value={planTierForm.limits?.invoices}
                                            onChange={(e) => setPlanTierForm({...planTierForm, limits: {...planTierForm.limits!, invoices: parseInt(e.target.value)}})}
                                          />
                                      </div>
                                  </div>
                              </div>

                              <div>
                                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Features Matrix</p>
                                  <div className="space-y-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                                      {planTierForm.features?.map((feat, idx) => (
                                          <button 
                                            key={idx}
                                            onClick={() => {
                                                const newFeats = [...planTierForm.features!];
                                                newFeats[idx].included = !newFeats[idx].included;
                                                setPlanTierForm({...planTierForm, features: newFeats});
                                            }}
                                            className={`w-full flex justify-between items-center p-2.5 rounded-xl border-2 transition-all ${feat.included ? 'border-emerald-100 bg-emerald-50/30' : 'border-slate-100 bg-slate-50 opacity-60'}`}
                                          >
                                              <span className="text-xs font-bold text-slate-700">{feat.name}</span>
                                              {feat.included ? <CheckCircle className="h-4 w-4 text-emerald-500" /> : <XCircle className="h-4 w-4 text-slate-300" />}
                                          </button>
                                      ))}
                                  </div>
                              </div>
                          </div>
                      </div>

                      <div className="flex justify-end gap-3 mt-10">
                          <button 
                            onClick={() => setIsPlanModalOpen(false)}
                            className="px-6 py-3 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-slate-600"
                          >
                            Cancel
                          </button>
                          <button 
                            onClick={handleSavePlan}
                            className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-600/20 hover:scale-105 active:scale-95 transition-all"
                          >
                            {editingPlan ? 'Update Plan' : 'Create Plan'}
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}
