"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { Save, Loader2, Receipt } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

export default function TaxSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({
    gstEnabled: false,
    gstNumber: "",
    defaultTax: 0,
    cgst: 0,
    sgst: 0,
    igst: 0
  });

  useEffect(() => {
    fetchTaxConfig();
  }, []);

  const fetchTaxConfig = async () => {
    try {
      const res = await axios.get("/api/tax");
      setConfig(res.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load tax configuration");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put("/api/tax", config);
      toast.success("Tax configuration updated successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update tax configuration");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <Loader2 className="h-12 w-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <PageHeader
        title="Tax Configuration"
        description="Configure GST and tax settings for your business"
      />

      <div className="max-w-3xl">
        <div className="bg-card rounded-[2rem] border shadow-sm p-8 space-y-8">
          {/* GST Enable Toggle */}
          <div className="flex items-center justify-between p-6 bg-muted/30 rounded-2xl">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Receipt className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-black text-lg">Enable GST</h3>
                <p className="text-sm text-muted-foreground">
                  Activate GST calculations for invoices
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config.gstEnabled}
                onChange={(e) => setConfig({ ...config, gstEnabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>

          {config.gstEnabled && (
            <div className="space-y-6 animate-in fade-in duration-500">
              {/* GST Number */}
              <div>
                <label className="block text-sm font-black mb-2 uppercase tracking-wider text-muted-foreground">
                  GST Number
                </label>
                <input
                  type="text"
                  value={config.gstNumber}
                  onChange={(e) => setConfig({ ...config, gstNumber: e.target.value })}
                  placeholder="22AAAAA0000A1Z5"
                  className="w-full px-4 py-3 rounded-2xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
                />
              </div>

              {/* Tax Rates Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-black mb-2 uppercase tracking-wider text-muted-foreground">
                    CGST (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={config.cgst}
                    onChange={(e) => setConfig({ ...config, cgst: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-3 rounded-2xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-black mb-2 uppercase tracking-wider text-muted-foreground">
                    SGST (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={config.sgst}
                    onChange={(e) => setConfig({ ...config, sgst: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-3 rounded-2xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-black mb-2 uppercase tracking-wider text-muted-foreground">
                    IGST (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={config.igst}
                    onChange={(e) => setConfig({ ...config, igst: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-3 rounded-2xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Default Tax Rate */}
          <div>
            <label className="block text-sm font-black mb-2 uppercase tracking-wider text-muted-foreground">
              Default Tax Rate (%)
            </label>
            <input
              type="number"
              step="0.01"
              value={config.defaultTax}
              onChange={(e) => setConfig({ ...config, defaultTax: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-3 rounded-2xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <p className="text-xs text-muted-foreground mt-2">
              This rate will be applied to products without a specific tax rate
            </p>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-black flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100"
          >
            {saving ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-5 w-5" />
                Save Configuration
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
