import { create } from "zustand";
import api from "../api/axios";

export const useOrderStore = create((set, get) => ({
  orders: [],
  loading: false,
  error: null,

  // GET /api/orders
  fetchOrders: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get("/order");
      if (res.data?.ok) {
        set({ orders: res.data.data, loading: false });
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message;
      set({ error: errMsg, loading: false });
    }
  },

  // PATCH /api/orders/:id
  updateOrderStatus: async (orderId, status) => {
    try {
      const res = await api.patch(`/order/${orderId}`, { status });

      if (res.data?.ok) {
        // Update local state without needing to re-fetch all orders
        set((state) => ({
          orders: state.orders.map((o) =>
            o._id === orderId ? { ...o, status } : o,
          ),
        }));
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message;
      alert(`Failed to update status: ${errMsg}`);
    }
  },

  // --- Filtering Selectors ---

  // Filters orders created TODAY using local time boundaries
  getTodayOrders: () => {
    const today = new Date();
    const startOfToday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    ).getTime();
    const endOfToday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      23,
      59,
      59,
      999,
    ).getTime();

    return get().orders.filter((order) => {
      if (!order.createdAt) return false;
      const orderTime = new Date(order.createdAt).getTime();
      return orderTime >= startOfToday && orderTime <= endOfToday;
    });
  },

  // LEFT COLUMN: Preparing
  getPreparingOrders: () => {
    return get()
      .getTodayOrders()
      .filter((o) => o.status === "Preparing");
  },

  // RIGHT COLUMN: Completed or Cancelled
  getCompletedOrCancelledOrders: () => {
    return get()
      .getTodayOrders()
      .filter((o) => o.status === "Completed" || o.status === "Cancelled");
  },

  // TODAY'S SALES TOTAL: Sum of final amounts for Completed orders
  getTodaySalesTotal: () => {
    return get()
      .getTodayOrders()
      .filter((o) => o.status === "Completed")
      .reduce((sum, order) => {
        const finalTotal =
          (order.sub_total || 0) - (order.discount || 0) + (order.tax || 0);
        return sum + finalTotal;
      }, 0);
  },
}));
