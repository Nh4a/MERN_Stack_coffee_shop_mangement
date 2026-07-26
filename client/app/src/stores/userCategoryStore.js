import { create } from "zustand";
import api from "../api/axios";
export const userCategoryStore = create((set) => ({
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
}));

