"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { Plus, Search, Edit, Trash2, Loader2, X, Receipt, Hash, Warehouse, PackageIcon, Download, Upload, FileUp, Info, LayoutGrid, List, ArrowUpRight, CheckCircle2 } from "lucide-react";
import * as XLSX from "xlsx";
import Image from "next/image";
import { formatCurrency } from "@/lib/utils";
import axios from "axios";
import { toast } from "sonner";
import { useStore } from "@/context/StoreContext";
import { DataTable } from "@/components/common/DataTable";
import { createColumnHelper, ColumnDef } from "@tanstack/react-table";

interface Product {
  id: string;
  name: string;
  price: number;
  costPrice?: number;
  stock: number;
  minStock?: number;
  category: string;
  description?: string;
  sku?: string;
  barcode?: string;
  hsnCode?: string;
  gstRate?: number;
  inclusiveTax?: boolean;
  image?: string;
  supplierId?: string;
  supplier?: {
      name: string;
  };
}

interface Supplier {
    id: string;
    name: string;
}

interface Category {
  id: string;
  name: string;
}

const columnHelper = createColumnHelper<Product>();

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importing, setImporting] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const { activeStore } = useStore();

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    costPrice: "",
    stock: "",
    minStock: "5",
    category: "",
    description: "",
    sku: "",
    barcode: "",
    hsnCode: "",
    gstRate: "18",
    inclusiveTax: false,
    image: "",
    supplierId: "",
  });

  const resetForm = useCallback(() => {
    setFormData({ 
        name: "", 
        price: "", 
        costPrice: "",
        stock: "", 
        minStock: "5",
        category: "", 
        description: "", 
        sku: "",
        barcode: "",
        hsnCode: "",
        gstRate: "18",
        inclusiveTax: false,
        image: "",
        supplierId: ""
    });
  }, []);

  const fetchData = useCallback(async () => {
    if (!activeStore) return;
    try {
      setLoading(true);
      const [prodRes, suppRes, catRes] = await Promise.all([
        axios.get("/api/catalog/products", { params: { storeId: activeStore.id } }),
        axios.get("/api/suppliers"),
        axios.get("/api/catalog/categories")
      ]);
      setProducts(prodRes.data);
      setSuppliers(suppRes.data);
      setCategories(catRes.data);
    } catch {
      console.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  }, [activeStore]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = useCallback(async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await axios.delete(`/api/catalog/products/${id}`);
      toast.success("Product deleted successfully");
      fetchData();
    } catch {
      toast.error("Failed to delete product");
    }
  }, [fetchData]);

  const handleEdit = useCallback((product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price.toString(),
      costPrice: product.costPrice?.toString() || "",
      stock: product.stock.toString(),
      minStock: product.minStock?.toString() || "5",
      category: product.category || "",
      description: product.description || "",
      sku: product.sku || "",
      barcode: product.barcode || "",
      hsnCode: product.hsnCode || "",
      gstRate: product.gstRate?.toString() || "18",
      inclusiveTax: product.inclusiveTax || false,
      image: product.image || "",
      supplierId: product.supplierId || "",
    });
    setShowModal(true);
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const columns: ColumnDef<Product, any>[] = useMemo(() => [
    columnHelper.accessor("name", {
      header: "Product Details",
      cell: (info) => (
        <div className="flex items-center gap-4">
          {info.row.original.image ? (
            <div className="relative h-10 w-10 rounded-lg overflow-hidden border border-blue-50">
                <Image 
                    src={info.row.original.image} 
                    alt={info.getValue() || "Product"} 
                    fill 
                    className="object-cover"
                />
            </div>
          ) : (
            <div className="h-10 w-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-lg border border-slate-100 dark:border-slate-700">
              {info.getValue()?.charAt(0) || "P"}
            </div>
          )}
          <div>
            <p className="font-black text-xs tracking-tight text-slate-900 uppercase">{info.getValue()}</p>
            <div className="flex items-center gap-2 mt-1">
                <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">{info.row.original.category || 'N/A'}</span>
                <span className="text-[9px] font-black text-slate-300">SKU: {info.row.original.sku || 'NONE'}</span>
            </div>
          </div>
        </div>
      )
    }),
    columnHelper.accessor("price", {
      header: "Pricing",
      cell: (info) => (
        <div>
           <p className="text-sm font-black text-slate-900">{formatCurrency(info.getValue())}</p>
           {info.row.original.inclusiveTax && <p className="text-[9px] text-emerald-600 font-black uppercase tracking-widest mt-0.5">Tax Included</p>}
        </div>
      )
    }),
    columnHelper.accessor("stock", {
      header: "Stock Status",
      cell: (info) => {
        const stock = info.getValue();
        const minStock = info.row.original.minStock || 5;
        const isLow = stock <= minStock;
        return (
          <div className="space-y-1.5">
              <span className={`text-sm font-black ${isLow ? 'text-rose-600' : ''}`}>{stock} units</span>
              <div className="h-1 w-16 rounded-full overflow-hidden bg-slate-100">
                  <div 
                      className={`h-full transition-all duration-1000 ${isLow ? 'bg-rose-500 w-1/3' : 'bg-emerald-500 w-full'}`}
                  />
              </div>
          </div>
        );
      }
    }),
    columnHelper.display({
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: (info) => (
        <div className="flex items-center justify-end gap-1">
          <button 
            onClick={() => handleEdit(info.row.original)}
            className="p-2.5 hover:bg-blue-50 rounded-lg text-blue-400 hover:text-blue-600 transition-all"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button 
            onClick={() => handleDelete(info.row.original.id)}
            className="p-2.5 hover:bg-rose-50 rounded-lg text-rose-400 hover:text-rose-600 transition-all"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )
    })
  ], [handleDelete, handleEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        storeId: activeStore?.id,
        supplierId: formData.supplierId || null
      };
      
      if (editingProduct) {
        await axios.put(`/api/catalog/products/${editingProduct.id}`, payload);
        toast.success("Product updated successfully");
      } else {
        await axios.post("/api/catalog/products", payload);
        toast.success("Product added successfully");
      }
      setShowModal(false);
      setEditingProduct(null);
      resetForm();
      fetchData();
    } catch (error: unknown) {
      console.error(error);
      const message = axios.isAxiosError(error) ? error.response?.data?.message : "Failed to save product. Please check your inputs.";
      toast.error(message || "Failed to save product. Please check your inputs.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportExcel = () => {
    const dataToExport = products.map(p => ({
      Name: p.name,
      Category: p.category,
      Price: p.price,
      "Cost Price": p.costPrice || 0,
      Stock: p.stock,
      "Min Stock": p.minStock || 5,
      SKU: p.sku || "",
      Barcode: p.barcode || "",
      "HSN Code": p.hsnCode || "",
      "GST Rate (%)": p.gstRate || 0,
      "Inclusive Tax": p.inclusiveTax ? "Yes" : "No",
      Supplier: p.supplier?.name || "N/A"
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Products");
    XLSX.writeFile(wb, `products_export_${activeStore?.name}_${new Date().toLocaleDateString()}.xlsx`);
    toast.success("Excel exported successfully");
  };

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: "binary" });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        // Map headers to DB fields
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const mappedData = (data as any[]).map((item: any) => ({
          name: item.Name || item.name,
          category: item.Category || item.category,
          price: item.Price || item.price,
          costPrice: item["Cost Price"] || item.costPrice,
          stock: item.Stock || item.stock,
          minStock: item["Min Stock"] || item.minStock,
          sku: item.SKU || item.sku,
          barcode: item.Barcode || item.barcode,
          hsnCode: item["HSN Code"] || item.hsnCode,
          gstRate: item["GST Rate (%)"] || item.gstRate,
          inclusiveTax: (item["Inclusive Tax"] || item.inclusiveTax) === "Yes" || item.inclusiveTax === true,
          storeId: activeStore?.id
        }));

        await axios.post("/api/catalog/products/bulk", mappedData);
        toast.success(`Successfully imported ${mappedData.length} products`);
        setShowImportModal(false);
        fetchData();
      } catch (error: unknown) {
        const message = axios.isAxiosError(error) ? error.response?.data?.message : "Failed to import products";
        toast.error(message || "Failed to import products");
      } finally {
        setImporting(false);
      }
    };
    reader.readAsBinaryString(file);
  };



  if (!activeStore) {
    return (
        <div className="h-[60vh] flex flex-col items-center justify-center space-y-4 text-center">
            <div className="h-16 w-16 bg-amber-50 rounded-full flex items-center justify-center mb-2">
                <Warehouse className="h-8 w-8 text-amber-600" />
            </div>
            <p className="text-xl font-black">No Active Store Selected</p>
            <p className="text-muted-foreground font-bold">Select a store from the header to manage its products.</p>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Inventory & Products" 
        description={`Managing catalog for ${activeStore.name}`}
        action={
          <div className="flex items-center gap-3">
            <button 
                onClick={() => setShowImportModal(true)}
                className="bg-white text-slate-900 border border-blue-100 px-6 py-2.5 rounded-xl font-black flex items-center gap-2 hover:bg-blue-50 transition-all text-xs uppercase tracking-widest"
            >
                <Upload className="h-4 w-4" /> BULK IMPORT
            </button>
            <button 
                onClick={handleExportExcel}
                className="bg-white text-emerald-600 border border-emerald-100 px-6 py-2.5 rounded-xl font-black flex items-center gap-2 hover:bg-emerald-50 transition-all text-xs uppercase tracking-widest"
            >
                <Download className="h-4 w-4" /> EXPORT EXCEL
            </button>
            <button 
                onClick={() => {
                    setEditingProduct(null);
                    resetForm();
                    setShowModal(true);
                }}
                className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-black flex items-center gap-2 hover:bg-blue-700 transition-all text-xs uppercase tracking-widest"
            >
                <Plus className="h-4 w-4" /> ADD NEW PRODUCT
            </button>
          </div>
        }
      />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 bg-muted/50 p-1 rounded-xl">
             <button 
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground hover:bg-white/50'}`}
             >
                <List className="h-4 w-4" />
             </button>
             <button 
                onClick={() => setViewMode("kanban")}
                className={`p-2 rounded-lg transition-all ${viewMode === 'kanban' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground hover:bg-white/50'}`}
             >
                <LayoutGrid className="h-4 w-4" />
             </button>
          </div>
          
          <div className="flex gap-2">
            {/* Filter controls could go here */}
          </div>
      </div>

      {viewMode === 'list' ? (
        <DataTable 
            columns={columns} 
            data={products} 
            isLoading={loading}
            searchPlaceholder="Search products, SKU or barcode..."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in fade-in duration-300">
            {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-64 bg-slate-50 dark:bg-slate-800 animate-pulse rounded-[2rem] border border-slate-100 dark:border-slate-800" />
                ))
            ) : products.map(product => (
                <div key={product.id} className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 overflow-hidden group hover:border-blue-500/50 transition-all duration-500 relative">
                    {/* Top Right Accent */}
                    <div className="absolute top-0 right-0 w-12 h-12 bg-blue-50/50 rounded-bl-[2rem] -mr-2 -mt-2 transition-transform group-hover:scale-110 pointer-events-none" />
                    
                    <div className="relative h-48 bg-slate-50 flex items-center justify-center p-4">
                        {product.image ? (
                            <Image 
                                src={product.image} 
                                alt={product.name} 
                                fill 
                                className="object-contain mix-blend-multiply transition-transform group-hover:scale-105" 
                            />
                        ) : (
                            <div className="h-20 w-20 rounded-[1.5rem] bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                                <PackageIcon className="h-10 w-10 text-slate-200" />
                            </div>
                        )}
                        <div className="absolute top-4 right-12 flex gap-2">
                            <button 
                                onClick={() => handleEdit(product)}
                                className="h-8 w-8 bg-white border border-slate-100 rounded-lg flex items-center justify-center text-slate-400 hover:text-blue-600 shadow-sm transition-all"
                            >
                                <Edit className="h-4 w-4" />
                            </button>
                            <button 
                                onClick={() => handleDelete(product.id)}
                                className="h-8 w-8 bg-white border border-slate-100 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 shadow-sm transition-all"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                        {product.stock <= (product.minStock || 5) && (
                            <div className="absolute bottom-4 left-4 bg-white border border-rose-100 text-rose-600 text-[8px] font-black uppercase px-2 py-0.5 rounded-md">
                                Stock Crisis
                            </div>
                        )}
                    </div>
                    <div className="p-6">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="font-black text-slate-900 text-sm uppercase tracking-tight line-clamp-1">{product.name}</h3>
                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{product.category}</p>
                            </div>
                            <p className="font-black text-lg text-blue-600">{formatCurrency(product.price)}</p>
                        </div>

                        <div className="space-y-3 mb-8">
                            <div className="flex justify-between items-center text-[10px] bg-slate-50 border border-slate-50 p-2.5 rounded-xl">
                                <span className="text-slate-400 uppercase font-black tracking-widest">Available</span>
                                <span className="font-black text-slate-900">{product.stock} Units</span>
                            </div>
                        </div>

                        <div className="flex items-center justify-between group/link">
                            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover/link:text-blue-600 transition-colors">Details</span>
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-[2px] bg-slate-100 group-hover/link:bg-blue-600 group-hover/link:w-12 transition-all transition-colors" />
                                <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 group-hover/link:text-blue-600 transition-colors" />
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      )}


      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl my-8 overflow-hidden animate-in zoom-in duration-300">
            <div className="p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="h-14 w-14 bg-blue-600 rounded-[1.25rem] flex items-center justify-center shadow-xl shadow-blue-500/20">
                    <PackageIcon className="h-7 w-7 text-white" />
                </div>
                <div>
                    <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{editingProduct ? 'Update Product' : 'Catalog New Item'}</h2>
                    <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em]">Inventory Management Terminal</p>
                </div>
              </div>
              <button 
                onClick={() => {
                    setShowModal(false);
                    setEditingProduct(null);
                }} 
                className="h-10 w-10 hover:bg-muted rounded-full flex items-center justify-center transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* General Info */}
                <div className="space-y-6 md:col-span-2">
                    <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] border-b border-dashed pb-2">Business Metadata</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-muted-foreground uppercase tracking-wider px-1">Product Title</label>
                            <input 
                                required 
                                placeholder="iPhone 15 Pro Max, etc."
                                className="w-full bg-muted/50 border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary outline-none font-bold"
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-muted-foreground uppercase tracking-wider px-1">Product Category</label>
                            <select 
                                className="w-full bg-muted/50 border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary outline-none font-bold appearance-none"
                                value={formData.category}
                                onChange={(e) => setFormData({...formData, category: e.target.value})}
                            >
                                <option value="">Select Category</option>
                                {categories.map(c => (
                                    <option key={c.id} value={c.name}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-[11px] font-black text-muted-foreground uppercase tracking-wider px-1">Primary Supplier / Vendor</label>
                            <select 
                                className="w-full bg-muted/50 border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary outline-none font-bold appearance-none"
                                value={formData.supplierId}
                                onChange={(e) => setFormData({...formData, supplierId: e.target.value})}
                            >
                                <option value="">Direct / Walk-in Purchase</option>
                                {suppliers.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Pricing & GST */}
                <div className="space-y-6 md:col-span-2">
                    <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] border-b border-dashed pb-2">Financials & Taxation</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-muted-foreground uppercase tracking-wider px-1">Selling Price (MRP)</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-slate-400">₹</span>
                                <input 
                                    type="number" step="0.01" required 
                                    className="w-full bg-muted/50 border-none rounded-2xl pl-10 pr-5 py-4 focus:ring-2 focus:ring-primary outline-none font-black text-xl text-primary"
                                    value={formData.price}
                                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-muted-foreground uppercase tracking-wider px-1">Cost Price (CP)</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-slate-400">₹</span>
                                <input 
                                    type="number" step="0.01" 
                                    className="w-full bg-muted/50 border-none rounded-2xl pl-10 pr-5 py-4 focus:ring-2 focus:ring-primary outline-none font-bold"
                                    value={formData.costPrice}
                                    onChange={(e) => setFormData({...formData, costPrice: e.target.value})}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-muted-foreground uppercase tracking-wider px-1">GST Slab (%)</label>
                            <select 
                                className="w-full bg-muted/50 border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary outline-none font-bold appearance-none"
                                value={formData.gstRate}
                                onChange={(e) => setFormData({...formData, gstRate: e.target.value})}
                            >
                                <option value="0">0% (Nil)</option>
                                <option value="5">5%</option>
                                <option value="12">12%</option>
                                <option value="18">18%</option>
                                <option value="28">28%</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex items-center justify-between p-5 bg-primary/5 rounded-[2rem] border border-primary/10">
                        <div className="flex gap-4 items-center">
                            <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                                <Receipt className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <p className="font-black text-sm">Inclusive of all taxes</p>
                                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">Selling price includes GST component</p>
                            </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={formData.inclusiveTax}
                                onChange={(e) => setFormData({ ...formData, inclusiveTax: e.target.checked })}
                                className="sr-only peer"
                            />
                            <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary shadow-inner"></div>
                        </label>
                    </div>
                </div>

                {/* Inventory & Tracking */}
                <div className="space-y-6 md:col-span-2">
                    <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] border-b border-dashed pb-2">Logistics & Barcoding</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-muted-foreground uppercase tracking-wider px-1">Opening Inventory</label>
                            <input 
                                type="number" required 
                                className="w-full bg-muted/50 border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary outline-none font-bold"
                                value={formData.stock}
                                onChange={(e) => setFormData({...formData, stock: e.target.value})}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-muted-foreground uppercase tracking-wider px-1">Low Stock Alert</label>
                            <input 
                                type="number" 
                                className="w-full bg-muted/50 border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary outline-none font-bold"
                                value={formData.minStock}
                                onChange={(e) => setFormData({...formData, minStock: e.target.value})}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-muted-foreground uppercase tracking-wider px-1">Legal HSN Code</label>
                            <input 
                                placeholder="8-digit HSN"
                                className="w-full bg-muted/50 border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary outline-none font-bold"
                                value={formData.hsnCode}
                                onChange={(e) => setFormData({...formData, hsnCode: e.target.value})}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-muted-foreground uppercase tracking-wider px-1">Product SKU</label>
                            <div className="relative">
                                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input 
                                    placeholder="Unique Catalog ID"
                                    className="w-full bg-muted/50 border-none rounded-2xl pl-12 pr-5 py-4 focus:ring-2 focus:ring-primary outline-none font-bold"
                                    value={formData.sku}
                                    onChange={(e) => setFormData({...formData, sku: e.target.value})}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-muted-foreground uppercase tracking-wider px-1">GTIN / Barcode (EAN)</label>
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input 
                                    placeholder="Scan or Enter"
                                    className="w-full bg-muted/50 border-none rounded-2xl pl-12 pr-5 py-4 focus:ring-2 focus:ring-primary outline-none font-bold"
                                    value={formData.barcode}
                                    onChange={(e) => setFormData({...formData, barcode: e.target.value})}
                                />
                            </div>
                        </div>
                    </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-8 py-5 rounded-[2rem] font-black bg-muted text-muted-foreground hover:bg-muted/80 transition-all uppercase tracking-widest text-xs"
                  >
                    Discard Changes
                  </button>
                  <button 
                    disabled={submitting}
                    className="flex-[2] bg-primary text-primary-foreground py-5 rounded-[2rem] font-black shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50 uppercase tracking-widest text-xs"
                  >
                    {submitting ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                        <CheckCircle2 className="h-5 w-5" />
                    )}
                    {submitting ? "Processing Transaction..." : editingProduct ? "Commit Updates" : "Initialize SKU"}
                  </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showImportModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
          <div className="bg-card w-full max-w-lg rounded-[2.5rem] border shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 bg-emerald-500 rounded-2xl flex items-center justify-center">
                    <Upload className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-black">Bulk Product Import</h3>
              </div>
              <button 
                onClick={() => setShowImportModal(false)}
                className="h-8 w-8 hover:bg-muted rounded-full flex items-center justify-center transition-colors"
                title="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-8 space-y-6">
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3">
                    <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-black text-amber-900">Import Guideline</p>
                        <p className="text-xs font-bold text-amber-700/80 leading-relaxed">
                            Upload an Excel (.xlsx) file with columns: <br/>
                            <span className="font-black">Name, Category, Price, Cost Price, Stock, SKU, Barcode, HSN Code, GST Rate (%)</span>
                        </p>
                    </div>
                </div>

                <div className="relative group">
                    <input 
                        type="file" 
                        accept=".xlsx, .csv"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        onChange={handleImportExcel}
                        disabled={importing}
                        title="Upload products"
                    />
                    <div className="border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center group-hover:border-emerald-400 group-hover:bg-emerald-50/50 transition-all flex flex-col items-center gap-4">
                        {importing ? (
                            <>
                                <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
                                <p className="font-black text-sm uppercase tracking-widest text-emerald-600">Processing Catalog...</p>
                            </>
                        ) : (
                            <>
                                <FileUp className="h-12 w-12 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                                <div>
                                    <p className="font-black text-lg group-hover:text-emerald-700 transition-colors">Select Excel File</p>
                                    <p className="text-xs font-bold text-muted-foreground">or drag and drop your spreadsheet here</p>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={() => setShowImportModal(false)}
                        className="flex-1 py-4 rounded-2xl font-black bg-muted text-muted-foreground text-xs uppercase tracking-widest hover:bg-muted/80 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => handleExportExcel()}
                        className="flex-1 py-4 rounded-2xl font-black border text-slate-900 text-xs uppercase tracking-widest hover:bg-muted transition-colors"
                    >
                        Download Template
                    </button>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


