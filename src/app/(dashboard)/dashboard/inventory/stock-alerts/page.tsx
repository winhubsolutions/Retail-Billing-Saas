
"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  AlertTriangle, 
  AlertCircle,
  PackageX,
  RefreshCcw,
  Phone,
  Mail,
  Loader2,
  ArrowRight
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";

interface AlertProduct {
    id: string;
    name: string;
    sku: string | null;
    stock: number;
    minStock: number;
    supplier: {
        name: string;
        phone: string | null;
        email: string | null;
    } | null;
}

export default function StockAlertsPage() {
  const { activeStore } = useStore();
  
  const [alerts, setAlerts] = useState<AlertProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeStore) fetchAlerts();
  }, [activeStore]);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/inventory/alerts?storeId=${activeStore?.id}`);
      setAlerts(res.data.lowStock);
    } catch {
      toast.error("Failed to load alerts");
    } finally {
      setLoading(false);
    }
  };

  const outOfStock = alerts.filter(a => a.stock <= 0);
  const lowStock = alerts.filter(a => a.stock > 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <PageHeader 
        title="Stock Alerts" 
        description="Monitor low stock items and replenish inventory."
        action={
             <button 
                onClick={fetchAlerts}
                className="bg-muted hover:bg-muted/80 text-muted-foreground px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all"
             >
                <RefreshCcw className="h-4 w-4" /> Refresh
             </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-red-50 border border-red-100 p-6 rounded-3xl flex items-center gap-4">
              <div className="h-12 w-12 bg-red-100 rounded-2xl flex items-center justify-center text-red-600">
                  <PackageX className="h-6 w-6" />
              </div>
              <div>
                  <p className="text-xs font-black uppercase text-red-800 tracking-widest">Out of Stock</p>
                  <p className="text-2xl font-black text-red-700">{outOfStock.length} Items</p>
              </div>
          </div>
          <div className="bg-amber-50 border border-amber-100 p-6 rounded-3xl flex items-center gap-4">
              <div className="h-12 w-12 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600">
                  <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                  <p className="text-xs font-black uppercase text-amber-800 tracking-widest">Low Stock</p>
                  <p className="text-2xl font-black text-amber-700">{lowStock.length} Items</p>
              </div>
          </div>
      </div>

      {/* Out of Stock Section */}
      {outOfStock.length > 0 && (
          <div className="space-y-4">
              <h3 className="font-black text-lg flex items-center gap-2 text-red-600">
                  <AlertCircle className="h-5 w-5" /> Critical - Out of Stock
              </h3>
              <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                      <table className="w-full text-left">
                          <thead className="bg-red-50/50">
                              <tr>
                                  <th className="px-6 py-4 text-xs font-black uppercase text-red-900">Product</th>
                                  <th className="px-6 py-4 text-xs font-black uppercase text-red-900">SKU</th>
                                  <th className="px-6 py-4 text-xs font-black uppercase text-red-900">Current Stock</th>
                                  <th className="px-6 py-4 text-xs font-black uppercase text-red-900">Min Level</th>
                                  <th className="px-6 py-4 text-xs font-black uppercase text-red-900">Supplier</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y">
                              {outOfStock.map(item => (
                                  <tr key={item.id} className="hover:bg-muted/20">
                                      <td className="px-6 py-4 font-black">{item.name}</td>
                                      <td className="px-6 py-4 text-sm text-muted-foreground">{item.sku || '-'}</td>
                                      <td className="px-6 py-4">
                                          <span className="bg-red-100 text-red-700 px-2 py-1 rounded-lg text-xs font-black">
                                              {item.stock}
                                          </span>
                                      </td>
                                      <td className="px-6 py-4 text-sm font-bold">{item.minStock}</td>
                                      <td className="px-6 py-4">
                                          {item.supplier ? (
                                              <div className="flex items-center gap-3">
                                                  <span className="text-sm font-bold">{item.supplier.name}</span>
                                                  {item.supplier.phone && (
                                                      <a href={`tel:${item.supplier.phone}`} className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-colors" title="Call">
                                                          <Phone className="h-3 w-3" />
                                                      </a>
                                                  )}
                                                  {item.supplier.email && (
                                                       <a href={`mailto:${item.supplier.email}`} className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-colors" title="Email">
                                                          <Mail className="h-3 w-3" />
                                                      </a>
                                                  )}
                                              </div>
                                          ) : (
                                              <span className="text-xs text-muted-foreground italic">No Supplier</span>
                                          )}
                                      </td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
              </div>
          </div>
      )}

      {/* Low Stock Section */}
      <div className="space-y-4">
          <h3 className="font-black text-lg flex items-center gap-2 text-amber-600">
              <AlertTriangle className="h-5 w-5" /> Warnings - Low Stock
          </h3>
          <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
             {loading ? (
                <div className="p-20 flex flex-col items-center justify-center space-y-4">
                    <Loader2 className="h-10 w-10 text-primary animate-spin" />
                    <p className="text-muted-foreground font-medium animate-pulse">Checking inventory levels...</p>
                </div>
             ) : lowStock.length === 0 && outOfStock.length === 0 ? (
                 <div className="p-20 text-center space-y-4">
                    <div className="h-16 w-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto">
                       <AlertCircle className="h-8 w-8 text-emerald-600" />
                    </div>
                    <p className="text-lg font-black text-emerald-700">All Stock Healthy!</p>
                    <p className="text-sm font-bold text-muted-foreground">No products are below minimum thresholds.</p>
                 </div>
             ) : lowStock.length === 0 ? (
                 <div className="p-10 text-center text-muted-foreground font-bold">No other low stock items.</div>
             ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                      <thead className="bg-muted/30">
                          <tr>
                              <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Product</th>
                              <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">SKU</th>
                              <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Current Stock</th>
                              <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Min Level</th>
                              <th className="px-6 py-4 text-xs font-black uppercase text-muted-foreground">Supplier</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y">
                          {lowStock.map(item => (
                              <tr key={item.id} className="hover:bg-muted/20">
                                  <td className="px-6 py-4 font-black">{item.name}</td>
                                  <td className="px-6 py-4 text-sm text-muted-foreground">{item.sku || '-'}</td>
                                  <td className="px-6 py-4">
                                      <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded-lg text-xs font-black">
                                          {item.stock}
                                      </span>
                                  </td>
                                  <td className="px-6 py-4 text-sm font-bold">{item.minStock}</td>
                                  <td className="px-6 py-4">
                                      {item.supplier ? (
                                          <div className="flex items-center gap-3">
                                              <span className="text-sm font-bold">{item.supplier.name}</span>
                                              {item.supplier.phone && (
                                                  <a href={`tel:${item.supplier.phone}`} className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-colors" title="Call">
                                                      <Phone className="h-3 w-3" />
                                                  </a>
                                              )}
                                              {item.supplier.email && (
                                                   <a href={`mailto:${item.supplier.email}`} className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-colors" title="Email">
                                                      <Mail className="h-3 w-3" />
                                                  </a>
                                              )}
                                          </div>
                                      ) : (
                                          <span className="text-xs text-muted-foreground italic">No Supplier</span>
                                      )}
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
                </div>
             )}
          </div>
      </div>
    </div>
  );
}