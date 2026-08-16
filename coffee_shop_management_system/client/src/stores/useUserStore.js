import { create } from "zustand";
import axios from "../api/axios";

export const useUserStore = create((set, get) => ({
  users: [],
  totalUsers: 0,
  activeUsersCount: 0,
  isLoading: false,
  error: null,

  // READ: Queries your backend API get_all controller endpoint
  fetchUsers: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await axios.get("user");
      if (res.data && res.data.ok) {
        set({
          users: res.data.data || [],
          totalUsers: res.data.total || 0,
          activeUsersCount: res.data.active_user?.length || 0,
        });
      }
    } catch (e) {
      console.error(e.message);
      set({
        error:
          e.response?.data?.message ||
          "Failed to query system dashboard metrics.",
      });
    } finally {
      set({ isLoading: false });
    }
  },

  // CREATE: Registers a fresh profile document dataset into the database
  addUser: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await axios.post("user", payload);
      if (res.data && res.data.ok) {
        // Fetch new data first
        await get().fetchUsers();
        return res.data.data;
      }
    } catch (e) {
      console.error(e.message);
      set({ error: e.response?.data?.message || e.message, isLoading: false });
      throw e;
    }
    // Remove the global finally block to prevent state clobbering overrides
  },

  // UPDATE: Mutates targeted dataset attributes matching route parameters (:id)
  updateUser: async (id, payload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await axios.put(`user/${id}`, payload);
      if (res.data && res.data.ok) {
        // Fetch fresh database states
        await get().fetchUsers();
        return res.data.data;
      }
    } catch (e) {
      console.error(e.message);
      set({ error: e.response?.data?.message || e.message, isLoading: false });
      throw e;
    }
  },

  // DELETE: backend exposes a protected POST action at /user/:id/delete.
  deleteUser: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const res = await axios.post(`user/${id}/delete`);
      if (res.data?.ok) {
        set((state) => {
          const users = state.users.filter((user) => user._id !== id);
          return {
            users,
            totalUsers: users.length,
            activeUsersCount: users.filter((user) => user.is_active).length,
          };
        });
        return res.data.data;
      }
    } catch (e) {
      const message = e.response?.data?.message || "Unable to delete user.";
      set({ error: message });
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },
}));
