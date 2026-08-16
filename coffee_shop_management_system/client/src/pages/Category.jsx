import React, { useEffect, useState } from "react";
import { userCategoryStore } from "../stores/userCategoryStore";
import api from "../api/axios";

function Category() {
  const { categories, fetchCategory, setCategory } = userCategoryStore();

  // Fetch initial category data from store on mount
  useEffect(() => {
    fetchCategory();
  }, [fetchCategory]);

  const [formState, setFormState] = useState({
    isOpen: false,
    isEditing: false,
    editId: null,
    categoryName: "",
  });

  // Search and Sort Filtering States
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest"); // Options: newest, oldest, name-asc, name-desc

  // Helper function to format timestamp strings cleanly
  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Invalid Date";

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Delete category from API backend database and update local store state
  const onDelete = async (id) => {
    if (!confirm("Are you sure to delete this category?")) return;
    try {
      const res = await api.delete(`category/${id}`);
      if (res) {
        const current_category = [...categories];
        const after_delete = current_category.filter((item) => item._id !== id);
        setCategory(after_delete);
      }
    } catch (e) {
      console.error(e.message);
      alert("Error occurred while executing delete operation.");
    }
  };

  // Open modal for adding a new item
  const openCreateModal = () => {
    setFormState({
      isOpen: true,
      isEditing: false,
      editId: null,
      categoryName: "",
    });
  };

  // Open modal with pre-populated values for updating an item
  const openEditModal = (category) => {
    setFormState({
      isOpen: true,
      isEditing: true,
      editId: category._id,
      categoryName: category.category_name,
    });
  };

  // Close modal overlay and clear input fields
  const closeModal = () => {
    setFormState({
      isOpen: false,
      isEditing: false,
      editId: null,
      categoryName: "",
    });
  };

  // Create or update submission records with asynchronous database integration
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formState.categoryName.trim()) return;

    try {
      if (formState.isEditing) {
        // Send PUT request to persist edited record changes
        const res = await api.put(`category/${formState.editId}`, {
          name: formState.categoryName.trim(),
        });

        if (res.data.ok) {
          await fetchCategory()
        }
      } else {
        // Send POST request to create new item entry
        const res = await api.post("category", {
          name: formState.categoryName.trim(),
        });

        if (res.data) {
          setCategory([...categories, res.data.category]);
        }
      }
      closeModal();
    } catch (e) {
      console.error(e.message);
      alert("error -> ", res.status);
    }
  };

  let filteredAndSortedCategories = [];
  // Process search query filtering and sorting logic on dataset
  if (categories && Array.isArray(categories)) {
    filteredAndSortedCategories = categories
      .filter(
        (cat) =>
          cat.category_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          cat._id?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      .sort((a, b) => {
        if (sortBy === "newest")
          return new Date(b.createdAt) - new Date(a.createdAt);
        if (sortBy === "oldest")
          return new Date(a.createdAt) - new Date(b.createdAt);
        if (sortBy === "name-asc")
          return a.category_name.localeCompare(b.category_name);
        if (sortBy === "name-desc")
          return b.category_name.localeCompare(a.category_name);
        return 0;
      });
  }

  return (
    <div className="app-page max-w-7xl mx-auto font-sans antialiased text-slate-800 relative">
      <div className="mb-7"><p className="app-eyebrow">Catalog</p><h1 className="app-title">Categories</h1><p className="app-subtitle">Organize the menu into clear groups for your team and customers.</p></div>
      {/* Upper Control Strip: Actions, Search input, and Sort drop menus */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 max-w-2xl">
          {/* Search Input Bar */}
          <input
            type="text"
            placeholder="Search category name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 transition-all shadow-sm"
          />

          {/* Sort Filter Selector Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 transition-all shadow-sm cursor-pointer"
          >
            <option value="newest">Created: Newest</option>
            <option value="oldest">Created: Oldest</option>
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
          </select>
        </div>

        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-sm transition-all active:scale-[0.98] whitespace-nowrap"
        >
          Add New Category
        </button>
      </div>

      {/* Main Categories Data Grid Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 font-bold border-b border-slate-100 text-[10px] uppercase tracking-wider">
                <th className="py-3 px-4">No</th>
                <th className="py-3">Category Name</th>
                <th className="py-3">Created By</th>
                <th className="py-3">Created At</th>
                <th className="py-3">Updated At</th>
                <th className="py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredAndSortedCategories.length > 0 ? (
                filteredAndSortedCategories.map((category, index) => (
                  <tr
                    key={category._id}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    {/* Database ID reference line */}
                    <td className="py-4 font-mono text-[11px] text-slate-400 px-4">
                      {index + 1}
                    </td>

                    {/* Core Category Name value */}
                    <td className="py-4 font-bold text-slate-900">
                      {category.category_name}
                    </td>

                    {/* Timestamps */}
                    <td className="py-4 text-slate-500">
                      {category.createdBy?.user_name || "Unknown"}
                    </td>
                    <td className="py-4 text-slate-500">
                      {formatDate(category.createdAt)}
                    </td>

                    {/* Update logs check */}
                    <td className="py-4 text-slate-500">
                      {formatDate(category.updatedAt)}
                    </td>

                    {/* Row action button triggers */}
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {/* Edit Button */}
                        <button
                          onClick={() => openEditModal(category)}
                          className="text-xs text-black hover:text-slate-950 bg-yellow-500 hover:bg-yellow-500/80 px-3 py-1.5 rounded-lg transition-all inline-flex items-center gap-1.5 focus:outline-none"
                        >
                          <svg
                            className="w-3.5 h-3.5 text-black"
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

                        {/* Delete Button */}
                        <button
                          onClick={() => onDelete(category._id)}
                          className="text-xs text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100/70 px-3 py-1.5 rounded-lg transition-all inline-flex items-center gap-1.5 focus:outline-none"
                        >
                          <svg
                            className="w-3.5 h-3.5 text-red-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="py-8 text-center font-medium text-slate-400 text-xs"
                  >
                    No categories found matching your request.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= MODAL DIALOG OVERLAY ================= */}
      {formState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Overlay background */}
          <div
            onClick={closeModal}
            className="absolute inset-0 bg-slate-900/30 backdrop-blur-xs transition-opacity"
          />

          {/* Modal Container Content card layout */}
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200/80 shadow-2xl z-10 overflow-hidden transform transition-all">
            {/* Modal Header Panel info */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {formState.isEditing
                    ? "Edit Category Details"
                    : "Create New Category"}
                </h3>
              </div>
              <button
                onClick={closeModal}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold p-1"
              >
                Close
              </button>
            </div>

            {/* Modal Form Submission input setup */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1.5">
                  Category Name
                </label>
                <input
                  type="text"
                  placeholder="Enter classification label..."
                  value={formState.categoryName}
                  onChange={(e) =>
                    setFormState({ ...formState, categoryName: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
                  autoFocus
                />
              </div>

              {/* Interaction cancel/save controllers links */}
              <div className="flex gap-2 pt-2 border-t border-slate-100 mt-6 justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-800 text-white font-bold text-xs py-2 px-5 rounded-xl transition-all"
                >
                  {formState.isEditing ? "Update" : "Create New"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Category;
