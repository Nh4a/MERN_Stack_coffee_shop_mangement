import { create } from "zustand";
import api from "../api/axios";

const orderTotal = (order) =>
  Number(order.sub_total || 0) + Number(order.tax || 0) - Number(order.discount || 0);

const isToday = (value) => {
  const date = new Date(value);
  const today = new Date();
  return date.toDateString() === today.toDateString();
};

export const useOrderStore = create((set, get) => ({
  orders: [],
  loading: false,
  error: null,

  fetchOrders: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get("/order");
      set({ orders: Array.isArray(response.data?.data) ? response.data.data : [] });
    } catch (error) {
      set({ error: error.response?.data?.message || "Unable to load orders." });
    } finally {
      set({ loading: false });
    }
  },

  updateOrderStatus: async (id, status) => {
    try {
      const response = await api.patch(`/order/${id}`, { status });
      const updatedOrder = response.data?.data;
      if (updatedOrder) {
        set((state) => ({
          orders: state.orders.map((order) =>
            order._id === id ? updatedOrder : order,
          ),
          error: null,
        }));
      }
      return updatedOrder;
    } catch (error) {
      const message = error.response?.data?.message || "Unable to update the order.";
      set({ error: message });
      throw error;
    }
  },

  getPreparingOrders: () => get().orders.filter((order) => order.status === "Preparing"),
  getCompletedOrCancelledOrders: () =>
    get().orders
      .filter((order) => ["Completed", "Cancelled"].includes(order.status))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
  getTodaySalesTotal: () =>
    get().orders
      .filter((order) => order.status === "Completed" && isToday(order.createdAt))
      .reduce((total, order) => total + orderTotal(order), 0),
}));
