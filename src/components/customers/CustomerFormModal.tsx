"use client";

import { useState, useEffect } from "react";
import { Loader2, X, Edit, Plus } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { useStore } from "@/context/StoreContext";

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: Customer | null;
}

export function CustomerFormModal({ isOpen, onClose, onSuccess, initialData }: CustomerFormModalProps) {
  const { activeStore } = useStore();
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", address: "" });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        email: initialData.email || "",
        phone: initialData.phone || "",
        address: initialData.address || "",
      });
    } else {
      setFormData({ name: "", email: "", phone: "", address: "" });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
          ...formData,
          storeId: activeStore?.id
      };
      
      if (initialData) {
        await axios.put(`/api/customers/${initialData.id}`, payload);
        toast.success("Customer updated successfully");
      } else {
        await axios.post("/api/customers", payload);
        toast.success("Customer registered successfully");
      }
      onSuccess();
      onClose();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-card w-full max-w-lg border rounded-3xl shadow-2xl p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-black">{initialData ? 'Edit Customer' : 'Register New Customer'}</h3>
            <p className="text-sm text-muted-foreground">Add personal details for billing and loyalty.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Full Name</label>
            <input 
              required
              className="w-full px-4 py-3 bg-muted/50 border-none rounded-xl focus:ring-2 focus:ring-primary outline-none" 
              placeholder="John Doe"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Phone Number</label>
              <input 
                className="w-full px-4 py-3 bg-muted/50 border-none rounded-xl focus:ring-2 focus:ring-primary outline-none" 
                placeholder="+91 9876543210"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Email Address</label>
              <input 
                type="email"
                className="w-full px-4 py-3 bg-muted/50 border-none rounded-xl focus:ring-2 focus:ring-primary outline-none" 
                placeholder="john@example.com"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Address</label>
            <textarea 
              className="w-full px-4 py-3 bg-muted/50 border-none rounded-xl focus:ring-2 focus:ring-primary outline-none resize-none" 
              rows={2}
              placeholder="Flat, Building, Street..."
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-xl font-bold bg-muted hover:bg-muted/80 transition-all text-sm"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isSaving}
              className="flex-[2] px-4 py-3 rounded-xl font-black bg-primary text-primary-foreground hover:bg-primary/90 transition-all text-sm flex items-center justify-center gap-2"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : initialData ? <Edit className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {isSaving ? "SAVING..." : initialData ? "UPDATE CUSTOMER" : "REGISTER CUSTOMER"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
