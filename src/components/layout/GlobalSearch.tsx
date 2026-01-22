"use client";

import { useState, useEffect, useCallback } from "react";
import { 
  Search, 
  Package, 
  User, 
  FileText, 
  Command,
  Loader2,
  X,
  ArrowRight
} from "lucide-react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { formatCurrency } from "@/lib/utils";

interface SearchResults {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  products: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  customers: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  invoices: any[];
}

export const GlobalSearch = () => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen(true);
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSearch = useCallback(async (val: string) => {
    setQuery(val);
    if (val.length < 2) {
      setResults(null);
      return;
    }
    setLoading(true);
    try {
      const res = await axios.get(`/api/search?q=${val}`);
      setResults(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const navigateTo = (path: string) => {
    router.push(path);
    setIsOpen(false);
    setQuery("");
    setResults(null);
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="flex-1 max-w-md relative group hidden md:block text-left"
      >
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-400 group-hover:text-blue-600 transition-colors" />
        <div className="w-full bg-white border border-blue-50 rounded-xl pl-11 pr-4 py-2.5 text-xs font-black text-slate-300 transition-all hover:border-blue-200 uppercase tracking-widest">
          Search Terminal...
        </div>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded border border-blue-50 bg-white text-[9px] font-black text-blue-200 pointer-events-none">
          ⌘K
        </div>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] px-4">
      <div 
        className="absolute inset-0 bg-white/10" 
        onClick={() => setIsOpen(false)}
      />
      
      <div className="relative w-full max-w-2xl bg-white border border-blue-100 rounded-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-blue-50 flex items-center gap-4">
          <Search className="h-5 w-5 text-blue-600" />
          <input 
            autoFocus
            type="text"
            placeholder="Search everything..."
            className="flex-1 bg-transparent border-none outline-none text-base font-black placeholder:text-slate-200 uppercase tracking-tight"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
          />
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
          ) : (
            <button onClick={() => setIsOpen(false)}>
              <X className="h-5 w-5 text-slate-300 hover:text-blue-600" />
            </button>
          )}
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 custom-scrollbar">
          {!results && !loading && (
            <div className="py-12 text-center space-y-4">
              <Command className="h-12 w-12 mx-auto text-muted-foreground/20" />
              <p className="text-sm font-black text-muted-foreground/50 uppercase tracking-widest">
                Start typing to search...
              </p>
            </div>
          )}

          {results && (
            <div className="space-y-8">
              {results.products.length > 0 && (
                <div>
                  <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3 px-2">Products</h3>
                  <div className="space-y-1">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {results.products.map((p: any) => (
                      <button 
                        key={p.id}
                        onClick={() => navigateTo(`/dashboard/catalog/products?id=${p.id}`)}
                        className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-primary/5 group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center">
                            <Package className="h-5 w-5" />
                          </div>
                          <div className="text-left">
                            <p className="text-sm font-bold">{p.name}</p>
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{p.sku || 'No SKU'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-black text-primary">{formatCurrency(p.price)}</span>
                          <ArrowRight className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-all translate-x-[-10px] group-hover:translate-x-0" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.customers.length > 0 && (
                <div>
                  <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3 px-2">Customers</h3>
                  <div className="space-y-1">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {results.customers.map((c: any) => (
                      <button 
                         key={c.id}
                         onClick={() => navigateTo(`/dashboard/customers?id=${c.id}`)}
                         className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-emerald-500/5 group"
                      >
                        <div className="flex items-center gap-3">
                           <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                              <User className="h-5 w-5" />
                           </div>
                           <div className="text-left">
                              <p className="text-sm font-bold">{c.name}</p>
                              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{c.phone || 'No Phone'}</p>
                           </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-emerald-600 opacity-0 group-hover:opacity-100 transition-all translate-x-[-10px] group-hover:translate-x-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.invoices.length > 0 && (
                <div>
                  <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3 px-2">Invoices</h3>
                  <div className="space-y-1">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {results.invoices.map((i: any) => (
                      <button 
                         key={i.id}
                         onClick={() => navigateTo(`/dashboard/sales/invoices?search=${i.invoiceNumber}`)}
                         className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-orange-500/5 group"
                      >
                        <div className="flex items-center gap-3">
                           <div className="h-10 w-10 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
                              <FileText className="h-5 w-5" />
                           </div>
                           <div className="text-left">
                              <p className="text-sm font-bold">{i.invoiceNumber}</p>
                              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                                {new Date(i.createdAt).toLocaleDateString()}
                              </p>
                           </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-black text-orange-600">{formatCurrency(i.totalAmount)}</span>
                          <ArrowRight className="h-4 w-4 text-orange-600 opacity-0 group-hover:opacity-100 transition-all translate-x-[-10px] group-hover:translate-x-0" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results && Object.values(results).every(arr => arr.length === 0) && !loading && (
                <div className="py-12 text-center space-y-4">
                  <p className="text-sm font-black text-muted-foreground/50 uppercase tracking-widest">
                    No results found for &quot;{query}&quot;
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-blue-50 flex items-center justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
          <div className="flex gap-4">
            <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded border border-blue-50 bg-white">ESC</kbd> to close</span>
            <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded border border-blue-50 bg-white">↓</kbd><kbd className="px-1.5 py-0.5 rounded border border-blue-50 bg-white">↑</kbd> to navigate</span>
          </div>
          <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded border border-blue-50 bg-white">ENTER</kbd> to select</span>
        </div>
      </div>
    </div>
  );
};
