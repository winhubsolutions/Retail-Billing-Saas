"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import axios from "axios";

interface Store {
  id: string;
  name: string;
  code: string;
  address?: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  isDefault: boolean;
  gstin?: string;
  stateCode?: string;
}

interface StoreContextType {
  stores: Store[];
  activeStore: Store | null;
  setActiveStore: (store: Store) => void;
  loading: boolean;
  refreshStores: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider = ({ children }: { children: React.ReactNode }) => {
  const [stores, setStores] = useState<Store[]>([]);
  const [activeStore, setActiveStoreState] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchStores();
    }
  }, [user]);

  const fetchStores = async () => {
    try {
      const res = await axios.get("/api/stores");
      const fetchedStores = res.data.stores || [];
      setStores(fetchedStores);

      // Set active store from localStorage or default
      const savedStoreId = localStorage.getItem("activeStoreId");
      let active = null;

      if (savedStoreId) {
        active = fetchedStores.find((s: Store) => s.id === savedStoreId);
      }

      if (!active) {
        // Find default store or first store
        active = fetchedStores.find((s: Store) => s.isDefault) || fetchedStores[0];
      }

      if (active) {
        setActiveStoreState(active);
        localStorage.setItem("activeStoreId", active.id);
      }
    } catch (error) {
      console.error("Failed to fetch stores", error);
    } finally {
      setLoading(false);
    }
  };

  const setActiveStore = (store: Store) => {
    setActiveStoreState(store);
    localStorage.setItem("activeStoreId", store.id);
  };

  const refreshStores = async () => {
    await fetchStores();
  };

  return (
    <StoreContext.Provider
      value={{
        stores,
        activeStore,
        setActiveStore,
        loading,
        refreshStores,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return context;
};
