import React, { useEffect, useState } from "react";
import { useProductStore } from "../stores/useProductStore";
import { userCategoryStore } from "../stores/userCategoryStore";

function Product() {
  // Extract tracking datasets and mutation mechanics from the state context
  const {
    products,
    isLoading,
    error,
    fetchProduct,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useProductStore();
  const { categories, fetchCategory } = userCategoryStore();

  // Primary operational input management configurations state tracking
  const [formState, setFormState] = useState({
    isOpen: false,
    isEditing: false,
    editId: null,
    name: "",
    category_id: "",
    is_active: true,
    variants: [{ size: "Regular", price: "" }],
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  // Lifecycle monitoring hook syncing parameters down across runtime modifications
  useEffect(() => {
    fetchProduct();
    if (fetchCategory) {
      fetchCategory();
    }
  }, [fetchProduct, fetchCategory]);

  // Helper mapping module reading human-readable category identities from raw identifiers
  const getCategoryLabel = (category) => {
    if (!category) return "Uncategorized";

    return category.category_name || "Uncategorized";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return isNaN(date.getTime())
      ? "Invalid Date"
      : date.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
  };

  // Manage multi-part image storage uploads
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Dynamic Array Modifiers targeting local product variant sizes & price lists
  const handleVariantChange = (index, field, value) => {
    const updatedVariants = formState.variants.map((v, i) =>
      i === index
        ? {
            ...v,
            [field]:
              field === "price"
                ? value === ""
                  ? ""
                  : parseFloat(value) || 0
                : value,
          }
        : v,
    );
    setFormState({ ...formState, variants: updatedVariants });
  };

  const addVariantRow = () => {
    setFormState({
      ...formState,
      variants: [...formState.variants, { size: "", price: "" }],
    });
  };

  const removeVariantRow = (index) => {
    if (formState.variants.length === 1) return;
    setFormState({
      ...formState,
      variants: formState.variants.filter((_, i) => i !== index),
    });
  };

  // Open target dialog modal contexts setups
  const openCreateModal = () => {
    setSelectedFile(null);
    setImagePreview("");
    setFormState({
      isOpen: true,
      isEditing: false,
      editId: null,
      name: "",
      category_id: "",
      is_active: true,
      variants: [{ size: "Regular", price: "" }],
    });
  };

  const openEditModal = (product) => {
    setSelectedFile(null);
    setImagePreview(product.image_path || "");

    // Extract ID cleanly regardless of population layout strategy from server
    const catId = product.category?.category_id || "";

    setFormState({
      isOpen: true,
      isEditing: true,
      editId: product._id,
      name: product.name,
      category_id: catId,
      is_active: product.is_active,
      variants: product.variants?.length
        ? product.variants
        : [{ size: "Regular", price: "" }],
    });
  };

  const closeModal = () => {
    setFormState({ ...formState, isOpen: false });
    setSelectedFile(null);
    setImagePreview("");
  };

  // Dispatch payloads using FormData to align with Multer middleware requirements
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formState.name.trim())
      return alert("Please specify the item designation name.");

    const formData = new FormData();
    formData.append("name", formState.name.trim());
    if (formState.category_id)
      formData.append("category_id", formState.category_id);
    formData.append("is_active", formState.is_active);

    // Filter incomplete entry metrics out from our core document payload
    const activeVariants = formState.variants.filter(
      (v) => v.size && v.price !== "",
    );
    formData.append("variants", JSON.stringify(activeVariants));

    if (selectedFile) {
      formData.append("image", selectedFile);
    }

    try {
      if (formState.isEditing) {
        await updateProduct(formState.editId, formData);
      } else {
        await addProduct(formData);
      }
      closeModal();
    } catch (err) {
      alert(
        err.response?.data?.message || "Transmission execution error occurred.",
      );
    }
  };

  console.log("Render:", products);

  // Process data display lookups locally
  const parsedGridOutput = (products || [])
    .filter(
      (p) =>
        p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p._id?.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    .sort((a, b) => {
      if (sortBy === "newest")
        return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === "oldest")
        return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === "name-asc") return a.name.localeCompare(b.name);
      if (sortBy === "name-desc") return b.name.localeCompare(a.name);
      return 0;
    });

  console.log("Products:", products);
  console.log("Parsed:", parsedGridOutput);
  console.log("Loading:", isLoading);
  console.log("searchTerm =", searchTerm);
  return (
    <div className="app-page max-w-7xl mx-auto font-sans antialiased text-slate-800">
      <div className="mb-7"><p className="app-eyebrow">Catalog</p><h1 className="app-title">Products</h1><p className="app-subtitle">Manage menu items, sizes, prices, and availability.</p></div>
      {/* Upper Context Control Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 max-w-2xl">
          <input
            type="text"
            placeholder="Search product name or identity token..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 shadow-sm"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 cursor-pointer shadow-sm"
          >
            <option value="newest">Created: Newest</option>
            <option value="oldest">Created: Oldest</option>
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
          </select>
        </div>
        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-sm transition-all active:scale-[0.99]"
        >
          Add New Product
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 text-xs bg-red-50 border border-red-200 text-red-600 rounded-xl">
          {error}
        </div>
      )}

      {/* Main Grid Spreadsheet Table Data View */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 font-bold border-b border-slate-100 text-[10px] uppercase tracking-wider">
                <th className="py-3 px-4">Image Cover</th>
                <th className="py-3">Product Profile</th>
                <th className="py-3">Category Group</th>
                <th className="py-3">Variants Configuration</th>
                <th className="py-3">Visibility</th>
                <th className="py-3">Created Date</th>
                <th className="py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">
                    Syncing active inventory databases...
                  </td>
                </tr>
              ) : parsedGridOutput.length > 0 ? (
                parsedGridOutput.map((product) => (
                  <tr
                    key={product._id}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="py-4 px-4">
                      {product.image_path ? (
                        <img
                          src={product.image_path}
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded-xl border border-slate-100 shadow-xs"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-center text-[9px] text-slate-400 font-mono tracking-tighter">
                          NO IMAGE
                        </div>
                      )}
                    </td>
                    <td className="py-4">
                      <div className="font-bold text-slate-900">
                        {product.name}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {product._id}
                      </div>
                    </td>
                    <td className="py-4">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 border border-slate-200/40 rounded-md text-[11px] font-semibold">
                        {getCategoryLabel(product.category)}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex flex-wrap gap-1">
                        {product.variants?.map((v, i) => (
                          <span
                            key={v._id || i}
                            className="bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded-md text-[10px] font-mono text-slate-600"
                          >
                            {v.size}:{" "}
                            <span className="text-blue-600 font-bold">
                              ${Number(v.price).toFixed(2)}
                            </span>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${product.is_active ? "bg-green-50 text-green-700 border border-green-200" : "bg-slate-100 text-slate-500"}`}
                      >
                        {product.is_active ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="py-4 text-slate-500">
                      {formatDate(product.createdAt)}
                    </td>
                    <td className="py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(product)}
                          className="text-xs text-black bg-yellow-500 hover:bg-yellow-600 px-3 py-1.5 rounded-lg font-bold transition-all"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteProduct(product._id)}
                          className="text-xs text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg font-bold transition-all"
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
                    No active products match your criteria filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= EDIT / CREATE DIALOG FORM OVERLAY ================= */}
      {formState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={closeModal}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
          />
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl z-10 max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-sm font-bold text-slate-900">
                {formState.isEditing
                  ? "Modify Product Matrix"
                  : "Register Product Entry"}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Close
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-6 overflow-y-auto space-y-4 flex-1"
            >
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1.5">
                      Product Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Iced Latte"
                      value={formState.name}
                      onChange={(e) =>
                        setFormState({ ...formState, name: e.target.value })
                      }
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
                      required
                    />
                  </div>

                  {/* Category dropdown dynamically loaded directly from the database store */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1.5">
                      Category
                    </label>
                    <select
                      value={formState.category_id}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          category_id: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400 focus:bg-white transition-all cursor-pointer shadow-sm"
                    >
                      <option value="">Select Category Group (Optional)</option>
                      {categories &&
                        categories.map((category) => (
                          <option key={category._id} value={category._id}>
                            {category.category_name || category.name}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                {/* Cover File Upload Input Field Container */}
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1.5">
                    Media Image
                  </label>
                  <label className="border-2 border-dashed border-slate-200 hover:border-slate-400 rounded-xl flex flex-col items-center justify-center h-28 cursor-pointer overflow-hidden relative bg-slate-50/50 transition-colors">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[10px] text-slate-400 font-bold px-2 text-center">
                        Upload Image
                      </span>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Status Flag */}
              <div className="flex items-center gap-2 py-1.5">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formState.is_active}
                  onChange={(e) =>
                    setFormState({ ...formState, is_active: e.target.checked })
                  }
                  className="rounded text-blue-600 border-slate-300 w-4 h-4 cursor-pointer focus:ring-0"
                />
                <label
                  htmlFor="is_active"
                  className="text-xs font-bold text-slate-700 cursor-pointer select-none"
                >
                  Is Active
                </label>
              </div>

              {/* Dynamic Variants Settings Subform */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400">
                    Size and price
                  </label>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-800"
                  >
                    Add variant
                  </button>
                </div>

                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {formState.variants.map((variant, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Size (e.g. Medium)"
                        value={variant.size}
                        onChange={(e) =>
                          handleVariantChange(index, "size", e.target.value)
                        }
                        className="flex-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-400"
                        required
                      />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Price ($)"
                        value={variant.price}
                        onChange={(e) =>
                          handleVariantChange(index, "price", e.target.value)
                        }
                        className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-slate-400"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => removeVariantRow(index)}
                        disabled={formState.variants.length === 1}
                        className="p-1.5 text-slate-400 hover:text-red-600 disabled:opacity-20 transition-colors text-xs font-bold"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form Actions Footer Options */}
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
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-5 rounded-xl transition-all shadow-sm"
                >
                  {formState.isEditing ? "Save Change" : "Add New"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Product;
