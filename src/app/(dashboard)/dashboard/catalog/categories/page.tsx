"use client";

import { useState, useEffect, useCallback } from "react";
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Layers, 
  Package, 
  ChevronRight,
  Loader2,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
  _count: {
    products: number;
  };
  createdAt: string;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  
  // Form State
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/catalog/categories");
      setCategories(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setSubmitting(true);
      if (editingCategory) {
        await axios.patch(`/api/catalog/categories/${editingCategory.id}`, { name });
        toast.success("Category updated successfully");
      } else {
        await axios.post("/api/catalog/categories", { name });
        toast.success("Category created successfully");
      }
      setIsModalOpen(false);
      setName("");
      setEditingCategory(null);
      fetchCategories();
    } catch (err: unknown) {
      const message = err instanceof AxiosError ? err.response?.data?.message : "Operation failed";
      toast.error(message || "Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(id);
      await axios.delete(`/api/catalog/categories/${id}`);
      toast.success("Category deleted");
      fetchCategories();
    } catch (err: unknown) {
      const message = err instanceof AxiosError ? err.response?.data?.message : "Failed to delete";
      toast.error(message || "Failed to delete");
    } finally {
      setIsDeleting(null);
    }
  };

  const openEdit = (cat: Category) => {
    setEditingCategory(cat);
    setName(cat.name);
    setIsModalOpen(true);
  };

  const filtered = categories.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
      <PageHeader 
        title="Category Architecture" 
        description="Organize your commercial assets into high-performance logical segments"
        action={
          <button 
            onClick={() => { setEditingCategory(null); setName(""); setIsModalOpen(true); }}
            className="flex items-center gap-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all active:scale-95 shadow-xl shadow-slate-900/10"
          >
            <Plus className="h-4 w-4" /> New Segment
          </button>
        }
      />

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          <input
            type="text"
            placeholder="Query segment database..."
            className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[1.5rem] pl-14 pr-6 py-4 placeholder:text-slate-400 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none transition-all font-bold text-sm uppercase tracking-tight"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-4 bg-white dark:bg-slate-900 px-6 py-4 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
           <Layers className="h-4 w-4 text-blue-500" />
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Segments: {categories.length}</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading ? (
             Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-48 bg-slate-100 dark:bg-slate-800 rounded-[2.5rem] animate-pulse" />
             ))
        ) : filtered.length === 0 ? (
            <div className="col-span-full py-40 text-center opacity-30">
                <div className="h-24 w-24 bg-slate-100 dark:bg-slate-800 rounded-[2.5rem] mx-auto flex items-center justify-center mb-6">
                    <Layers className="h-10 w-10 text-slate-400" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Database Empty / No Matches</p>
            </div>
        ) : (
            filtered.map((cat) => (
                <div 
                    key={cat.id} 
                    className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-[2.5rem] hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-500 relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-blue-500/10 transition-colors" />
                    
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-8">
                            <div className="h-14 w-14 bg-slate-50 dark:bg-slate-800 rounded-[1.2rem] flex items-center justify-center border border-slate-100 dark:border-slate-700 group-hover:scale-110 transition-transform duration-500 text-blue-600">
                                <Package className="h-6 w-6" />
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => openEdit(cat)} className="h-10 w-10 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all">
                                    <Edit2 className="h-4 w-4" />
                                </button>
                                <button 
                                    onClick={() => handleDelete(cat.id)} 
                                    className="h-10 w-10 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center justify-center text-slate-400 hover:text-rose-600 transition-all"
                                    disabled={isDeleting === cat.id}
                                >
                                    {isDeleting === cat.id ? <Loader2 className="h-4 w-4 animate-spin text-rose-500" /> : <Trash2 className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-3 group-hover:text-blue-600 transition-colors">
                            {cat.name}
                        </h3>
                        
                        <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-50 dark:border-slate-800/50">
                            <div className="flex flex-col">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Stock Density</span>
                                <span className="text-sm font-black text-slate-700 dark:text-slate-300">{cat._count.products} SKU Units</span>
                            </div>
                            <button className="h-10 w-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                                <ChevronRight className="h-4 w-4 text-slate-400" />
                            </button>
                        </div>
                    </div>
                </div>
            ))
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 animate-in fade-in duration-300">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
            <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[3rem] p-12 shadow-2xl relative border border-slate-100 dark:border-slate-800 animate-in zoom-in-95 duration-300">
                <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500/10 blur-[60px] rounded-full -mr-20 -mt-20" />
                
                <div className="relative z-10">
                    <div className="h-16 w-16 bg-blue-50 dark:bg-blue-900/20 rounded-[1.5rem] flex items-center justify-center mb-8 border border-blue-100 dark:border-blue-800">
                        <Sparkles className="h-8 w-8 text-blue-600" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
                        {editingCategory ? "Define Architecture" : "Initialize Segment"}
                    </h2>
                    <p className="text-slate-400 text-sm font-medium mb-10">Construct a new logical node for your commercial catalog.</p>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Segment Nom de Guerre</label>
                            <input
                                autoFocus
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="E.g. Quantum Computing Peripherals"
                                className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-[1.2rem] px-6 py-5 text-sm font-bold placeholder:text-slate-300 dark:placeholder:text-slate-600 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                            />
                        </div>

                        <div className="flex gap-4 pt-4">
                            <button 
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="flex-1 px-8 py-5 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                            >
                                Abort
                            </button>
                            <button 
                                type="submit"
                                disabled={submitting || !name.trim()}
                                className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-blue-500/20 active:scale-95 transition-all disabled:opacity-50"
                            >
                                {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                                    <>
                                        {editingCategory ? "Commence Update" : "Confirm Construction"}
                                        <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}