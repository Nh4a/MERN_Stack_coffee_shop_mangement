import { create } from "zustand";
import api from "../api/axios";

export const userCategoryStore = create((set, get) => ({
  categories: null,
  setCategory: (cate) => set({ categories: cate }),
  fetchCategory: async () => {
    try {
      const res = await api.get("category");
      if (res.data.ok) {
        set({ categories: res.data.list });
      }
    } catch (e) {
      alert(`error ${fetchCategory} => ${e.message}`);
    }
  },

  createCategory: async (categoryData) => {
    try {
      const res = await api.post("category", categoryData);
      if (res.data.ok) {
        get().fetchCategory();
      }
      return res.data;
    } catch (e) {
      alert(`error creating category => ${e.message}`);
    }
  },

  updateCategory: async (id, categoryData) => {
    try {
      const res = await api.put(`category/${id}`, categoryData);
      if (res.data.ok) {
        get().fetchCategory();
      }
      return res.data;
    } catch (e) {
      alert(`error updating category => ${e.message}`);
    }
  },

  deleteCategory: async (id) => {
    try {
      const res = await api.delete(`category/${id}`);
      if (res.data.ok) {
        const currentCategories = get().categories || [];
        set({
          categories: currentCategories.filter((item) => item._id !== id),
        });
      }
      return res.data;
    } catch (e) {
      alert(`error deleting category => ${e.message}`);
    }
  },

  clearCategories: () => set({ categories: null }),
}));
