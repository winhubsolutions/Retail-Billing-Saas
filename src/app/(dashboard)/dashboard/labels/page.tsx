"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { 
  Barcode, 
  Search, 
  Printer, 
  LayoutGrid, 
  Type, 
  Tag, 
  Plus, 
  Trash2, 
  Loader2, 
  Monitor,
  Check,
  Package
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";

interface Product {
  id: string;
  name: string;
  price: number;
  sku: string | null;
  barcode: string | null;
}

interface SelectedItem extends Product {
  quantity: number;
}

export default function BarcodeLabelsPage() {
  const { user } = useAuth();
  const { activeStore } = useStore();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  
  const [labelType, setLabelType] = useState<"BARCODE" | "QR_CODE" | "PRICE_TAG" | "SHELF_LABEL">("BARCODE");
  const [labelSize, setLabelSize] = useState<"A4_30" | "A4_40" | "THERMAL_58MM" | "THERMAL_80MM">("A4_30");
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get("/api/labels");
      setProducts(res.data.products || []);
    } catch (error) {
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const addItem = (product: Product) => {
    const existing = selectedItems.find(item => item.id === product.id);
    if (existing) {
      setSelectedItems(selectedItems.map(item => 
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setSelectedItems([...selectedItems, { ...product, quantity: 12 }]);
    }
  };

  const removeItem = (id: string) => {
    setSelectedItems(selectedItems.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, qty: number) => {
    setSelectedItems(selectedItems.map(item => 
      item.id === id ? { ...item, quantity: Math.max(1, qty) } : item
    ));
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.sku?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.barcode?.includes(searchQuery)
  ).slice(0, 10);

  const handlePrint = async () => {
    if (selectedItems.length === 0) {
      toast.error("Please add products to print");
      return;
    }

    setIsPrinting(true);
    try {
      // Log printing actions
      for (const item of selectedItems) {
        await axios.post("/api/labels", {
          productId: item.id,
          labelType,
          size: labelSize,
          quantity: item.quantity
        });
      }
      
      toast.success("Preparing print view...");
      // In a real app, we would redirect to a clean print route or open a window
      window.print();
    } catch (error) {
      toast.error("Failed to process printing");
    } finally {
      setIsPrinting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-muted-foreground font-bold italic animate-pulse">Initializing label engine...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <PageHeader 
        title="Barcode & Labels" 
        description="Design and print professional labels for your inventory." 
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Configuration */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Product Selection */}
          <div className="bg-card rounded-2xl border p-6 space-y-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <Search className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-black text-lg">Select Products</h3>
                <p className="text-sm text-muted-foreground font-bold italic">Search and add items to your print queue</p>
              </div>
            </div>

            <div className="relative">
              <input 
                type="text" 
                placeholder="Search by product name, SKU or barcode..."
                className="w-full bg-muted border-none rounded-xl px-12 py-3 focus:ring-2 focus:ring-primary outline-none font-bold"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            </div>

            {searchQuery && filteredProducts.length > 0 && (
              <div className="grid grid-cols-1 gap-2 border-t pt-4">
                {filteredProducts.map(product => (
                  <button 
                    key={product.id}
                    onClick={() => {
                        addItem(product);
                        setSearchQuery("");
                    }}
                    className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-xl border border-transparent hover:border-primary/20 transition-all group text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-muted rounded-lg flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                        <Package className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                      </div>
                      <div>
                        <p className="font-black text-sm">{product.name}</p>
                        <p className="text-[10px] text-muted-foreground font-bold">SKU: {product.sku || 'N/A'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="font-black text-primary">₹{product.price}</p>
                      <div className="h-8 w-8 bg-muted rounded-lg flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all text-muted-foreground">
                        <Plus className="h-4 w-4" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Selected Items List */}
            {selectedItems.length > 0 && (
              <div className="space-y-4 pt-4">
                <div className="flex items-center justify-between">
                    <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                        <Monitor className="h-4 w-4" />
                        Print Queue ({selectedItems.length})
                    </h4>
                    <button 
                        onClick={() => setSelectedItems([])}
                        className="text-xs font-black text-destructive hover:underline"
                    >
                        Clear All
                    </button>
                </div>
                
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {selectedItems.map((item) => (
                    <div 
                      key={item.id}
                      className="flex items-center justify-between p-4 bg-muted/30 border rounded-2xl group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="hidden sm:flex h-12 w-12 bg-white rounded-xl items-center justify-center border shadow-sm group-hover:scale-110 transition-transform">
                          <Barcode className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-black text-sm leading-tight">{item.name}</p>
                          <p className="text-[10px] text-muted-foreground font-bold mt-1">
                            {item.barcode || item.sku || 'NO CODE'} • ₹{item.price}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center bg-card border rounded-lg px-2 shadow-sm">
                          <span className="text-xs font-black px-2">Qty:</span>
                          <input 
                            type="number" 
                            className="w-12 py-2 text-center text-sm font-black bg-transparent outline-none"
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 1)}
                          />
                        </div>
                        <button 
                          onClick={() => removeItem(item.id)}
                          className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-all"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Settings & Preview */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-card rounded-2xl border p-6 space-y-6 shadow-sm sticky top-6">
            <h3 className="font-black text-lg">Label Settings</h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Label Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "BARCODE", icon: Barcode, label: "Barcode" },
                    { id: "QR_CODE", icon: LayoutGrid, label: "QR Code" },
                    { id: "PRICE_TAG", icon: Tag, label: "Price Tag" },
                    { id: "SHELF_LABEL", icon: Type, label: "Shelf" }
                  ].map(t => (
                    <button 
                      key={t.id}
                      onClick={() => setLabelType(t.id as any)}
                      className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all gap-2 ${
                        labelType === t.id 
                          ? "border-primary bg-primary/5 text-primary" 
                          : "border-transparent bg-muted/50 text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      <t.icon className="h-6 w-6" />
                      <span className="text-[10px] font-black uppercase">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Print Layout / Size</label>
                <div className="space-y-2">
                  {[
                    { id: "A4_30", label: "A4 Sheet (30 labels)", desc: "38mm x 21mm per label" },
                    { id: "A4_40", label: "A4 Sheet (40 labels)", desc: "52.5mm x 29.7mm per label" },
                    { id: "THERMAL_58MM", label: "Thermal (58mm)", desc: "Continuous roll / standard" },
                    { id: "THERMAL_80MM", label: "Thermal (80mm)", desc: "Wider roll / high detail" }
                  ].map(s => (
                    <button 
                      key={s.id}
                      onClick={() => setLabelSize(s.id as any)}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                        labelSize === s.id 
                          ? "border-primary bg-primary/5 shadow-sm" 
                          : "border-transparent bg-muted/50 hover:bg-muted"
                      }`}
                    >
                      <div className="text-left">
                        <p className="text-sm font-black">{s.label}</p>
                        <p className="text-[10px] font-bold text-muted-foreground italic">{s.desc}</p>
                      </div>
                      {labelSize === s.id && <Check className="h-4 w-4 text-primary" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-primary/5 rounded-2xl p-4 border border-dashed border-primary/20">
               <div className="flex items-center gap-3 mb-2">
                 <div className="h-8 w-8 bg-primary/10 rounded-lg flex items-center justify-center">
                   <Printer className="h-4 w-4 text-primary" />
                 </div>
                 <p className="text-sm font-black">Print Summary</p>
               </div>
               <div className="space-y-1">
                 <div className="flex justify-between text-xs font-bold">
                   <span className="text-muted-foreground">Total Label Styles:</span>
                   <span>{selectedItems.length}</span>
                 </div>
                 <div className="flex justify-between text-xs font-bold">
                   <span className="text-muted-foreground">Total Labels to Print:</span>
                   <span className="text-primary font-black">{selectedItems.reduce((acc, item) => acc + item.quantity, 0)}</span>
                 </div>
               </div>
            </div>

            <button 
              disabled={isPrinting || selectedItems.length === 0}
              onClick={handlePrint}
              className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-black shadow-xl shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 transition-all active:translate-y-0 disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none flex items-center justify-center gap-2 text-lg uppercase tracking-wider"
            >
              {isPrinting ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Printer className="h-6 w-6" />
                  Print Now
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Preview Section - Only visible on screen, not on paper */}
      <div className="mt-12 space-y-4 print:hidden">
         <h3 className="text-xl font-black flex items-center gap-2">
            <Monitor className="h-6 w-6 text-primary" />
            Live Preview
         </h3>
         <div className="bg-muted/30 rounded-3xl border-2 border-dashed border-muted p-12 flex items-center justify-center overflow-x-auto min-h-[400px]">
            {selectedItems.length > 0 ? (
               <div className={`bg-white shadow-2xl p-8 flex flex-wrap gap-4 justify-center items-start ${
                 labelSize.startsWith("A4") ? "w-[595px] min-h-[842px]" : "w-[300px]"
               }`}>
                  {/* Real printing would use a separate layout, this is just visual candy */}
                  {selectedItems.map(item => (
                    Array.from({ length: Math.min(6, item.quantity) }).map((_, i) => (
                      <div key={`${item.id}-${i}`} className={`border p-2 flex flex-col items-center justify-center bg-white ${
                        labelSize === "A4_30" ? "w-[140px] h-20" : 
                        labelSize === "A4_40" ? "w-[100px] h-16" : 
                        "w-full border-b pb-4"
                      }`}>
                         <p className="text-[10px] font-black truncate w-full text-center">{item.name}</p>
                         {labelType === "BARCODE" && (
                            <div className="w-full flex flex-col items-center">
                               <div className="h-8 w-full bg-[repeating-linear-gradient(90deg,black,black_2px,transparent_2px,transparent_4px)]" />
                               <p className="text-[8px] font-mono mt-1">{item.barcode || '1234567890123'}</p>
                            </div>
                         )}
                         {labelType === "QR_CODE" && (
                            <div className="h-10 w-10 border-2 border-black flex items-center justify-center">
                               <div className="h-6 w-6 bg-[repeating-linear-gradient(45deg,black,black_2px,transparent_2px,transparent_4px)]" />
                            </div>
                         )}
                         <div className="flex justify-between w-full mt-1">
                            <span className="text-[8px] font-bold">MRP:</span>
                            <span className="text-[8px] font-black text-primary">₹{item.price}</span>
                         </div>
                      </div>
                    ))
                  ))}
                  {selectedItems.some(i => i.quantity > 6) && (
                    <div className="w-full py-4 text-center border-t text-muted-foreground text-xs font-bold italic">
                      + More labels in next pages...
                    </div>
                  )}
               </div>
            ) : (
               <div className="text-center space-y-4">
                  <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mx-auto opacity-50">
                     <Monitor className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground font-black uppercase tracking-widest text-sm italic">Add items to see preview</p>
               </div>
            )}
         </div>
      </div>

      {/* Print styles for window.print() */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-label-area, .print-label-area * {
            visibility: visible;
          }
          .print-label-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
