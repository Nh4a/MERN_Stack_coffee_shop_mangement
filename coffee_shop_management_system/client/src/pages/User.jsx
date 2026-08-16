import React, { useState, useEffect } from "react";
import { useUserStore } from "../stores/useUserStore";

function UserManagement() {
  const { users, isLoading, error, fetchUsers, addUser, updateUser, deleteUser } =
    useUserStore();

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Form Modal Configuration State
  const [modalState, setModalState] = useState({
    isOpen: false,
    isEditing: false,
    editId: null,
    user_full_name: "",
    user_name: "",
    user_password: "",
    role: "Cashier", 
    is_active: true, 
  });

  // Added fetchUsers dependency here so updates hook into component renders cleanly
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openCreateModal = () => {
    setModalState({
      isOpen: true,
      isEditing: false,
      editId: null,
      user_full_name: "",
      user_name: "",
      user_password: "",
      role: "Cashier",
      is_active: true, 
    });
  };

  const openEditModal = (user) => {
    setModalState({
      isOpen: true,
      isEditing: true,
      editId: user._id,
      user_full_name: user.user_full_name || "",
      user_name: user.user_name || "",
      user_password: "", 
      role: user.role || "Cashier",
      is_active: user.is_active ?? true,
    });
  };

  const closeModal = () =>
    setModalState((prev) => ({ ...prev, isOpen: false }));

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user permanently? This action cannot be undone.")) return;

    try {
      await deleteUser(id);
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete this user.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!modalState.user_name.trim() || !modalState.user_full_name.trim()) {
      return alert("Full Name and Username are required.");
    }

    const payload = {
      user_full_name: modalState.user_full_name.trim(),
      user_name: modalState.user_name.trim(),
      role: modalState.role,
      is_active: modalState.is_active,
    };

    if (modalState.user_password.trim()) {
      payload.user_password = modalState.user_password.trim();
    } else if (!modalState.isEditing) {
      return alert("Password is required for new users.");
    }

    try {
      if (modalState.isEditing) {
        await updateUser(modalState.editId, payload);
      } else {
        await addUser(payload);
      }
      closeModal();
    } catch (err) {
      alert(err.response?.data?.message || "Something went wrong.");
    }
  };

  const totalUsersCount = users?.length || 0;
  const activeUsersCount = users?.filter((u) => u.is_active).length || 0;

  const filteredUsers = (users || []).filter((u) => {
    const matchesSearch =
      u.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.user_full_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === "all" || u.role === roleFilter;

    let matchesStatus = true;
    if (statusFilter === "active") {
      matchesStatus = u.is_active === true;
    } else if (statusFilter === "disabled") {
      matchesStatus = u.is_active === false;
    }

    return matchesSearch && matchesRole && matchesStatus;
  });

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="app-page max-w-7xl mx-auto font-sans antialiased text-slate-800">
      <div className="mb-7"><p className="app-eyebrow">Access control</p><h1 className="app-title">Users</h1><p className="app-subtitle">Manage staff accounts, roles, and active access.</p></div>
      {/* Metrics Cards Summary Dashboard */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Users</div>
          <div className="text-xl font-extrabold text-slate-900 mt-1">{totalUsersCount}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Users</div>
          <div className="text-xl font-extrabold text-green-600 mt-1">{activeUsersCount}</div>
        </div>
      </div>

      {/* Search and Action Toolbar Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 max-w-2xl">
          <input
            type="text"
            placeholder="Search name or username..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 shadow-xs"
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 cursor-pointer shadow-xs"
          >
            <option value="all">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="Cashier">Cashier</option>
            <option value="Stock controller">Stock Controller</option>
          </select>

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
        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-sm transition-all active:scale-[0.99]"
        >
          Add User
        </button>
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
                <th className="py-3">Full name</th>
                <th className="py-3">Created By</th>
                <th className="py-3">createdAt</th>
                <th className="py-3">updatedAt</th>
                <th className="py-3">is active</th>
                <th className="py-3 text-center">action btn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400 font-semibold">
                    Loading users data...
                  </td>
                </tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((u, index) => (
                  <tr key={u._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 font-mono text-slate-400">{index + 1}</td>
                    <td className="py-4">
                      <div className="font-bold text-slate-900">{u.user_full_name}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{u.user_name}</div>
                    </td>
                    <td className="py-4 text-slate-500">
                      {u.createdBy && typeof u.createdBy === "object" && u.createdBy.user_full_name
                        ? u.createdBy.user_full_name
                        : "System"}
                    </td>
                    <td className="py-4 text-slate-400 font-mono text-[11px]">{formatDate(u.createdAt)}</td>
                    <td className="py-4 text-slate-400 font-mono text-[11px]">{formatDate(u.updatedAt)}</td>
                    <td className="py-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          u.is_active
                            ? "bg-green-50 text-green-700 border border-green-200"
                            : "bg-red-50 text-red-500 border border-red-100"
                        }`}
                      >
                        {u.is_active ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(u)}
                          disabled={isLoading}
                          className="text-[11px] text-amber-800 bg-amber-100 hover:bg-amber-200 px-2.5 py-1.5 rounded-lg font-bold transition-all shadow-2xs"
                        >
                          Update
                        </button>
                        <button
                          onClick={() => handleDelete(u._id)}
                          disabled={isLoading}
                          className="text-[11px] text-red-700 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg font-bold transition-all shadow-2xs disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">
                    No users found.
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
                {modalState.isEditing ? "Update User" : "Add User"}
              </h3>
              <button type="button" onClick={closeModal} className="text-slate-400 hover:text-slate-600 text-xs font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="Enter full name"
                  value={modalState.user_full_name}
                  onChange={(e) => setModalState({ ...modalState, user_full_name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">User Name</label>
                <input
                  type="text"
                  placeholder="Enter username"
                  value={modalState.user_name}
                  onChange={(e) => setModalState({ ...modalState, user_name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Password{" "}
                  {modalState.isEditing && (
                    <span className="text-blue-500 font-normal normal-case italic">
                      (Leave empty to keep old password)
                    </span>
                  )}
                </label>
                <input
                  type="password"
                  placeholder={modalState.isEditing ? "Leave blank to keep current" : "Enter password"}
                  value={modalState.user_password}
                  onChange={(e) => setModalState({ ...modalState, user_password: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
                  required={!modalState.isEditing}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Role</label>
                <select
                  value={modalState.role}
                  onChange={(e) => setModalState({ ...modalState, role: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 focus:bg-white transition-all cursor-pointer shadow-sm"
                >
                  <option value="Admin">Admin</option>
                  <option value="Cashier">Cashier</option>
                  <option value="Stock controller">Stock controller</option>
                </select>
              </div>

              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="modal_is_active"
                  checked={modalState.is_active}
                  onChange={(e) => setModalState({ ...modalState, is_active: e.target.checked })}
                  className="rounded text-blue-600 border-slate-300 w-4 h-4 cursor-pointer focus:ring-0"
                />
                <label htmlFor="modal_is_active" className="text-xs font-bold text-slate-700 cursor-pointer select-none">
                  Is Active
                </label>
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
                  disabled={isLoading}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-5 rounded-xl transition-all shadow-xs disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? "Saving..." : modalState.isEditing ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserManagement;
