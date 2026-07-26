import React, { useState } from "react";

function Sale() {
  // Mock sales list matching a standard customer checkout/receipt schema structure
  const [sales, setSales] = useState([
    {
      _id: "6a401b43a8fe9ff668c1dd10",
      invoice_number: "INV-2026-001",
      customer_name: "Sokha Ny",
      payment_method: "ABA Pay",
      total_amount: 12.5,
      status: "paid",
      createdAt: "2026-07-18T10:15:23.000Z",
      updatedAt: "2026-07-18T10:15:23.000Z",
    },
    {
      _id: "6a410ce6d3289f54c7baf0ea",
      invoice_number: "INV-2026-002",
      customer_name: "Borey Chan",
      payment_method: "Cash",
      total_amount: 8.75,
      status: "paid",
      createdAt: "2026-07-18T09:30:11.000Z",
      updatedAt: "2026-07-18T09:45:00.000Z",
    },
    {
      _id: "6a410cf0d3289f54c7baf0eb",
      invoice_number: "INV-2026-003",
      customer_name: "Sreyneang Kim",
      payment_method: "ABA Pay",
      total_amount: 24.0,
      status: "refunded",
      createdAt: "2026-07-18T11:02:45.000Z",
      updatedAt: "2026-07-18T11:10:15.000Z",
    },
    {
      _id: "6a410cf6d3289f54c7baf0ec",
      invoice_number: "INV-2026-004",
      customer_name: "Vicheka Roth",
      payment_method: "Aceleda Swipe",
      total_amount: 5.5,
      status: "pending",
      createdAt: "2026-07-17T15:22:18.000Z",
      updatedAt: "2026-07-17T15:30:00.000Z",
    },
  ]);

  // Unified status state tracking layout management
  const [modalState, setModalState] = useState({
    isOpen: false,
    selectedSale: null,
    updatedStatus: "",
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const formatDate = (dateString) => {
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
      case "paid":
        return "bg-green-50 text-green-700 border-green-200";
      case "pending":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "refunded":
        return "bg-slate-100 text-slate-600 border-slate-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const openDetailsModal = (sale) => {
    setModalState({
      isOpen: true,
      selectedSale: sale,
      updatedStatus: sale.status,
    });
  };

  const closeModal = () => {
    setModalState({
      isOpen: false,
      selectedSale: null,
      updatedStatus: "",
    });
  };

  const handleUpdateStatus = (e) => {
    e.preventDefault();
    if (!modalState.selectedSale) return;

    const currentTimestamp = new Date().toISOString();

    setSales(
      sales.map((item) =>
        item._id === modalState.selectedSale._id
          ? {
              ...item,
              status: modalState.updatedStatus,
              updatedAt: currentTimestamp,
            }
          : item,
      ),
    );

    closeModal();
  };

  const filteredSales = sales
    .filter((sale) => {
      const matchesSearch =
        sale.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale._id.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || sale.status === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="w-full mx-auto font-sans antialiased p-4 text-slate-800">
      {/* Search and Quick-Filters Navigation Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 max-w-3xl">
          {/* Search Box Filter field */}
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search invoice sequence, client name or index ID..."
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
              <option value="all">Invoice Status: All</option>
              <option value="paid">Invoice Status: Paid</option>
              <option value="pending">Invoice Status: Pending</option>
              <option value="refunded">Invoice Status: Refunded</option>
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

      {/* Main Active Invoice Ledger Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/70 text-slate-400 font-bold border-b border-slate-100 text-[10px] uppercase tracking-wider select-none">
                <th className="py-3.5 px-6">System ID</th>
                <th className="py-3.5 px-6">Invoice Number</th>
                <th className="py-3.5 px-6">Customer</th>
                <th className="py-3.5 px-6">Method</th>
                <th className="py-3.5 px-6">Total Amount</th>
                <th className="py-3.5 px-6">Billing Status</th>
                <th className="py-3.5 px-6">Timestamp</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
              {filteredSales.length > 0 ? (
                filteredSales.map((sale) => (
                  <tr
                    key={sale._id}
                    className="hover:bg-slate-50/40 transition-colors group"
                  >
                    <td className="py-4 px-6 font-mono text-[11px] text-slate-400 tracking-tight">
                      {sale._id}
                    </td>
                    <td className="py-4 px-6 font-bold text-slate-900">
                      {sale.invoice_number}
                    </td>
                    <td className="py-4 px-6 font-bold text-slate-700">
                      {sale.customer_name}
                    </td>
                    <td className="py-4 px-6 text-slate-500 font-medium">
                      {sale.payment_method}
                    </td>
                    <td className="py-4 px-6 font-bold text-slate-900">
                      ${sale.total_amount.toFixed(2)}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-2.5 py-1 border text-[10px] uppercase tracking-wider font-bold rounded-md ${getStatusStyles(sale.status)}`}
                      >
                        {sale.status}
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
                        Edit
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
                    No verified ledger records found inside database indices.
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
                Update Sales Transaction Records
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
                  {modalState.selectedSale.invoice_number}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  Customer Contact
                </span>
                <span className="font-semibold text-slate-800">
                  {modalState.selectedSale.customer_name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  Settled Gate
                </span>
                <span className="text-slate-700 font-medium">
                  {modalState.selectedSale.payment_method}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  Gross Revenue
                </span>
                <span className="font-bold text-slate-900">
                  ${modalState.selectedSale.total_amount.toFixed(2)}
                </span>
              </div>
            </div>

            <form onSubmit={handleUpdateStatus} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400">
                  Transaction Payment Status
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
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="refunded">Refunded</option>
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
                  Commit Status Changes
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
