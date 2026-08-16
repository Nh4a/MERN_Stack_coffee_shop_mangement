// import { create } from "zustand";
// import api from "../api/axios";

// export const useInventoryStore = create((set, get) => ({
//   inventories: [],
//   isLoading: false,
//   error: null,

//   // READ: Fetch all items
//   fetchInventories: async () => {
//     set({ isLoading: true, error: null });
//     try {
//       const res = await api.get("inventory");
//       if (res.data && res.data.ok) {
//         set({
//           inventories: [...res.data.data],
//           isLoading: false,
//         });
//       }
//     } catch (e) {
//       console.error(e.message);
//       set({
//         error: e.response?.data?.message || "Failed to fetch inventory list.",
//         isLoading: false,
//       });
//     }
//   },

//   // CREATE: Register new product
//   createInventory: async (payload) => {
//     set({ isLoading: true, error: null });
//     try {
//       const res = await api.post("inventory", payload);
//       if (res.data && res.data.ok) {
//         await get().fetchInventories();
//         return res.data.data;
//       }
//     } catch (e) {
//       console.error(e.message);
//       set({
//         error: e.response?.data?.message || e.message,
//         isLoading: false,
//       });
//       throw e;
//     }
//   },

//   // ADD BATCH: Append batch to item
//   addBatchToItem: async (itemId, batchPayload) => {
//     set({ isLoading: true, error: null });
//     try {
//       const res = await api.post(`inventory/${itemId}/batch`, batchPayload);
//       if (res.data && res.data.ok) {
//         await get().fetchInventories();
//         return res.data.data;
//       }
//     } catch (e) {
//       console.error(e.message);
//       set({
//         error: e.response?.data?.message || e.message,
//         isLoading: false,
//       });
//       throw e;
//     }
//   },

//   // DEDUCT / CONSUME: Deduct quantity from batch
//   deductFromBatch: async (itemId, batchNumber, quantity = 1) => {
//     set({ isLoading: true, error: null });
//     try {
//       const res = await api.post("inventory/consume", {
//         inventory_id: itemId,
//         batch_number: batchNumber,
//         quantity,
//       });
//       if (res.data && res.data.ok) {
//         await get().fetchInventories();
//         return res.data.data;
//       }
//     } catch (e) {
//       console.error(e.message);
//       set({
//         error: e.response?.data?.message || e.message,
//         isLoading: false,
//       });
//       throw e;
//     }
//   },

//   // UPDATE BATCH: Modify existing batch
//   updateBatch: async (itemId, batchNumber, updatedPayload) => {
//     set({ isLoading: true, error: null });
//     try {
//       const res = await api.put(
//         `inventory/${itemId}/batch/${batchNumber}`,
//         updatedPayload,
//       );
//       if (res.data && res.data.ok) {
//         await get().fetchInventories();
//         return res.data.data;
//       }
//     } catch (e) {
//       console.error(e.message);
//       set({
//         error: e.response?.data?.message || e.message,
//         isLoading: false,
//       });
//       throw e;
//     }
//   },
// }));

import { create } from "zustand";
import api from "../api/axios";

export const useInventoryStore = create((set, get) => ({
  inventories: [],
  isLoading: false,
  error: null,

  // READ: Fetch all items
  fetchInventories: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get("inventory");
      if (res.data && res.data.ok) {
        set({
          inventories: [...res.data.data],
          isLoading: false,
        });
      }
    } catch (e) {
      const errorMsg =
        e.response?.data?.message || "Failed to fetch inventory list.";
      console.error(e.message);
      set({
        error: errorMsg,
        isLoading: false,
      });
    }
  },

  // CREATE: Register new product
  createInventory: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post("inventory", payload);
      if (res.data && res.data.ok) {
        await get().fetchInventories();
        return res.data.data;
      }
    } catch (e) {
      const errorMsg = e.response?.data?.message || e.message;
      console.error(errorMsg);
      set({
        error: errorMsg,
        isLoading: false,
      });
      throw new Error(errorMsg);
    }
  },

  // ADD BATCH: Append batch to item
  // Inside useInventoryStore.js
  // useInventoryStore.js
  addBatchToItem: async (itemId, batchPayload) => {
    set({ isLoading: true, error: null });
    try {
      const body = {
        inventory_id: itemId, // Attach string ID here
        ...batchPayload,
      };
      const res = await api.post("batch", body);

      if (res.data && res.data.ok) {
        await get().fetchInventories();
        return res.data.data;
      }
    } catch (e) {
      const errorMsg = e.response?.data?.message || e.message;
      console.error(errorMsg);
      set({ error: errorMsg, isLoading: false });
      throw new Error(errorMsg);
    }
  },

  // DEDUCT / CONSUME: Deduct total quantity from inventory across batches FIFO
  consumeInventory: async (inventoryId, quantity = 1) => {
    set({ isLoading: true, error: null });
    try {
      // Body strictly requires: { inventory_id, quantity }
      const res = await api.post("inventory/consume", {
        inventory_id: inventoryId,
        quantity: Number(quantity),
      });

      if (res.data && res.data.ok) {
        await get().fetchInventories();
        return res.data.data;
      }
    } catch (e) {
      // Captures backend messages like "Not enough inventory stock"
      const errorMsg = e.response?.data?.message || e.message;
      console.error(errorMsg);
      set({
        error: errorMsg,
        isLoading: false,
      });
      throw new Error(errorMsg);
    }
  },

  // Alias for backward compatibility if components call deductFromBatch
  deductFromBatch: async (inventoryId, quantity = 1) => {
    return await get().consumeInventory(inventoryId, quantity);
  },

  // UPDATE BATCH: Modify existing batch
  updateBatch: async (itemId, batchId, updatedPayload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.put(
        `inventory/${itemId}/batch/${batchId}`,
        updatedPayload,
      );
      if (res.data && res.data.ok) {
        await get().fetchInventories();
        return res.data.data;
      }
    } catch (e) {
      const errorMsg = e.response?.data?.message || e.message;
      console.error(errorMsg);
      set({
        error: errorMsg,
        isLoading: false,
      });
      throw new Error(errorMsg);
    }
  },
}));
