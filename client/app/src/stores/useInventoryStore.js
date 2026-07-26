import { create } from "zustand";

// High-fidelity mock data loaded directly into the state for demo execution

const initialInventoryData = [
  {
    _id: "inv_001",

    item_name: "Premium Espresso Beans (Arabica)",

    sku: "BEANS-ARA-001",

    category: "Raw Ingredients",

    total_quantity: 75, // Aggregated across active batches

    unit: "kg",

    min_stock_alert: 20,

    batches: [
      {
        batch_number: "BATCH-2026-00A",

        quantity: 25,

        cost_per_unit: 12.5,

        received_date: "2026-06-01T09:00:00.000Z",

        expiry_date: "2026-12-01T00:00:00.000Z",

        status: "Active",
      },

      {
        batch_number: "BATCH-2026-00B",

        quantity: 50,

        cost_per_unit: 13.0,

        received_date: "2026-07-15T14:30:00.000Z",

        expiry_date: "2027-01-15T00:00:00.000Z",

        status: "Active",
      },
    ],
  },

  {
    _id: "inv_002",

    item_name: "Sweetened Condensed Milk",

    sku: "MILK-CON-042",

    category: "Dairy & Perishables",

    total_quantity: 18,

    unit: "cans",

    min_stock_alert: 25, // Critical status triggered

    batches: [
      {
        batch_number: "BATCH-2026-M4",

        quantity: 18,

        cost_per_unit: 1.85,

        received_date: "2026-05-10T08:15:00.000Z",

        expiry_date: "2026-08-10T00:00:00.000Z",

        status: "Near Expiry",
      },
    ],
  },

  {
    _id: "inv_003",

    item_name: "Biodegradable Plastic Straws",

    sku: "STRAW-BIO-10",

    category: "Packaging",

    total_quantity: 500,

    unit: "pcs",

    min_stock_alert: 100,

    batches: [
      {
        batch_number: "BATCH-2025-P9",

        quantity: 500,

        cost_per_unit: 0.03,

        received_date: "2025-11-20T11:00:00.000Z",

        expiry_date: null, // Non-perishable items profile fallback

        status: "Active",
      },
    ],
  },
];

export const useInventoryStore = create((set, get) => ({
  inventory: initialInventoryData,

  isLoading: false,

  error: null,

  // Add a new batch directly into an existing inventory record

  addBatchToItem: (itemId, newBatch) => {
    set({ isLoading: true });

    set((state) => {
      const updatedInventory = state.inventory.map((item) => {
        if (item._id === itemId) {
          const freshBatches = [...item.batches, { ...newBatch }];

          // Auto-recalculate total items count aggregate properties

          const freshTotal = freshBatches.reduce(
            (sum, b) => sum + Number(b.quantity),

            0,
          );

          return {
            ...item,

            batches: freshBatches,

            total_quantity: freshTotal,
          };
        }

        return item;
      });

      return { inventory: updatedInventory, isLoading: false };
    });
  },

  updateBatch: (itemId, batchNumber, updatedFields) =>
    set((state) => {
      const updatedInventory = state.inventory.map((item) => {
        if (item._id !== itemId) return item;

        // Recalculate batch lists with fields replaced

        const updatedBatches = item.batches.map((batch) =>
          batch.batch_number === batchNumber
            ? { ...batch, ...updatedFields }
            : batch,
        );

        // Re-verify cumulative sum changes for parent item level

        const totalQty = updatedBatches.reduce((acc, b) => acc + b.quantity, 0);

        return {
          ...item,

          batches: updatedBatches,

          total_quantity: totalQty,
        };
      });

      return { inventory: updatedInventory };
    }),

  // Adjust stock quantity down within a batch (simulating fulfillment/sales run)

  deductFromBatch: (itemId, batchNumber, amountToDeduct) => {
    set((state) => {
      const updatedInventory = state.inventory.map((item) => {
        if (item._id === itemId) {
          const freshBatches = item.batches.map((b) => {
            if (b.batch_number === batchNumber) {
              const nextQty = Math.max(0, b.quantity - amountToDeduct);

              return {
                ...b,

                quantity: nextQty,

                status: nextQty === 0 ? "Depleted" : b.status,
              };
            }

            return b;
          });

          return {
            ...item,

            batches: freshBatches,

            total_quantity: freshBatches.reduce(
              (sum, b) => sum + b.quantity,

              0,
            ),
          };
        }

        return item;
      });

      return { inventory: updatedInventory };
    });
  },
}));
