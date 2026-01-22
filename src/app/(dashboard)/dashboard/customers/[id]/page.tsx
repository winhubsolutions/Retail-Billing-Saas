"use client";

import { use, useEffect, useState, useCallback } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  ArrowLeft, 
  Loader2, 
  ShoppingBag, 
  DollarSign, 
  TrendingUp,
  Plus,
  FileText,
  Clock,
  Edit
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { formatCurrency } from "@/lib/utils";
import axios from "axios";
import Link from "next/link";
import { format } from "date-fns";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { CustomerFormModal } from "@/components/customers/CustomerFormModal";

interface Invoice {
  id: string;
  invoiceNumber: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
}

interface CustomerDetails {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  createdAt: string;
  totalSpent: number;
  recentInvoices: Invoice[];
  _count: {
    invoices: number;
  };
}

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [customer, setCustomer] = useState<CustomerDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchCustomer = useCallback(async () => {
    try {
      const res = await axios.get(`/api/customers/${id}`);
      setCustomer(res.data);
    } catch (error) {
      toast.error("Failed to load customer details");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCustomer();
  }, [fetchCustomer]);

  if (loading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-12 w-12 text-primary animate-spin" />
        <p className="text-muted-foreground font-black animate-pulse uppercase tracking-widest text-xs">Loading Profile...</p>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="h-[50vh] flex flex-col items-center justify-center text-center space-y-4">
        <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center">
          <User className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-black">Customer Not Found</h2>
        <Link href="/dashboard/customers" className="text-primary font-bold hover:underline">
          Back to Customers
        </Link>
      </div>
    );
  }

  const averageOrderValue = customer._count.invoices > 0 
    ? customer.totalSpent / customer._count.invoices 
    : 0;

  const chartData = customer.recentInvoices
    .slice()
    .reverse()
    .map(inv => ({
      date: format(new Date(inv.createdAt), "MMM dd"),
      amount: inv.totalAmount
    }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <Link 
          href="/dashboard/customers" 
          className="inline-flex items-center gap-2 text-xs font-black text-muted-foreground hover:text-primary mb-4 uppercase tracking-wider transition-colors"
        >
          <ArrowLeft className="h-3 w-3" /> Back to List
        </Link>
        <PageHeader 
          title={customer.name}
          description="Customer Profile & Order History"
          action={
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-card text-foreground px-4 py-2.5 rounded-xl font-black flex items-center gap-2 hover:bg-muted border shadow-sm transition-all"
              >
                <Edit className="h-4 w-4" /> Edit Profile
              </button>
              <button 
                onClick={() => router.push(`/dashboard/pos?customerId=${customer.id}`)}
                className="bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-black flex items-center gap-2 hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all hover:-translate-y-0.5 active:translate-y-0"
              >
                <Plus className="h-5 w-5" /> New Sale
              </button>
            </div>
          }
        />
      </div>

      <CustomerFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchCustomer} 
        initialData={{
          ...customer,
          email: customer.email ?? undefined,
          phone: customer.phone ?? undefined,
          address: customer.address ?? undefined,
        }}
      />

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card p-6 rounded-[2rem] border shadow-sm flex items-center gap-5">
          <div className="h-16 w-16 bg-green-500/10 rounded-2xl flex items-center justify-center">
            <DollarSign className="h-8 w-8 text-green-600" />
          </div>
          <div>
            <p className="text-xs font-black uppercase text-muted-foreground tracking-widest">Lifetime Spend</p>
            <h3 className="text-3xl font-black text-foreground mt-1 tracking-tight">{formatCurrency(customer.totalSpent)}</h3>
          </div>
        </div>

        <div className="bg-card p-6 rounded-[2rem] border shadow-sm flex items-center gap-5">
          <div className="h-16 w-16 bg-blue-500/10 rounded-2xl flex items-center justify-center">
            <ShoppingBag className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <p className="text-xs font-black uppercase text-muted-foreground tracking-widest">Total Orders</p>
            <h3 className="text-3xl font-black text-foreground mt-1 tracking-tight">{customer._count.invoices}</h3>
          </div>
        </div>

        <div className="bg-card p-6 rounded-[2rem] border shadow-sm flex items-center gap-5">
          <div className="h-16 w-16 bg-orange-500/10 rounded-2xl flex items-center justify-center">
            <TrendingUp className="h-8 w-8 text-orange-600" />
          </div>
          <div>
            <p className="text-xs font-black uppercase text-muted-foreground tracking-widest">Avg. Order Value</p>
            <h3 className="text-3xl font-black text-foreground mt-1 tracking-tight">{formatCurrency(averageOrderValue)}</h3>
          </div>
        </div>
      </div>

      {/* Analytics Chart */}
      {chartData.length > 0 && (
        <div className="bg-card p-8 rounded-[2.5rem] border shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" /> Spending Trend
            </h3>
            <p className="text-sm font-bold text-muted-foreground">Recent Activity</p>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#64748B', fontWeight: 600 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#64748B', fontWeight: 600 }} 
                />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border-none">
                          <p className="text-[10px] uppercase tracking-widest font-black opacity-70 mb-1">{payload[0].payload.date}</p>
                          <p className="font-bold text-lg">{formatCurrency(payload[0].value as number)}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar 
                  dataKey="amount" 
                  fill="hsl(var(--primary))" 
                  radius={[6, 6, 6, 6]} 
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Info Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-card p-8 rounded-[2.5rem] border shadow-sm space-y-8 h-full">
             <div>
               <h3 className="text-xl font-black flex items-center gap-2 mb-6">
                 <User className="h-5 w-5 text-primary" /> Contact Details
               </h3>
               <div className="space-y-6">
                 <div className="flex items-start gap-4">
                   <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center shrink-0">
                     <Mail className="h-4 w-4 text-muted-foreground" />
                   </div>
                   <div className="min-w-0">
                     <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-0.5">Email</p>
                     <p className="font-bold text-sm truncate" title={customer.email || ""}>{customer.email || "N/A"}</p>
                   </div>
                 </div>

                 <div className="flex items-start gap-4">
                   <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center shrink-0">
                     <Phone className="h-4 w-4 text-muted-foreground" />
                   </div>
                   <div>
                     <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-0.5">Phone</p>
                     <p className="font-bold text-sm">{customer.phone || "N/A"}</p>
                   </div>
                 </div>

                 <div className="flex items-start gap-4">
                   <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center shrink-0">
                     <MapPin className="h-4 w-4 text-muted-foreground" />
                   </div>
                   <div>
                     <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-0.5">Address</p>
                     <p className="font-bold text-sm leading-relaxed">{customer.address || "N/A"}</p>
                   </div>
                 </div>

                 <div className="flex items-start gap-4 pt-6 border-t border-dashed">
                   <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center shrink-0">
                     <Calendar className="h-4 w-4 text-muted-foreground" />
                   </div>
                   <div>
                     <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-0.5">Customer Since</p>
                     <p className="font-bold text-sm">{format(new Date(customer.createdAt), "MMMM dd, yyyy")}</p>
                   </div>
                 </div>
               </div>
             </div>
          </div>
        </div>

        {/* Invoice History */}
        <div className="lg:col-span-2">
          <div className="bg-card rounded-[2.5rem] border shadow-sm overflow-hidden flex flex-col h-full">
            <div className="p-8 border-b">
              <h3 className="text-xl font-black flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" /> Recent Orders
              </h3>
            </div>
            
            <div className="flex-1 overflow-x-auto">
              {customer.recentInvoices.length === 0 ? (
                 <div className="h-64 flex flex-col items-center justify-center text-center opacity-50 p-8">
                   <ShoppingBag className="h-16 w-16 mb-4 text-muted-foreground/50" />
                   <p className="font-black text-lg">No orders yet</p>
                   <p className="text-sm text-muted-foreground">Start selling to see history here.</p>
                 </div>
              ) : (
                <table className="w-full text-left">
                  <thead className="bg-muted/30">
                    <tr>
                      <th className="px-8 py-4 text-[10px] font-black uppercase text-muted-foreground tracking-widest">Invoice</th>
                      <th className="px-8 py-4 text-[10px] font-black uppercase text-muted-foreground tracking-widest">Date</th>
                      <th className="px-8 py-4 text-[10px] font-black uppercase text-muted-foreground tracking-widest">Amount</th>
                      <th className="px-8 py-4 text-[10px] font-black uppercase text-muted-foreground tracking-widest">Status</th>
                      <th className="px-8 py-4 text-right"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {customer.recentInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-muted/10 transition-colors group">
                        <td className="px-8 py-5">
                          <span className="font-black font-mono text-sm">{inv.invoiceNumber}</span>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                            <Clock className="h-3.5 w-3.5" />
                            {format(new Date(inv.createdAt), "MMM dd, yyyy")}
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <span className="font-black text-sm">{formatCurrency(inv.totalAmount)}</span>
                        </td>
                        <td className="px-8 py-5">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-black uppercase bg-green-500/10 text-green-600 border border-green-500/20">
                            {inv.status}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-right">
                          <Link 
                            href={`/dashboard/invoices/${inv.id}`}
                            className="text-xs font-bold text-primary opacity-0 group-hover:opacity-100 transition-all hover:underline"
                          >
                            View Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            {customer.recentInvoices.length > 0 && (
                <div className="p-4 border-t bg-muted/20 text-center">
                    <Link href={`/dashboard/invoices?search=${customer.name}`} className="text-xs font-black text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest">
                        View All Invoices
                    </Link>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
