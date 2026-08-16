import React, { useState, useMemo, useEffect } from "react";
import { AlertTriangle, Boxes, Layers3, PackagePlus, Plus } from "lucide-react";
import { useInventoryStore } from "../stores/useInventoryStore";
import { useSupplierStore } from "../stores/userSupplierStore";

const UNITS = ["liter", "kg", "bottle", "pack", "box", "can"];
const CATEGORIES = ["Raw Ingredients", "Dairy & Perishables", "Packaging"];

const formatDateShort = (dateString) => {
  if (!dateString) {
    return (
      <span className="text-slate-400 font-normal italic">Non-perishable</span>
    );
  }
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    return <span className="text-slate-400 italic">Invalid Date</span>;
  }
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function Inventory() {
  const {
    inventories = [],
    fetchInventories,
    createInventory,
    addBatchToItem,
    consumeInventory,
    updateBatch,
  } = useInventoryStore();

  const { suppliers = [], fetchSuppliers } = useSupplierStore();

  const [filterCategory, setFilterCategory] = useState("all");
  const [isNewItemModalOpen, setIsNewItemModalOpen] = useState(false);
  const [activeBatchModalItemId, setActiveBatchModalItemId] = useState(null);
  const [editingBatchContext, setEditingBatchContext] = useState(null);

  // Modal state for inventory item consumption
  const [consumeModal, setConsumeModal] = useState({
    isOpen: false,
    inventory_id: null,
    qty: "",
  });

  // State to store full response data from server on success
  const [consumeResponseData, setConsumeResponseData] = useState(null);

  const [newItemForm, setNewItemForm] = useState({
    item_name: "",
    category: CATEGORIES[0],
    unit: UNITS[0],
    reorder_level: 10,
  });

  const [batchForm, setBatchForm] = useState({
    supplier_id: "",
    qty: "",
    costPerUnit: "",
    expireAt: "",
  });

  const [editBatchForm, setEditBatchForm] = useState({
    qty: "",
    costPerUnit: "",
    expireAt: "",
    status: "Active",
  });

  // Fetch data on mount
  useEffect(() => {
    fetchInventories();
    fetchSuppliers();
  }, [fetchInventories, fetchSuppliers]);

  // Ensure default categories and custom backend categories are merged
  const filterCategories = useMemo(() => {
    const existingCategories = inventories
      .map((item) => item.category)
      .filter(Boolean);
    return ["all", ...new Set([...CATEGORIES, ...existingCategories])];
  }, [inventories]);

  const filteredInventory = useMemo(() => {
    return inventories.filter(
      (item) => filterCategory === "all" || item.category === filterCategory,
    );
  }, [inventories, filterCategory]);

  const inventorySummary = useMemo(() => {
    const lowStock = inventories.filter((item) => {
      const available = item.total_quantity ?? (item.batches || []).reduce(
        (total, batch) => total + (batch.status === "Active" ? Number(batch.qty || 0) : 0),
        0,
      );
      return available <= Number(item.reorder_level ?? 10);
    }).length;

    return {
      items: inventories.length,
      lowStock,
      activeBatches: inventories.reduce(
        (total, item) => total + (item.batches || []).filter((batch) => batch.status === "Active").length,
        0,
      ),
    };
  }, [inventories]);

  const selectedItemForBatch = useMemo(() => {
    return inventories.find((item) => item._id === activeBatchModalItemId);
  }, [inventories, activeBatchModalItemId]);

  const selectedItemForConsume = useMemo(() => {
    return inventories.find((item) => item._id === consumeModal.inventory_id);
  }, [inventories, consumeModal.inventory_id]);

  const closeConsumeModal = () => {
    setConsumeResponseData(null);
    setConsumeModal({ isOpen: false, inventory_id: null, qty: "" });
  };

  // Handlers
  const handleCreateItem = async (e) => {
    e.preventDefault();
    if (!newItemForm.item_name.trim() || !newItemForm.category.trim()) {
      return alert("Please fill out all required fields.");
    }

    const payload = {
      item_name: newItemForm.item_name.trim(),
      category: newItemForm.category.trim(),
      unit: newItemForm.unit,
      reorder_level: Number(newItemForm.reorder_level) || 0,
      is_active: true,
    };

    try {
      await createInventory(payload);
      setNewItemForm({
        item_name: "",
        category: CATEGORIES[0],
        unit: UNITS[0],
        reorder_level: 10,
      });
      setIsNewItemModalOpen(false);
    } catch (err) {
      alert("Failed to create product");
    }
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    if (!batchForm.qty || !batchForm.supplier_id) {
      return alert("Please provide quantity and select a supplier.");
    }

    try {
      await addBatchToItem(activeBatchModalItemId, {
        supplier_id: batchForm.supplier_id,
        qty: Number(batchForm.qty),
        expireAt: batchForm.expireAt
          ? new Date(batchForm.expireAt).toISOString()
          : null,
        costPerUnit: Number(batchForm.costPerUnit) || 0,
      });
      setActiveBatchModalItemId(null);
      setBatchForm({
        supplier_id: "",
        qty: "",
        costPerUnit: "",
        expireAt: "",
      });
    } catch (err) {
      alert("Failed to save batch");
    }
  };

  const startEditingBatch = (itemId, batch) => {
    setEditingBatchContext({ itemId, batchId: batch._id });
    setEditBatchForm({
      qty: batch.qty ?? "",
      costPerUnit: batch.costPerUnit ?? "",
      expireAt: batch.expireAt
        ? new Date(batch.expireAt).toISOString().split("T")[0]
        : "",
      status: batch.status || "Active",
    });
  };

  const handleUpdateBatchSubmit = async (e) => {
    e.preventDefault();
    if (!editingBatchContext) return;

    const updatedPayload = {
      qty: Number(editBatchForm.qty),
      costPerUnit: Number(editBatchForm.costPerUnit) || 0,
      expireAt: editBatchForm.expireAt
        ? new Date(editBatchForm.expireAt).toISOString()
        : null,
      status: editBatchForm.status,
    };

    try {
      await updateBatch(
        editingBatchContext.itemId,
        editingBatchContext.batchId,
        updatedPayload,
      );
      setEditingBatchContext(null);
    } catch (err) {
      alert("Failed to update batch");
    }
  };

  // Consume handler capturing response and parsing consumed batch array
 const handleConsumeInventory = async (e) => {
  e.preventDefault();

  const amountToDeduct = Number(consumeModal.qty);

  if (isNaN(amountToDeduct) || amountToDeduct <= 0) {
    return alert("Please enter a valid amount greater than 0.");
  }

  try {
    const response = await consumeInventory(
      consumeModal.inventory_id,
      amountToDeduct,
    );

    setConsumeResponseData(response);
  } catch (err) {
    alert(err.message || "Failed to consume inventory quantity");
  }
};

  return (
    <div className="p-6 lg:p-8 max-w-7xl w-full mx-auto font-sans antialiased text-slate-800 relative flex-1 overflow-y-auto min-h-0 pb-10">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-7">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-600">Operations</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-950">Inventory</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track raw ingredients, active batches, and reorder levels.
          </p>
        </div>

        <button
          onClick={() => setIsNewItemModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add item
        </button>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center gap-3">
          <span className="rounded-xl bg-blue-50 p-2.5 text-blue-600"><Boxes className="h-5 w-5" /></span>
          <div><p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Inventory items</p><p className="mt-0.5 text-xl font-black text-slate-900">{inventorySummary.items}</p></div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center gap-3">
          <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600"><Layers3 className="h-5 w-5" /></span>
          <div><p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active batches</p><p className="mt-0.5 text-xl font-black text-slate-900">{inventorySummary.activeBatches}</p></div>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-sm flex items-center gap-3">
          <span className="rounded-xl bg-amber-100 p-2.5 text-amber-700"><AlertTriangle className="h-5 w-5" /></span>
          <div><p className="text-[11px] font-bold uppercase tracking-wider text-amber-700/70">Needs attention</p><p className="mt-0.5 text-xl font-black text-amber-900">{inventorySummary.lowStock} <span className="text-xs font-bold">low stock</span></p></div>
        </div>
      </section>

      {/* FILTER TABS */}
      <div className="flex items-center gap-2 overflow-x-auto p-2 mb-6 bg-white border border-slate-200 rounded-xl shadow-sm">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">
          Category:
        </span>
        {filterCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize whitespace-nowrap transition-all cursor-pointer ${
              filterCategory === cat
                ? "bg-slate-900 text-white font-bold shadow-sm"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* INVENTORY ITEM CARDS LIST */}
      {filteredInventory.length === 0 ? (
        <div className="text-center py-14 bg-white border border-dashed border-slate-300 rounded-2xl">
          <PackagePlus className="mx-auto mb-3 h-8 w-8 text-slate-300" />
          <p className="text-sm text-slate-500 font-medium">
            No inventory items found.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {filteredInventory.map((item) => {
            const calculatedTotalQty = (item.batches || []).reduce((acc, b) => {
              return b.status === "Active" ? acc + (b.qty || 0) : acc;
            }, 0);

            const displayQty = item.total_quantity ?? calculatedTotalQty;
            const reorderLevel = item.reorder_level ?? 10;
            const isLowStock = displayQty <= reorderLevel;

            return (
              <div
                key={item._id}
                className="bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between max-h-[500px] overflow-hidden"
              >
                <div className="p-5 overflow-y-auto flex-1">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        ID: {item._id.slice(-6)}
                      </span>
                      <h2 className="text-base font-bold text-slate-900 leading-tight">
                        {item.item_name}
                      </h2>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-tight capitalize ${
                        isLowStock
                          ? "bg-amber-100 text-amber-800 border border-amber-200"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      }`}
                    >
                      {isLowStock ? "Low Stock" : "In Stock"}
                    </span>
                  </div>

                  <div className="flex items-end justify-between gap-3 mb-4 rounded-xl bg-slate-50 px-3.5 py-3">
                    <div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">Available stock</p><span className="text-2xl font-black text-slate-900">
                      {displayQty}
                    </span>
                    <span className="ml-1 text-xs font-semibold text-slate-500">
                      {item.unit}
                    </span></div>
                    <p className="text-[11px] text-slate-500">Reorder at <span className="font-bold text-slate-700">{reorderLevel}</span></p>
                  </div>

                  {/* BATCHES TABLE */}
                  <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200/80 bg-white shadow-2xs">
                    {item.batches && item.batches.length > 0 ? (
                      <table className="w-full text-left text-xs text-slate-700">
                        <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200/80 sticky top-0 z-10">
                          <tr>
                            <th scope="col" className="px-3 py-2">
                              Supplier
                            </th>
                            <th scope="col" className="px-3 py-2">
                              Qty
                            </th>
                            <th scope="col" className="px-3 py-2">
                              Cost/Unit
                            </th>
                            <th scope="col" className="px-3 py-2">
                              Expiry
                            </th>
                            <th scope="col" className="px-3 py-2">
                              Status
                            </th>
                            <th scope="col" className="px-3 py-2 text-right">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {item.batches.map((batch) => {
                            let statusStyle =
                              "bg-slate-100 text-slate-600 border-slate-200";
                            if (batch.status === "Expired") {
                              statusStyle =
                                "bg-rose-50 text-rose-700 border-rose-200/80";
                            } else if (batch.status === "Near Expiry") {
                              statusStyle =
                                "bg-amber-50 text-amber-700 border-amber-200/80";
                            } else if (batch.status === "Active") {
                              statusStyle =
                                "bg-emerald-50 text-emerald-700 border-emerald-200/80";
                            } else if (batch.status === "Depleted") {
                              statusStyle =
                                "bg-slate-100 text-slate-400 border-slate-200";
                            }

                            return (
                              <tr
                                key={batch._id}
                                className="hover:bg-slate-50/80 transition-colors"
                              >
                                <td
                                  className="px-3 py-2.5 font-semibold text-slate-800 max-w-[120px] truncate"
                                  title={batch.supplier?.company_name || "N/A"}
                                >
                                  {batch.supplier?.company_name || "N/A"}
                                </td>
                                <td className="px-3 py-2.5 font-medium whitespace-nowrap">
                                  {batch.qty} {item.unit}
                                </td>
                                <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                                  ${batch.costPerUnit ?? 0}
                                </td>
                                <td className="px-3 py-2.5 whitespace-nowrap text-slate-500 text-[11px]">
                                  {formatDateShort(batch.expireAt)}
                                </td>
                                <td className="px-3 py-2.5 whitespace-nowrap">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${statusStyle}`}
                                  >
                                    {batch.status || "Active"}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 whitespace-nowrap text-right">
                                  <button
                                    onClick={() =>
                                      startEditingBatch(item._id, batch)
                                    }
                                    className="px-2 py-1 text-[10px] bg-slate-100 text-slate-700 rounded-md font-bold hover:bg-slate-200 cursor-pointer transition-colors"
                                  >
                                    Edit
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    ) : (
                      <p className="text-xs text-slate-400 italic py-3 text-center">
                        No active batches recorded.
                      </p>
                    )}
                  </div>
                </div>

                {/* CARD FOOTER ACTIONS */}
                <div className="p-3.5 bg-slate-50/70 border-t border-slate-100 flex justify-end shrink-0 gap-2">
                  <button
                    onClick={() => {
                      setConsumeResponseData(null);
                      setConsumeModal({ isOpen: true, inventory_id: item._id, qty: "" });
                    }}
                    className="px-3 py-2 bg-white border border-amber-200 text-amber-700 hover:bg-amber-50 rounded-lg text-xs font-bold transition cursor-pointer"
                  >
                    Consume Stock
                  </button>
                  <button
                    onClick={() => setActiveBatchModalItemId(item._id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 text-white hover:bg-slate-800 rounded-lg text-xs font-bold transition cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add batch
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL: CONSUME STOCK WITH RESPONSE ARRAY BREAKDOWN */}
      {/* MODAL: CONSUME STOCK WITH ARRAY RESPONSE */}
      {consumeModal.isOpen && selectedItemForConsume && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full shadow-xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-950 text-sm tracking-tight">
                  Consume Inventory
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Item: {selectedItemForConsume.item_name}
                </p>
              </div>

              <button
                onClick={closeConsumeModal}
                className="text-slate-400 hover:text-slate-600 text-base cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConsumeInventory} className="p-5 space-y-4">
              {/* SUCCESS RESPONSE ALERT WITH CONSUMED BATCH ARRAY */}
              {consumeResponseData && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between border-b border-emerald-200 pb-2">
                    <div>
                      <h4 className="text-sm font-bold text-emerald-800">
                        Consume Successful
                      </h4>

                      <p className="text-xs text-slate-600">
                        {consumeResponseData.inventory}
                      </p>
                    </div>

                    <span className="rounded-full bg-emerald-100 px-2 py-1 text-[11px] font-semibold text-emerald-700">
                      Remaining: {consumeResponseData.remaining_stock}{" "}
                      {selectedItemForConsume.unit}
                    </span>
                  </div>

                  {/* Consumed Batches */}
                  <div>
                    <p className="mb-2 text-xs font-semibold text-slate-700">
                      Consumed From Batch(es)
                    </p>

                    <div className="space-y-2">
                      {consumeResponseData.consumed.map((batch) => (
                        <div
                          key={batch.batch_id}
                          className="rounded-lg border border-slate-200 bg-white p-3"
                        >
                          <p className="text-xs font-semibold text-slate-800">
                            Batch ID:
                            <span className="ml-1 font-mono text-blue-600">
                              {batch.batch_id}
                            </span>
                          </p>

                          <p className="mt-1 text-xs text-slate-600">
                            Consumed Quantity:
                            <span className="ml-1 font-semibold text-amber-600">
                              {batch.consumed_quantity}{" "}
                              {selectedItemForConsume.unit}
                            </span>
                          </p>

                          <p className="mt-1 text-xs text-slate-600">
                            Expire Date:
                            <span className="ml-1">
                              {batch.batch_expire
                                ? new Date(
                                    batch.batch_expire,
                                  ).toLocaleDateString()
                                : "Non-perishable"}
                            </span>
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Quantity to Consume ({selectedItemForConsume.unit}) *
                </label>
                <input
                  type="number"
                  min="1"
                  placeholder="e.g. 40"
                  value={consumeModal.qty}
                  disabled={Boolean(consumeResponseData)}
                  onChange={(e) =>
                    setConsumeModal({ ...consumeModal, qty: e.target.value })
                  }
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium disabled:opacity-50"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                {consumeResponseData ? (
                  <button
                    type="button"
                    onClick={closeConsumeModal}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer transition"
                  >
                    Done
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={closeConsumeModal}
                      className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer hover:bg-slate-200 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold cursor-pointer transition"
                    >
                      Confirm Consume
                    </button>
                  </>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 1: CREATE NEW PRODUCT */}
      {isNewItemModalOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full shadow-xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-950 text-sm tracking-tight">
                Register New Item
              </h3>
              <button
                onClick={() => setIsNewItemModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-base cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateItem} className="p-5 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Item Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Coffee Beans"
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
                    Category *
                  </label>
                  <select
                    value={newItemForm.category}
                    onChange={(e) =>
                      setNewItemForm({
                        ...newItemForm,
                        category: e.target.value,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:bg-white"
                    required
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Unit *
                  </label>
                  <select
                    value={newItemForm.unit}
                    onChange={(e) =>
                      setNewItemForm({ ...newItemForm, unit: e.target.value })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:bg-white"
                    required
                  >
                    {UNITS.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Reorder Level *
                </label>
                <input
                  type="number"
                  value={newItemForm.reorder_level}
                  onChange={(e) =>
                    setNewItemForm({
                      ...newItemForm,
                      reorder_level: e.target.value,
                    })
                  }
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewItemModalOpen(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer transition"
                >
                  Create Product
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
                  Item: {selectedItemForBatch.item_name}
                </p>
              </div>

              <button
                onClick={() => setActiveBatchModalItemId(null)}
                className="text-slate-400 hover:text-slate-600 text-base cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="p-5 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Supplier *
                </label>
                <select
                  value={batchForm.supplier_id}
                  onChange={(e) =>
                    setBatchForm({ ...batchForm, supplier_id: e.target.value })
                  }
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:bg-white"
                  required
                >
                  <option value="" disabled>
                    Select a supplier
                  </option>
                  {suppliers.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.company_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    value={batchForm.qty}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, qty: e.target.value })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Cost/Unit ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={batchForm.costPerUnit}
                    onChange={(e) =>
                      setBatchForm({
                        ...batchForm,
                        costPerUnit: e.target.value,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Expiration Date
                </label>
                <input
                  type="date"
                  value={batchForm.expireAt}
                  onChange={(e) =>
                    setBatchForm({ ...batchForm, expireAt: e.target.value })
                  }
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveBatchModalItemId(null)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer transition"
                >
                  Save Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: EDIT BATCH */}
      {editingBatchContext && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full shadow-xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-950 text-sm tracking-tight">
                Edit Batch Details
              </h3>
              <button
                onClick={() => setEditingBatchContext(null)}
                className="text-slate-400 hover:text-slate-600 text-base cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateBatchSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    value={editBatchForm.qty}
                    onChange={(e) =>
                      setEditBatchForm({
                        ...editBatchForm,
                        qty: e.target.value,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Cost/Unit ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editBatchForm.costPerUnit}
                    onChange={(e) =>
                      setEditBatchForm({
                        ...editBatchForm,
                        costPerUnit: e.target.value,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Expiration Date
                </label>
                <input
                  type="date"
                  value={editBatchForm.expireAt}
                  onChange={(e) =>
                    setEditBatchForm({
                      ...editBatchForm,
                      expireAt: e.target.value,
                    })
                  }
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Status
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
                  <option value="Expired">Expired</option>
                  <option value="Depleted">Depleted</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBatchContext(null)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer transition"
                >
                  Update Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
