"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  Save, 
  Store, 
  Shield, 
  CreditCard, 
  Bell, 
  Loader2, 
  Wallet,
  Zap,
  Lock
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { UpgradeModal } from "@/components/subscription/UpgradeModal";
import { useRouter } from "next/navigation";
import { Role, canAccessRoute, hasPermission } from "@/lib/permissions";
import { useAuth } from "@/context/AuthContext";

type TabType = "profile" | "security" | "subscription" | "notifications" | "payment";

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [activeTab, setActiveTab] = useState<TabType>("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  
  const [usageStats, setUsageStats] = useState({
    sales: 0,
    users: 0,
    stores: 0
  });

  const [formData, setFormData] = useState({
    businessName: "",
    email: "",
    phone: "",
    address: "",
    currency: "INR",
    logo: "",
    gstNumber: "",
    city: "",
    state: "",
    pincode: ""
  });
  
  const [securityData, setSecurityData] = useState({
    twoFactorEnabled: false,
    lastLogin: null as Date | null,
    accountCreated: null as Date | null,
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  interface PaymentData {
    razorpayEnabled: boolean;
    razorpayKeyId: string;
    razorpayKeySecret: string;
    stripeEnabled: boolean;
    stripePublicKey: string;
    stripeSecretKey: string;
    paypalEnabled: boolean;
    paypalClientId: string;
    paypalClientSecret: string;
  }

  const [paymentData, setPaymentData] = useState<PaymentData>({
    razorpayEnabled: false,
    razorpayKeyId: "",
    razorpayKeySecret: "",
    stripeEnabled: false,
    stripePublicKey: "",
    stripeSecretKey: "",
    paypalEnabled: false,
    paypalClientId: "",
    paypalClientSecret: "",
  });

  const [upiEnabled, setUpiEnabled] = useState(true);
  const [upiId, setUpiId] = useState("");

  const [userData, setUserData] = useState({
    name: "",
    email: "",
  });

  const fetchSettings = async () => {
    try {
      const res = await axios.get("/api/business");
      setFormData({
        businessName: res.data.name,
        email: res.data.email,
        phone: res.data.phone || "",
        address: res.data.address || "",
        currency: res.data.currency || "INR",
        logo: res.data.logo || "",
        gstNumber: res.data.gstNumber || "",
        city: res.data.city || "",
        state: res.data.state || "",
        pincode: res.data.pincode || ""
      });
      if (res.data._count) {
        setUsageStats({
            sales: res.data._count.invoices || 0,
            users: res.data._count.users || 0,
            stores: res.data._count.stores || 0
        });
      }
    } catch (error) {
      console.error("Failed to load settings", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSecuritySettings = async () => {
    try {
      const res = await axios.get("/api/user/security");
      setSecurityData({
        twoFactorEnabled: res.data.twoFactorEnabled,
        lastLogin: res.data.lastLogin ? new Date(res.data.lastLogin) : null,
        accountCreated: res.data.accountCreated ? new Date(res.data.accountCreated) : null,
      });
    } catch (error) {
      console.error("Failed to load security settings", error);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const res = await axios.get("/api/user/profile");
      setUserData({
        name: res.data.name,
        email: res.data.email,
      });
    } catch (error) {
      console.error("Failed to load user profile", error);
    }
  };

  const fetchPaymentSettings = async () => {
    try {
      const res = await axios.get("/api/payment-gateway");
      setPaymentData({
        razorpayEnabled: res.data.razorpayEnabled || false,
        razorpayKeyId: res.data.razorpayKeyId || "",
        razorpayKeySecret: res.data.razorpayKeySecret || "",
        stripeEnabled: res.data.stripeEnabled || false,
        stripePublicKey: res.data.stripePublicKey || "",
        stripeSecretKey: res.data.stripeSecretKey || "",
        paypalEnabled: res.data.paypalEnabled || false,
        paypalClientId: res.data.paypalClientId || "",
        paypalClientSecret: res.data.paypalClientSecret || "",
      });
      setUpiEnabled(res.data.upiEnabled !== false);
      setUpiId(res.data.upiId || "");
    } catch (error) {
      console.error("Failed to load payment settings", error);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await axios.put("/api/business", {
        name: formData.businessName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        currency: formData.currency,
        logo: formData.logo,
        gstNumber: formData.gstNumber,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode
      });
      toast.success("Settings saved successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    try {
      await axios.put("/api/user/password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      toast.success("Password updated successfully");
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || "Failed to update password");
    }
  };

  const handle2FAToggle = async (enabled: boolean) => {
    try {
      await axios.put("/api/user/security", { twoFactorEnabled: enabled });
      toast.success(`2FA ${enabled ? "enabled" : "disabled"} successfully`);
    } catch {
      toast.error("Failed to update 2FA settings");
    }
  };

  const handleProfileSave = async () => {
    setIsSaving(true);
    try {
      await axios.put("/api/user/profile", userData);
      toast.success("Profile updated successfully");
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePaymentSave = async () => {
    setIsSaving(true);
    try {
      await axios.put("/api/payment-gateway", { ...paymentData, upiEnabled, upiId });
      toast.success("Payment gateway settings saved successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save payment settings");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user) {
        if (!canAccessRoute(user.role as Role, "/dashboard/settings/business")) {
            toast.error("Access Denied: Insufficient Permissions");
            router.push("/dashboard");
            return;
        }
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    fetchSettings();
    fetchUserProfile();
    fetchSecuritySettings();
    fetchPaymentSettings();
  }, []);

  const tabs = [
    { id: "profile", name: "Business Portfolio", icon: Store, allowed: true }, 
    { id: "security", name: "Security Architecture", icon: Lock, allowed: true },
    { id: "payment", name: "Liquidity Protocols", icon: Wallet, allowed: user && hasPermission(user.role as Role, "edit:payment-gateway") },
    { id: "subscription", name: "Service Agreement", icon: CreditCard, allowed: user && hasPermission(user.role as Role, "manage:subscription") },
    { id: "notifications", name: "Alert Configuration", icon: Bell, allowed: true },
  ].filter(tab => tab.allowed);

  // Correction: icon typo from CredivCard to CreditCard
  tabs.forEach(t => { if(t.id === 'subscription') t.icon = CreditCard });

  if (loading || authLoading) {
     return (
       <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
         <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
         <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] animate-pulse">Syncing System Preferences...</p>
       </div>
     );
  }

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4 animate-in fade-in duration-700">
      <UpgradeModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} />
      
      <PageHeader 
        title="Control Center" 
        description="Global orchestration of your retail infrastructure and security."
        action={
          (activeTab === "profile" || activeTab === "security" || activeTab === "payment") && (
            <button 
              onClick={() => {
                if (activeTab === "profile") handleSave();
                else if (activeTab === "security") handleProfileSave();
                else if (activeTab === "payment") handlePaymentSave();
              }}
              disabled={isSaving}
              className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-3 shadow-xl transition-all active:scale-95 disabled:opacity-30"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isSaving ? "Synchronizing..." : "Commit Changes"}
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-3 space-y-6">
           <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-2 shadow-sm overflow-hidden h-fit">
              <nav className="flex flex-col gap-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={cn(
                        "flex items-center gap-4 px-6 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all",
                        activeTab === tab.id 
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xl shadow-slate-900/10" 
                        : "text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                    )}
                  >
                    <tab.icon className={cn("h-4 w-4", activeTab === tab.id ? "" : "text-slate-300")} />
                    {tab.name}
                  </button>
                ))}
              </nav>
           </div>
           
           <div className="bg-blue-600 rounded-[2rem] p-8 text-white shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-bl-[2.5rem] transition-transform group-hover:scale-110" />
              <Zap className="h-8 w-8 text-blue-200 mb-6" />
              <p className="text-[9px] font-black uppercase tracking-[0.3em] text-blue-200">System Status</p>
              <h4 className="text-lg font-black mt-1">Operational</h4>
              <div className="mt-6 flex items-center gap-2">
                 <div className="h-2 w-2 bg-emerald-400 rounded-full animate-pulse" />
                 <span className="text-[10px] font-bold text-blue-100">All nodes synchronized</span>
              </div>
           </div>
        </div>

        <div className="lg:col-span-9">
          {activeTab === "profile" && (
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 p-10 shadow-sm space-y-12 animate-in slide-in-from-right-4 duration-500">
              <div className="flex items-center justify-between">
                <div>
                   <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">Business Identity</h3>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Global branding and tax registration</p>
                </div>
                <div className="h-16 w-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-100 dark:border-slate-700 shadow-sm">
                   {formData.logo ? (
                     // eslint-disable-next-line @next/next/no-img-element
                     <img src={formData.logo} alt="Logo" className="h-10 w-10 object-contain" />
                   ) : (
                     <Store className="h-8 w-8 text-slate-300" />
                   )}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="md:col-span-2 space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Asset Logo Identifier (URL)</label>
                  <input 
                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all placeholder:text-slate-300" 
                    placeholder="https://cdn.yourbusiness.com/logo.png"
                    value={formData.logo}
                    onChange={(e) => setFormData({...formData, logo: e.target.value})}
                  />
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Registered Entity Name</label>
                  <input 
                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all uppercase tracking-tight" 
                    value={formData.businessName}
                    onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                  />
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Primary Communication Node</label>
                  <input 
                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all" 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Default Currency Protocol</label>
                  <select 
                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all appearance-none cursor-pointer uppercase tracking-widest" 
                    value={formData.currency}
                    onChange={(e) => setFormData({...formData, currency: e.target.value})}
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
                
                <div className="space-y-3">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Support Contact Node</label>
                   <input 
                     className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all" 
                     value={formData.phone}
                     placeholder="+91..."
                     onChange={(e) => setFormData({...formData, phone: e.target.value})}
                   />
                </div>
                
                <div className="md:col-span-2 space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Headquarters Geolocation</label>
                  <textarea 
                    rows={2} 
                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all resize-none uppercase tracking-tight" 
                    value={formData.address}
                    placeholder="Physical location..."
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-10 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-blue-600 mb-8">Asset Profiling & Tax Regulatory</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">GSTIN Master ID</label>
                    <input 
                      className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all uppercase" 
                      value={formData.gstNumber}
                      placeholder="Optional"
                      onChange={(e) => setFormData({...formData, gstNumber: e.target.value})}
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Municipal City</label>
                    <input 
                      className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all uppercase" 
                      value={formData.city}
                      onChange={(e) => setFormData({...formData, city: e.target.value})}
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Provincial State</label>
                    <input 
                      className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all uppercase" 
                      value={formData.state}
                      onChange={(e) => setFormData({...formData, state: e.target.value})}
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Postal Pincode</label>
                    <input 
                      className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all" 
                      value={formData.pincode}
                      onChange={(e) => setFormData({...formData, pincode: e.target.value})}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 p-10 shadow-sm space-y-12 animate-in slide-in-from-right-4 duration-500">
               <div>
                  <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">Security Architecture</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Personnel access and credential orchestration</p>
               </div>

               <div className="space-y-10 pb-10 border-b border-slate-100 dark:border-slate-800">
                 <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-blue-600">Personnel Profile</h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                   <div className="space-y-3">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Identity Display Name</label>
                     <input 
                       className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all uppercase tracking-tight" 
                       value={userData.name}
                       onChange={(e) => setUserData({...userData, name: e.target.value})}
                     />
                   </div>
                   <div className="space-y-3">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Authorized Email Terminal</label>
                     <input 
                       type="email"
                       className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all" 
                       value={userData.email}
                       onChange={(e) => setUserData({...userData, email: e.target.value})}
                     />
                   </div>
                 </div>
               </div>

               <div className="space-y-10 pb-10 border-b border-slate-100 dark:border-slate-800">
                 <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-blue-600">Credential Rotation</h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                   <div className="md:col-span-2 space-y-3">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Active Password</label>
                     <input 
                       type="password"
                       className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all" 
                       placeholder="••••••••••••"
                       value={passwordData.currentPassword}
                       onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                     />
                   </div>
                   <div className="space-y-3">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">New System Password</label>
                     <input 
                       type="password"
                       className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all" 
                       placeholder="8+ characters recommended"
                       value={passwordData.newPassword}
                       onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                     />
                   </div>
                   <div className="space-y-3">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirm New Credentials</label>
                     <input 
                       type="password"
                       className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all" 
                       placeholder="Re-type new password"
                       value={passwordData.confirmPassword}
                       onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                     />
                   </div>
                 </div>
                 <button 
                   onClick={handlePasswordChange}
                   className="px-10 py-4 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all active:scale-95"
                 >
                   Rotate Credentials
                 </button>
               </div>

               <div className="space-y-8">
                 <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-blue-600">Multi-Factor Authentication (2FA)</h4>
                 <div className="flex items-center justify-between p-8 bg-slate-50 dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700">
                   <div className="flex items-center gap-6">
                     <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center transition-all", securityData.twoFactorEnabled ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-300')}>
                       <Shield className="h-7 w-7" />
                     </div>
                     <div>
                       <p className="font-black text-sm uppercase tracking-tight text-slate-900 dark:text-white">Secure Access Gateway</p>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Biometric or Authenticator Override</p>
                     </div>
                   </div>
                   <label className="relative inline-flex items-center cursor-pointer">
                     <input 
                       type="checkbox" 
                       className="sr-only peer" 
                       checked={securityData.twoFactorEnabled}
                       onChange={(e) => handle2FAToggle(e.target.checked)}
                     />
                     <div className="w-16 h-8 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-1 after:left-[4px] after:bg-white after:rounded-full after:h-6 after:w-8 after:transition-all peer-checked:bg-blue-600"></div>
                   </label>
                 </div>
               </div>
            </div>
          )}

          {activeTab === "payment" && (
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 p-10 shadow-sm space-y-12 animate-in slide-in-from-right-4 duration-500">
               <div>
                  <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">Liquidity Protocols</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Configuring high-velocity payment gateways</p>
               </div>

               {[
                 { id: 'razorpay', name: 'Razorpay Infrastructure', desc: 'Enterprise Digital Liquidity', checked: paymentData.razorpayEnabled, setChecked: (v:boolean) => setPaymentData({...paymentData, razorpayEnabled: v}), keys: [{label: 'Key Identifier', key: 'razorpayKeyId', type: 'text'}, {label: 'Shared Secret', key: 'razorpayKeySecret', type: 'password'}] },
                 { id: 'stripe', name: 'Stripe Global Protocol', desc: 'International Credit Settlement', checked: paymentData.stripeEnabled, setChecked: (v:boolean) => setPaymentData({...paymentData, stripeEnabled: v}), keys: [{label: 'Publishable Token', key: 'stripePublicKey', type: 'text'}, {label: 'Restricted Secret', key: 'stripeSecretKey', type: 'password'}] },
                 { id: 'upi', name: 'UPI Real-Time Rail', desc: 'Direct-to-Bank Instant Settlement', checked: upiEnabled, setChecked: (v:boolean) => setUpiEnabled(v), keys: [{label: 'VPA Identifier (UPI ID)', key: 'upiId', type: 'text'}] },
               ].map((gateway, idx) => (
                 <div key={gateway.id} className={cn("space-y-8 pb-10", idx !== 2 ? "border-b border-slate-100 dark:border-slate-800" : "")}>
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-5">
                          <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center", gateway.checked ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xl" : "bg-slate-50 dark:bg-slate-800 text-slate-300")}>
                             {gateway.id === 'upi' ? <Zap className="h-6 w-6" /> : <CreditCard className="h-6 w-6" />}
                          </div>
                          <div>
                             <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">{gateway.name}</h4>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{gateway.desc}</p>
                          </div>
                       </div>
                       <label className="relative inline-flex items-center cursor-pointer">
                         <input 
                           type="checkbox" 
                           className="sr-only peer" 
                           checked={gateway.checked}
                           onChange={(e) => gateway.setChecked(e.target.checked)}
                         />
                         <div className="w-14 h-7 bg-slate-100 dark:bg-slate-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-7 after:transition-all peer-checked:bg-blue-600"></div>
                       </label>
                    </div>

                    {gateway.checked && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-top-2 duration-300">
                         {gateway.keys.map((k: { label: string; key: string; type: string }) => (
                           <div key={k.key} className="space-y-3">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{k.label}</label>
                              <input 
                                 type={k.type}
                                 className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-black text-xs text-slate-900 dark:text-white transition-all" 
                                 value={gateway.id === 'upi' ? (upiId) : (paymentData[k.key as keyof PaymentData] as string)}
                                 onChange={(e) => {
                                    if (gateway.id === 'upi') setUpiId(e.target.value);
                                    else setPaymentData({...paymentData, [k.key as keyof PaymentData]: e.target.value});
                                 }}
                              />
                           </div>
                         ))}
                      </div>
                    )}
                 </div>
               ))}
            </div>
          )}

          {activeTab === "subscription" && (
            <div className="bg-slate-900 dark:bg-slate-950 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden animate-in slide-in-from-right-4 duration-500">
               <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 blur-[100px] rounded-full -mr-40 -mt-40 animate-pulse" />
               
               <div className="relative z-10 space-y-12">
                  <div className="flex items-center justify-between">
                     <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-400 mb-2">Service Lifecycle</p>
                        <h3 className="text-4xl font-black tracking-tighter uppercase">Enterprise Tier</h3>
                     </div>
                     <div className="h-16 w-16 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-center font-black text-xl text-blue-400">
                        {Math.min(100, Math.round((usageStats.sales / 1000) * 100))}%
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="bg-white/5 border border-white/5 backdrop-blur-md p-8 rounded-[2.5rem] space-y-6">
                        <div className="flex items-center justify-between">
                           <CreditCard className="h-8 w-8 text-blue-400" />
                           <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Auto-Renewal Active</span>
                        </div>
                        <div>
                           <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Financial Commitment</p>
                           <h4 className="text-3xl font-black mt-1">₹4,999 / annum</h4>
                        </div>
                        <div className="pt-6 border-t border-white/5 flex items-center gap-3">
                           <div className="h-2 w-2 bg-emerald-400 rounded-full" />
                           <p className="text-[10px] font-bold text-slate-400 uppercase">Settlement finalized until Oct 2026</p>
                        </div>
                     </div>

                     <div className="bg-white/5 border border-white/5 backdrop-blur-md p-8 rounded-[2.5rem] space-y-8">
                        <div>
                           <div className="flex justify-between items-center mb-4">
                              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Consumption Vector</p>
                              <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">{usageStats.sales.toLocaleString()} / 10k Limit</span>
                           </div>
                           <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.min(100, (usageStats.sales / 1000) * 100)}%` }} />
                           </div>
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                           <div>
                              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Endpoints</p>
                              <p className="text-xl font-black">{usageStats.stores} Clusters</p>
                           </div>
                           <div>
                              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Access Nodes</p>
                              <p className="text-xl font-black">{usageStats.users} Identities</p>
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="pt-10 flex flex-col md:flex-row gap-4">
                     <button onClick={() => setShowUpgradeModal(true)} className="flex-1 py-5 bg-white text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] shadow-xl hover:-translate-y-1 transition-all">
                        Upgrade Intelligence Tier
                     </button>
                     <button className="flex-1 py-5 bg-white/5 border border-white/10 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-rose-600/20 hover:text-rose-400 transition-all">
                        Decommission Account
                     </button>
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
