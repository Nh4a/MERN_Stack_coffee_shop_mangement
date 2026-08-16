import React, { useEffect, useState } from "react";
import { useSupplierStore } from "../stores/userSupplierStore";

// Dummy auth layer — replace with your actual JWT context or hook
const useAuth = () => ({
  user: { role: "Admin" }, // "Admin", "Stock controller", "Cashier"
});

function Supplier() {
  const { user } = useAuth();
  const {
    suppliers,
    totalSuppliers,
    isLoading,
    error,
    fetchSuppliers,
    addSupplier,
    updateSupplier,
    toggleSupplierStatus,
    deleteSupplier,
  } = useSupplierStore();

  // Filters & Search local states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Form Modal Configuration State
  const [modalState, setModalState] = useState({
    isOpen: false,
    isEditing: false,
    editId: null,
    company_name: "",
    phone_number: "",
    email: "",
    address: "",
    products_supplied: "",
  });

  // Keep fetchSuppliers safely synchronized to catch data changes instantly
  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  // Derived dashboard count aggregates safely falling back to array lengths
  const activeCount = (suppliers || []).filter((s) => s.is_active).length;
  const currentTotalCount = suppliers?.length || totalSuppliers || 0;

  const openCreateModal = () => {
    setModalState({
      isOpen: true,
      isEditing: false,
      editId: null,
      company_name: "",
      phone_number: "",
      email: "",
      address: "",
      products_supplied: "",
    });
  };

  const openEditModal = (supplier) => {
    setModalState({
      isOpen: true,
      isEditing: true,
      editId: supplier._id,
      company_name: supplier.company_name || "",
      phone_number: supplier.phone_number || "",
      email: supplier.email || "",
      address: supplier.address || "",
      products_supplied: Array.isArray(supplier.products_supplied)
        ? supplier.products_supplied.join(", ")
        : "",
    });
  };

  const closeModal = () => setModalState((prev) => ({ ...prev, isOpen: false }));

  const handleStatusToggle = async (id) => {
    try {
      await toggleSupplierStatus(id);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status flag.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to permanently delete this supplier?")) {
      try {
        await deleteSupplier(id);
      } catch (err) {
        alert(err.response?.data?.message || "Deletion request rejected.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { company_name, phone_number, email, address, products_supplied } = modalState;

    if (!company_name.trim() || !phone_number.trim() || !email.trim() || !address.trim()) {
      return alert("Please fill in all required fields.");
    }

    // Convert comma-separated string entry into clean string array elements
    const formattedProducts = products_supplied
      .split(",")
      .map((p) => p.trim())
      .filter((p) => p !== "");

    const payload = {
      company_name: company_name.trim(),
      phone_number: phone_number.trim(),
      email: email.toLowerCase().trim(),
      address: address.trim(),
      products_supplied: formattedProducts,
    };

    try {
      if (modalState.isEditing) {
        await updateSupplier(modalState.editId, payload);
      } else {
        await addSupplier(payload);
      }
      closeModal();
    } catch (err) {
      alert(err.response?.data?.message || "Something went wrong processing data.");
    }
  };

  // Client filtration processing engine
  const filteredSuppliers = (suppliers || []).filter((s) => {
    const searchLower = searchTerm.toLowerCase();
    
    const matchesSearch =
      s.company_name?.toLowerCase().includes(searchLower) ||
      s.phone_number?.includes(searchTerm) ||
      (Array.isArray(s.products_supplied) &&
        s.products_supplied.some((p) => p.toLowerCase().includes(searchLower)));

    let matchesStatus = true;
    if (statusFilter === "active") matchesStatus = s.is_active === true;
    if (statusFilter === "disabled") matchesStatus = s.is_active === false;

    return matchesSearch && matchesStatus;
  });

  // Role Access checking parameters
  const canModify = user?.role === "Admin" || user?.role === "Stock controller";
  const canDeleteOrPatch = user?.role === "Admin";

  return (
    <div className="app-page max-w-7xl mx-auto font-sans antialiased text-slate-800">
      <div className="mb-7"><p className="app-eyebrow">Purchasing</p><h1 className="app-title">Suppliers</h1><p className="app-subtitle">Keep supplier contacts and source availability up to date.</p></div>
      
      {/* Metrics Cards Summary Dashboard */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Suppliers</div>
          <div className="text-xl font-extrabold text-slate-900 mt-1">{currentTotalCount}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Status</div>
          <div className="text-xl font-extrabold text-green-600 mt-1">{activeCount}</div>
        </div>
      </div>

      {/* Search and Action Toolbar Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 max-w-2xl">
          <input
            type="text"
            placeholder="Search company name, products, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 shadow-xs"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 cursor-pointer shadow-xs"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </select>
        </div>
        
        {canModify && (
          <button
            onClick={openCreateModal}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-sm transition-all active:scale-[0.99]"
          >
            Add Supplier
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 text-xs bg-red-50 border border-red-200 text-red-600 rounded-xl">
          {error}
        </div>
      )}

      {/* Main Records Table Spreadsheet */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 font-bold border-b border-slate-100 text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4 w-12">No</th>
                <th className="py-3">Company Info</th>
                <th className="py-3">Contact Details</th>
                <th className="py-3">Address Location</th>
                <th className="py-3">Products Supplied</th>
                <th className="py-3">Created By</th>
                <th className="py-3">is active</th>
                <th className="py-3 text-center">action btn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-400 font-semibold">
                    Loading suppliers data records...
                  </td>
                </tr>
              ) : filteredSuppliers.length > 0 ? (
                filteredSuppliers.map((s, index) => (
                  <tr key={s._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 font-mono text-slate-400">{index + 1}</td>
                    <td className="py-4">
                      <div className="font-bold text-slate-900">{s.company_name}</div>
                    </td>
                    <td className="py-4 text-slate-600">
                      <div className="font-semibold">{s.phone_number}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{s.email}</div>
                    </td>
                    <td className="py-4 text-slate-500 max-w-xs truncate">{s.address}</td>
                    <td className="py-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {Array.isArray(s.products_supplied) && s.products_supplied.length > 0 ? (
                          s.products_supplied.map((p, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-medium">
                              {p}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">None listed</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 text-slate-600 font-semibold">
                      {s.createdBy?.user_full_name || s.createdBy?.user_name || (
                        <span className="text-slate-400 font-normal italic">System</span>
                      )}
                    </td>
                    <td className="py-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          s.is_active
                            ? "bg-green-50 text-green-700 border border-green-200"
                            : "bg-red-50 text-red-500 border border-red-100"
                        }`}
                      >
                        {s.is_active ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {canModify && (
                          <button
                            onClick={() => openEditModal(s)}
                            className="text-[11px] text-amber-800 bg-amber-100 hover:bg-amber-200 px-2.5 py-1.5 rounded-lg font-bold transition-all shadow-2xs"
                          >
                            Update
                          </button>
                        )}
                        {canDeleteOrPatch && (
                          <>
                            <button
                              onClick={() => handleStatusToggle(s._id)}
                              className="text-[11px] text-purple-800 bg-purple-100 hover:bg-purple-200 px-2.5 py-1.5 rounded-lg font-bold transition-all shadow-2xs"
                            >
                              Status
                            </button>
                            <button
                              onClick={() => handleDelete(s._id)}
                              className="text-[11px] text-red-700 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg font-bold transition-all shadow-2xs"
                            >
                              Delete
                            </button>
                          </>
                        )}
                        {!canModify && !canDeleteOrPatch && (
                          <span className="text-slate-400 italic text-[11px]">No Access</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-400">
                    No suppliers matched your query parameters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Input Overlay Modal Form */}
      {modalState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={closeModal} className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" />
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl z-10 overflow-hidden transition-all duration-150">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-sm font-bold text-slate-900">
                {modalState.isEditing ? "Update Supplier Record" : "Register Supplier"}
              </h3>
              <button type="button" onClick={closeModal} className="text-slate-400 hover:text-slate-600 text-xs font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Company Name *</label>
                <input
                  type="text"
                  placeholder="Enter company entity name"
                  value={modalState.company_name}
                  onChange={(e) => setModalState({ ...modalState, company_name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Phone Number *</label>
                <input
                  type="text"
                  placeholder="e.g. 012345678"
                  value={modalState.phone_number}
                  onChange={(e) => setModalState({ ...modalState, phone_number: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Email Address *</label>
                <input
                  type="email"
                  placeholder="supplier@company.com"
                  value={modalState.email}
                  onChange={(e) => setModalState({ ...modalState, email: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Physical Address *</label>
                <input
                  type="text"
                  placeholder="Street, City, Province"
                  value={modalState.address}
                  onChange={(e) => setModalState({ ...modalState, address: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Products Supplied <span className="text-slate-400 font-normal italic">(Comma separated)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Coffee Beans, Sweet Condensed Milk, Plastic Cups"
                  value={modalState.products_supplied}
                  onChange={(e) => setModalState({ ...modalState, products_supplied: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
                />
              </div>

              <div className="flex gap-2 pt-4 border-t border-slate-100 justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-5 rounded-xl transition-all shadow-xs"
                >
                  {modalState.isEditing ? "Save Changes" : "Submit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Supplier;
