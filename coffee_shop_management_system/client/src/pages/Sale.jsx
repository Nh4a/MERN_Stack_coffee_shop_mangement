import React, { useEffect, useState } from "react";
import { Eye, RefreshCw, ShoppingBag } from "lucide-react";
import { useOrderStore } from "../stores/useOrderStore";

function Sale() {
  const { orders, loading, error, fetchOrders, updateOrderStatus } =
    useOrderStore();

  const [modalState, setModalState] = useState({
    isOpen: false,
    selectedSale: null,
    updatedStatus: "",
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusStyles = (status) => {
    switch (status) {
      case "Completed":
        return "bg-green-50 text-green-700 border-green-200";
      case "Preparing":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Cancelled":
        return "bg-red-50 text-red-600 border-red-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const calculateTotal = (order) => {
    return Number(order.sub_total || 0) - Number(order.discount || 0) + Number(order.tax || 0);
  };

  const openDetailsModal = (sale) => {
    setModalState({
      isOpen: true,
      selectedSale: sale,
      updatedStatus: sale.status || "Preparing",
    });
  };

  const closeModal = () => {
    setModalState({
      isOpen: false,
      selectedSale: null,
      updatedStatus: "",
    });
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!modalState.selectedSale) return;

    try {
      await updateOrderStatus(modalState.selectedSale._id, modalState.updatedStatus);
      closeModal();
    } catch {
      // The store exposes the API error in the page banner.
    }
  };

  const filteredSales = orders
    .filter((sale) => {
      const search = searchTerm.toLowerCase();
      const matchesSearch =
        (sale.invoice_number &&
          sale.invoice_number.toLowerCase().includes(search)) ||
        (sale.customer_name &&
          sale.customer_name.toLowerCase().includes(search)) ||
        (sale._id && sale._id.toLowerCase().includes(search));

      const matchesStatus =
        statusFilter === "all" || sale.status === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="w-full mx-auto font-sans antialiased p-6 text-slate-800 space-y-6 overflow-y-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] uppercase text-blue-600">Order management</p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">Sales activity</h2>
          <p className="mt-1 text-sm text-slate-500">Review each transaction and keep kitchen statuses up to date.</p>
        </div>
        <button onClick={fetchOrders} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>
      {/* Search and Quick-Filters Navigation Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 max-w-3xl">
          {/* Search Box Filter field */}
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search order sequence, client name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-all shadow-xs"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>

          {/* Dropdown status segmentation picker */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none pl-4 pr-9 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-all shadow-xs cursor-pointer text-slate-700"
            >
              <option value="all">Order Status: All</option>
              <option value="Preparing">Order Status: Preparing</option>
              <option value="Completed">Order Status: Completed</option>
              <option value="Cancelled">Order Status: Cancelled</option>
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
              <svg
                className="h-3 w-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

      {/* Main Active Invoice Ledger Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/70 text-slate-400 font-bold border-b border-slate-100 text-[10px] uppercase tracking-wider select-none">
                <th className="py-3.5 px-6">Order</th>
                <th className="py-3.5 px-6">Items</th>
                <th className="py-3.5 px-6">Method</th>
                <th className="py-3.5 px-6">Total Amount</th>
                <th className="py-3.5 px-6">Billing Status</th>
                <th className="py-3.5 px-6">Timestamp</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
              {loading ? (
                <tr>
                  <td
                    colSpan="8"
                    className="py-12 text-center font-medium text-slate-400 text-xs"
                  >
                    Loading order records...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan="8"
                    className="py-12 text-center font-medium text-red-500 text-xs"
                  >
                    Error: {error}
                  </td>
                </tr>
              ) : filteredSales.length > 0 ? (
                filteredSales.map((sale, index) => (
                  <tr
                    key={sale._id}
                    className="hover:bg-slate-50/40 transition-colors group"
                  >
                    <td className="py-4 px-6">
                      <p className="font-bold text-slate-900">#{sale._id.slice(-6).toUpperCase()}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-400">{sale._id}</p>
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      {sale.order_items?.reduce((sum, item) => sum + Number(item.qty || 0), 0) || 0} item{(sale.order_items?.reduce((sum, item) => sum + Number(item.qty || 0), 0) || 0) === 1 ? "" : "s"}
                    </td>
                    {/* <td className="py-4 px-6 font-bold text-slate-700">
                      {sale.customer_name || "Walk-in Customer"}
                    </td> */}
                    <td className="py-4 px-6 text-slate-500 font-medium">
                      {sale.payment_method || "N/A"}
                    </td>
                    <td className="py-4 px-6 font-bold text-slate-900">
                      ${calculateTotal(sale).toFixed(2)}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-2.5 py-1 border text-[10px] uppercase tracking-wider font-bold rounded-md ${getStatusStyles(
                          sale.status,
                        )}`}
                      >
                        {sale.status || "Unknown"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-500">
                      {formatDate(sale.createdAt)}
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <button
                        onClick={() => openDetailsModal(sale)}
                        className="font-bold text-xs text-white bg-slate-900 hover:bg-slate-800 px-3.5 py-1.5 rounded-lg transition-all inline-flex items-center gap-1.5 focus:outline-none shadow-xs"
                      >
                        <svg
                          className="w-3.5 h-3.5 text-slate-300"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                        <Eye className="h-3.5 w-3.5 text-slate-300" /> View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="8"
                    className="py-12 text-center font-medium text-slate-400 text-xs"
                  >
                    No verified order records found inside database indices.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= INVOICE UPDATE MODAL SHEET OVERLAY ================= */}
      {modalState.isOpen && modalState.selectedSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div
            onClick={closeModal}
            className="absolute inset-0 bg-slate-900/30 backdrop-blur-xs transition-opacity"
          />

          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200/80 shadow-2xl z-10 overflow-hidden transform transition-all scale-100 animate-in zoom-in-95 duration-150">
            <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-sm font-bold text-slate-900">
                Update Order Transaction Status
              </h3>
              <button
                onClick={closeModal}
                className="text-slate-400 hover:text-slate-600 rounded-lg p-1 transition-colors focus:outline-none"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Profile specifications summary listing block */}
            <div className="p-6 border-b border-slate-100 bg-slate-50/30 space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  Log Index ID
                </span>
                <span className="font-mono text-slate-500">
                  {modalState.selectedSale._id}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  Invoice Serial
                </span>
                <span className="font-bold text-slate-900">
                  {modalState.selectedSale.invoice_number ||
                    `ORD-${modalState.selectedSale._id.slice(-6)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  Customer Contact
                </span>
                <span className="font-semibold text-slate-800">
                  {modalState.selectedSale.customer_name || "Walk-in Customer"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  Settled Gate
                </span>
                <span className="text-slate-700 font-medium">
                  {modalState.selectedSale.payment_method || "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  Gross Revenue
                </span>
                <span className="font-bold text-slate-900">
                  ${calculateTotal(modalState.selectedSale).toFixed(2)}
                </span>
              </div>
            </div>

            <form onSubmit={handleUpdateStatus} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400">
                  Order Status
                </label>
                <div className="relative">
                  <select
                    value={modalState.updatedStatus}
                    onChange={(e) =>
                      setModalState({
                        ...modalState,
                        updatedStatus: e.target.value,
                      })
                    }
                    className="w-full appearance-none px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white focus:ring-1 focus:ring-slate-400 transition-all cursor-pointer"
                  >
                    <option value="Preparing">Preparing</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                    <svg
                      className="h-3 w-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Form Action Buttons controls components */}
              <div className="flex gap-2 pt-2 border-t border-slate-100 mt-6 justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all focus:outline-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 px-5 rounded-xl transition-all focus:outline-none shadow-xs"
                >
                  Save status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Sale;
