import { create } from "zustand";
import api from "../api/axios";

export const useProductStore = create((set, get) => ({
  products: [],
  isLoading: false,
  error: null,

  setProduct: (productsList) => set({ products: productsList }),

  fetchProduct: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get("product");
      if (res.data && res.data.data) {
        set({ products: Array.isArray(res.data.data) ? res.data.data : [res.data.data] });
      }
    } catch (e) {
      console.error(e.message);
      set({ error: e.response?.data?.message || e.message });
    } finally {
      set({ isLoading: false });
    }
  },

  addProduct: async (formData) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post("product", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data && res.data.data) {
        set((state) => ({ products: [...state.products, res.data.data] }));
        return res.data.data;
      }
    } catch (e) {
      console.error('add product',e.message);
      set({ error: e.response?.data?.message || e.message });
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },

  updateProduct: async (id, formData) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.put(`product/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data && res.data.data) {
        set((state) => ({
          products: state.products.map((prod) => (prod._id === id ? res.data.data : prod)),
        }));
        return res.data.data;
      }
    } catch (e) {
      console.error(e.message);
      set({ error: e.response?.data?.message || e.message });
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },

  deleteProduct: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.delete(`product/${id}`);
      if (res.data && res.data.ok) {
        set((state) => ({
          products: state.products.filter((prod) => prod._id !== id),
        }));
      }
      return res;
    } catch (e) {
      console.error(e.message);
      set({ error: e.response?.data?.message || e.message });
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },
}));