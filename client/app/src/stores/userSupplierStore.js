import { create } from "zustand";
import axios from "../api/axios";

export const useSupplierStore = create((set, get) => ({
  suppliers: [],
  totalSuppliers: 0,
  isLoading: false,
  error: null,

  // READ: Fetch all suppliers
  fetchSuppliers: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await axios.get("supplier");
      if (res.data && res.data.ok) {
        const dataArray = res.data.data || [];
        set({
          // [...dataArray] forces a brand new array reference for React to see
          suppliers: [...dataArray], 
          totalSuppliers: res.data.total || dataArray.length,
        });
      }
    } catch (e) {
      console.error(e.message);
      set({
        error: e.response?.data?.message || "Failed to fetch supplier details.",
      });
    } finally {
      set({ isLoading: false });
    }
  },

  // CREATE: Register a new supplier
  addSupplier: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await axios.post("supplier", payload);
      if (res.data && res.data.ok) {
        // Option 1: Optimistically push the new record immediately into a fresh array instance
        const newRecord = res.data.data;
        if (newRecord) {
          set((state) => ({
            suppliers: [...state.suppliers, newRecord],
            totalSuppliers: state.totalSuppliers + 1,
            isLoading: false
          }));
        }
        // Option 2: Fallback re-fetch to stay fully synced with backend IDs/defaults
        await get().fetchSuppliers();
        return res.data.data;
      }
    } catch (e) {
      console.error(e.message);
      set({ error: e.response?.data?.message || e.message, isLoading: false });
      throw e;
    }
  },

  // UPDATE: Modify properties of a supplier record
  updateSupplier: async (id, payload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await axios.put(`supplier/${id}`, payload);
      if (res.data && res.data.ok) {
        const updatedRecord = res.data.data;
        
        // Explicitly map over the existing array and replace the matching object item
        if (updatedRecord) {
          set((state) => ({
            suppliers: state.suppliers.map((item) =>
              item._id === id ? { ...item, ...updatedRecord } : item
            ),
            isLoading: false
          }));
        }
        await get().fetchSuppliers();
        return res.data.data;
      }
    } catch (e) {
      console.error(e.message);
      set({ error: e.response?.data?.message || e.message, isLoading: false });
      throw e;
    }
  },

  // TOGGLE: Flip active flag status on or off
  toggleSupplierStatus: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const res = await axios.patch(`supplier/${id}/toggle`);
      if (res.data && res.data.ok) {
        const updatedRecord = res.data.data;

        // Force an internal state mapping update immediately to guarantee a UI re-render loop
        set((state) => ({
          suppliers: state.suppliers.map((item) =>
            item._id === id 
              ? { ...item, is_active: updatedRecord ? updatedRecord.is_active : !item.is_active } 
              : item
          ),
          isLoading: false
        }));
        
        await get().fetchSuppliers();
        return res.data.data;
      }
    } catch (e) {
      console.error(e.message);
      set({ error: e.response?.data?.message || e.message, isLoading: false });
      throw e;
    }
  },

  // DELETE: Remove a supplier completely
  deleteSupplier: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const res = await axios.delete(`supplier/${id}`);
      if (res.data && res.data.ok) {
        // Filter out the deleted item instantly to force a visually visible array mutation
        set((state) => ({
          suppliers: state.suppliers.filter((item) => item._id !== id),
          totalSuppliers: Math.max(0, state.totalSuppliers - 1),
          isLoading: false
        }));
        
        await get().fetchSuppliers();
        return true;
      }
    } catch (e) {
      console.error(e.message);
      set({ error: e.response?.data?.message || e.message, isLoading: false });
      throw e;
    }
  },
}));