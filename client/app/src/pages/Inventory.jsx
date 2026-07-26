import React, { useState } from "react";

import { useInventoryStore } from "../stores/useInventoryStore";

const formatDateShort = (dateString) => {
  if (!dateString)
    return (
      <span className="text-slate-400 font-normal italic">Non-perishable</span>
    );

  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",

    day: "numeric",

    year: "numeric",
  });
};

function Inventory() {
  // Make sure your Zustand store exposes an updateBatch action if you want to persist changes

  const { inventory, addItem, addBatchToItem, deductFromBatch, updateBatch } =
    useInventoryStore();

  const [filterCategory, setFilterCategory] = useState("all");

  // Modal tracking states

  const [isNewItemModalOpen, setIsNewItemModalOpen] = useState(false);

  const [activeBatchModalItemId, setActiveBatchModalItemId] = useState(null);

  // State for Editing an existing batch

  const [editingBatchContext, setEditingBatchContext] = useState(null); // stores { itemId, batch }

  // Form states

  const [newItemForm, setNewItemForm] = useState({
    sku: "",

    item_name: "",

    category: "",

    unit: "pcs",

    min_stock_alert: 5,
  });

  const [batchForm, setBatchForm] = useState({
    batch_number: "",

    quantity: "",

    cost_per_unit: "",

    expiry_date: "",
  });

  // Separate form state for editing

  const [editBatchForm, setEditBatchForm] = useState({
    quantity: "",

    cost_per_unit: "",

    expiry_date: "",

    status: "Active",
  });

  const categories = [
    "all",
    ...new Set(inventory.map((item) => item.category)),
  ];

  const filteredInventory = inventory.filter(
    (item) => filterCategory === "all" || item.category === filterCategory,
  );

  const handleCreateItem = (e) => {
    e.preventDefault();

    if (
      !newItemForm.sku.trim() ||
      !newItemForm.item_name.trim() ||
      !newItemForm.category.trim()
    ) {
      return alert("Please fill out all required fields.");
    }

    const payload = {
      ...newItemForm,

      sku: newItemForm.sku.toUpperCase().trim(),

      category: newItemForm.category.toLowerCase().trim(),

      min_stock_alert: Number(newItemForm.min_stock_alert),

      total_quantity: 0,

      batches: [],
    };

    if (addItem) addItem(payload);

    setNewItemForm({
      sku: "",
      item_name: "",
      category: "",
      unit: "pcs",
      min_stock_alert: 5,
    });

    setIsNewItemModalOpen(false);
  };

  const handleCreateBatch = (e) => {
    e.preventDefault();

    if (!batchForm.batch_number.trim() || !batchForm.quantity) {
      return alert("Please fulfill parameters.");
    }

    const payload = {
      batch_number: batchForm.batch_number.toUpperCase().trim(),

      quantity: Number(batchForm.quantity),

      cost_per_unit: Number(batchForm.cost_per_unit) || 0,

      received_date: new Date().toISOString(),

      expiry_date: batchForm.expiry_date
        ? new Date(batchForm.expiry_date).toISOString()
        : null,

      status: "Active",
    };

    addBatchToItem(activeBatchModalItemId, payload);

    setActiveBatchModalItemId(null);

    setBatchForm({
      batch_number: "",
      quantity: "",
      cost_per_unit: "",
      expiry_date: "",
    });
  };

  // Opens the edit batch modal and populates it with existing values

  const startEditingBatch = (itemId, batch) => {
    setEditingBatchContext({ itemId, batchNumber: batch.batch_number });

    setEditBatchForm({
      quantity: batch.quantity,

      cost_per_unit: batch.cost_per_unit,

      expiry_date: batch.expiry_date ? batch.expiry_date.split("T")[0] : "",

      status: batch.status,
    });
  };

  const handleUpdateBatchSubmit = (e) => {
    e.preventDefault();

    if (!editingBatchContext) return;

    const updatedPayload = {
      quantity: Number(editBatchForm.quantity),

      cost_per_unit: Number(editBatchForm.cost_per_unit),

      expiry_date: editBatchForm.expiry_date
        ? new Date(editBatchForm.expiry_date).toISOString()
        : null,

      status: editBatchForm.status,
    };

    if (updateBatch) {
      updateBatch(
        editingBatchContext.itemId,
        editingBatchContext.batchNumber,
        updatedPayload,
      );
    } else {
      // Fallback alert if store method isn't connected yet

      alert(
        "Connect your updateBatch frontend store action to save changes permanently.",
      );
    }

    setEditingBatchContext(null);
  };

  const selectedItemForBatch = inventory.find(
    (item) => item._id === activeBatchModalItemId,
  );

  const selectedItemForEdit = inventory.find(
    (item) => item._id === editingBatchContext?.itemId,
  );

  return (
    <div className="p-6 max-w-7xl w-full mx-auto font-sans antialiased text-slate-800 relative h-screen">
      {/* Page Header */}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-950 tracking-tight">
            Inventory Dashboard
          </h1>

          <p className="text-xs text-slate-500 mt-0.5">
            Track multi-layered batch operations, shelf-life indicators, and
            valuations.
          </p>
        </div>

        <div>
          <button
            onClick={() => setIsNewItemModalOpen(true)}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
          >
            + Create New Item
          </button>
        </div>
      </div>

      {/* Filter Tabs */}

      <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/60 mb-6 max-w-max">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
              filterCategory === cat
                ? "bg-white text-blue-600 shadow-xs border border-slate-200/40"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            {cat === "all" ? "View All" : cat}
          </button>
        ))}
      </div>

      {/* MODAL 1: NEW INVENTORY ITEM */}

      {isNewItemModalOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full shadow-xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-950 text-sm tracking-tight">
                New Inventory Registration
              </h3>

              <button
                onClick={() => setIsNewItemModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-base"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateItem} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    SKU / Code *
                  </label>

                  <input
                    type="text"
                    placeholder="e.g. ITEM-001"
                    value={newItemForm.sku}
                    onChange={(e) =>
                      setNewItemForm({ ...newItemForm, sku: e.target.value })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Category *
                  </label>

                  <input
                    type="text"
                    placeholder="e.g. Gadgets"
                    value={newItemForm.category}
                    onChange={(e) =>
                      setNewItemForm({
                        ...newItemForm,
                        category: e.target.value,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Item Name *
                </label>

                <input
                  type="text"
                  placeholder="e.g. Wireless Mouse"
                  value={newItemForm.item_name}
                  onChange={(e) =>
                    setNewItemForm({
                      ...newItemForm,
                      item_name: e.target.value,
                    })
                  }
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Unit Type
                  </label>

                  <input
                    type="text"
                    placeholder="pcs"
                    value={newItemForm.unit}
                    onChange={(e) =>
                      setNewItemForm({ ...newItemForm, unit: e.target.value })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Min Alert Qty
                  </label>

                  <input
                    type="number"
                    value={newItemForm.min_stock_alert}
                    onChange={(e) =>
                      setNewItemForm({
                        ...newItemForm,
                        min_stock_alert: e.target.value,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewItemModalOpen(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: INWARD NEW BATCH */}

      {activeBatchModalItemId && selectedItemForBatch && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full shadow-xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-950 text-sm tracking-tight">
                  Inward New Batch
                </h3>

                <p className="text-[11px] text-slate-400 mt-0.5">
                  Asset: {selectedItemForBatch.item_name}
                </p>
              </div>

              <button
                onClick={() => setActiveBatchModalItemId(null)}
                className="text-slate-400 hover:text-slate-600 text-base"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Lot ID *
                  </label>

                  <input
                    type="text"
                    placeholder="e.g. LOT-A"
                    value={batchForm.batch_number}
                    onChange={(e) =>
                      setBatchForm({
                        ...batchForm,
                        batch_number: e.target.value,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Quantity *
                  </label>

                  <input
                    type="number"
                    placeholder={`In ${selectedItemForBatch.unit}`}
                    value={batchForm.quantity}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, quantity: e.target.value })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Cost / Unit ($)
                  </label>

                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={batchForm.cost_per_unit}
                    onChange={(e) =>
                      setBatchForm({
                        ...batchForm,
                        cost_per_unit: e.target.value,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Expiration Date
                  </label>

                  <input
                    type="date"
                    value={batchForm.expiry_date}
                    onChange={(e) =>
                      setBatchForm({
                        ...batchForm,
                        expiry_date: e.target.value,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveBatchModalItemId(null)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
                >
                  Save Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: EDIT EXISTING BATCH */}

      {editingBatchContext && selectedItemForEdit && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full shadow-xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-950 text-sm tracking-tight">
                  Modify Lot Properties
                </h3>

                <p className="text-[11px] text-slate-400 mt-0.5">
                  Lot ID: {editingBatchContext.batchNumber} (
                  {selectedItemForEdit.item_name})
                </p>
              </div>

              <button
                onClick={() => setEditingBatchContext(null)}
                className="text-slate-400 hover:text-slate-600 text-base"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateBatchSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Quantity
                  </label>

                  <input
                    type="number"
                    value={editBatchForm.quantity}
                    onChange={(e) =>
                      setEditBatchForm({
                        ...editBatchForm,
                        quantity: e.target.value,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Cost / Unit ($)
                  </label>

                  <input
                    type="number"
                    step="0.01"
                    value={editBatchForm.cost_per_unit}
                    onChange={(e) =>
                      setEditBatchForm({
                        ...editBatchForm,
                        cost_per_unit: e.target.value,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Lot Status
                  </label>

                  <select
                    value={editBatchForm.status}
                    onChange={(e) =>
                      setEditBatchForm({
                        ...editBatchForm,
                        status: e.target.value,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:bg-white"
                  >
                    <option value="Active">Active</option>

                    <option value="Near Expiry">Near Expiry</option>

                    <option value="Depleted">Depleted</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Expiration Date
                  </label>

                  <input
                    type="date"
                    value={editBatchForm.expiry_date}
                    onChange={(e) =>
                      setEditBatchForm({
                        ...editBatchForm,
                        expiry_date: e.target.value,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBatchContext(null)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
                >
                  Update Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Responsive Card Grid Container */}

      {filteredInventory.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredInventory.map((item) => {
            const isCritical = item.total_quantity <= item.min_stock_alert;

            return (
              <div
                key={item._id}
                className={`bg-white rounded-2xl border transition-all shadow-xs flex flex-col justify-between overflow-hidden ${
                  isCritical
                    ? "border-rose-200 ring-2 ring-rose-50/50"
                    : "border-slate-200"
                }`}
              >
                {/* Card Top Header */}

                <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-slate-400 text-[10px] font-bold bg-slate-200/60 px-2 py-0.5 rounded">
                      {item.sku}
                    </span>

                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide">
                      {item.category}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-950 line-clamp-1">
                    {item.item_name}
                  </h3>

                  <div className="flex items-baseline justify-between mt-4">
                    <div>
                      <span className="text-2xl font-black text-slate-950">
                        {item.total_quantity}
                      </span>

                      <span className="text-xs text-slate-500 font-medium ml-1">
                        {item.unit} available
                      </span>
                    </div>

                    {isCritical ? (
                      <span className="text-[10px] bg-rose-100 text-rose-700 px-2 py-0.5 rounded-md font-bold uppercase tracking-wide">
                        Low Stock
                      </span>
                    ) : (
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md font-bold uppercase tracking-wide">
                        Healthy
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Body: Batches Segment */}

                <div className="p-5 flex-1 flex flex-col justify-between bg-white">
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">
                      Tracked Lots ({item.batches?.length || 0})
                    </div>

                    <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
                      {item.batches && item.batches.length > 0 ? (
                        item.batches.map((batch, idx) => (
                          <div
                            key={idx}
                            className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs flex flex-col gap-1.5"
                          >
                            <div className="flex justify-between items-center">
                              <span className="font-mono font-bold text-slate-700">
                                {batch.batch_number}
                              </span>

                              <span
                                className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                  batch.status === "Near Expiry"
                                    ? "bg-amber-100 text-amber-800"
                                    : batch.quantity === 0 ||
                                        batch.status === "Depleted"
                                      ? "bg-slate-200 text-slate-500"
                                      : "bg-emerald-100 text-emerald-800"
                                }`}
                              >
                                {batch.status}
                              </span>
                            </div>

                            <div className="text-[11px] text-slate-500 space-y-0.5">
                              <div>
                                <span className="text-slate-400">Stock:</span>{" "}
                                <strong className="text-slate-700">
                                  {batch.quantity} {item.unit}
                                </strong>
                              </div>

                              <div>
                                <span className="text-slate-400">Cost:</span>{" "}
                                <strong className="text-slate-700">
                                  ${batch.cost_per_unit.toFixed(2)}
                                </strong>
                              </div>

                              <div>
                                <span className="text-slate-400">Expires:</span>{" "}
                                {formatDateShort(batch.expiry_date)}
                              </div>
                            </div>

                            {/* Batch Action Controls Container */}

                            <div className="mt-1 pt-1.5 border-t border-slate-200/60 flex justify-between items-center">
                              <button
                                onClick={() =>
                                  startEditingBatch(item._id, batch)
                                }
                                className="text-[10px] text-slate-500 hover:text-blue-600 font-bold hover:underline transition-all"
                              >
                                Edit Properties
                              </button>

                              {batch.quantity > 0 && (
                                <button
                                  onClick={() =>
                                    deductFromBatch(
                                      item._id,
                                      batch.batch_number,
                                      1,
                                    )
                                  }
                                  className="text-[10px] text-rose-600 hover:text-white font-bold bg-rose-50 hover:bg-rose-600 border border-rose-200 px-2 py-0.5 rounded-md transition-all"
                                >
                                  Deduct 1
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-xs text-slate-400 italic py-2">
                          No individual batch lots recorded.
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <button
                      onClick={() => setActiveBatchModalItemId(item._id)}
                      className="w-full text-center text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 py-2 rounded-xl transition-colors"
                    >
                      + Inward New Batch
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 italic text-sm">
          No inventory items matched your filter parameters.
        </div>
      )}
    </div>
  );
}

export default Inventory;
