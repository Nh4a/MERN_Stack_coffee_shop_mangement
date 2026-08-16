import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  CheckCircle,
  Coffee,
  ReceiptText,
  LayoutDashboard,
} from "lucide-react";
import { useProductStore } from "../stores/useProductStore";
import { userCategoryStore } from "../stores/userCategoryStore"; // 1. Import Category Store
import api from "../api/axios";

export default function POSPage() {
  const navigate = useNavigate();
  const { products, isLoading, fetchProduct } = useProductStore();
  
  // 2. Consume Category Store
  const { categories: rawCategories, fetchCategory } = userCategoryStore();

  // State management
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  // 3. Fetch products and categories on mount
  useEffect(() => {
    fetchProduct();
    fetchCategory();
  }, [fetchProduct, fetchCategory]);

  // 4. Transform raw categories from API to UI pills list
  const categoryList = useMemo(() => {
    if (!rawCategories || !Array.isArray(rawCategories)) return ["All"];

    const names = rawCategories.map(
      (cat) => cat.category_name || cat.name || cat
    );

    return ["All", ...names];
  }, [rawCategories]);

  // 5. Filter products based on search & category selection
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory =
        selectedCategory === "All" ||
        p.category?.category_name === selectedCategory ||
        p.category?.name === selectedCategory;

      const matchesSearch = p.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      return matchesCategory && matchesSearch && p.is_active;
    });
  }, [products, selectedCategory, searchQuery]);

  // Cart operations
  const addToCart = (product, variant) => {
    const cartItemId = `${product._id}-${variant._id || variant.size}`;

    setCart((prevCart) => {
      const existingItem = prevCart.find(
        (item) => item.cartItemId === cartItemId
      );
      if (existingItem) {
        return prevCart.map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prevCart,
        {
          cartItemId,
          productId: product._id,
          name: product.name,
          size: variant.size,
          price: variant.price,
          image: product.image_path,
          quantity: 1,
        },
      ];
    });
  };

  const updateQuantity = (cartItemId, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.cartItemId === cartItemId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (cartItemId) => {
    setCart((prevCart) =>
      prevCart.filter((item) => item.cartItemId !== cartItemId)
    );
  };

  // Totals Calculation
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  // Handle Checkout
  const handleCheckout = async () => {
    if (cart.length === 0) return;

    setIsSubmitting(true);
    setPaymentSuccess(false);
    setCheckoutError("");

    const payload = {
      payment_method: paymentMethod,
      order_items: cart.map((item) => ({
        product_id: item.productId,
        qty: item.quantity,
        size: item.size,
      })),
    };

    try {
      await api.post("/order", payload);
      setPaymentSuccess(true);
      setCart([]);
      setTimeout(() => setPaymentSuccess(false), 3000);
    } catch (e) {
      console.error("Error creating order:", e.response?.data || e.message);
      setCheckoutError(e.response?.data?.message || "Unable to create the order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 overflow-hidden font-sans">
      {/* LEFT SECTION: Products & Categories */}
      <div className="flex-1 flex flex-col p-6 space-y-6 overflow-hidden">
        {/* Header & Search Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                <Coffee className="text-amber-500" /> Point of Sale
              </h1>
              <p className="text-sm text-slate-400">
                Select items to build an order
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate("/dashboard")}
                className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-colors text-xs font-bold shadow-md"
              >
                <LayoutDashboard className="w-4 h-4 text-amber-500" /> Dashboard
              </button>

              <button
                onClick={() => navigate("/orders")}
                className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-colors text-xs font-bold shadow-md"
              >
                <ReceiptText className="w-4 h-4 text-amber-500" /> View Orders
              </button>
            </div>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Category Pills sourced directly from userCategoryStore */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {categoryList.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? "bg-amber-500 text-slate-950 font-bold"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto pr-2">
          {isLoading ? (
            <div className="flex justify-center items-center h-64 text-slate-400">
              Loading menu...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex justify-center items-center h-64 text-slate-500">
              No products found.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <div
                  key={product._id}
                  className="bg-slate-800 rounded-2xl border border-slate-700/60 p-4 flex flex-col justify-between hover:border-slate-600 transition-all"
                >
                  <div>
                    <div className="h-36 w-full rounded-xl bg-slate-900 overflow-hidden mb-3">
                      <img
                        src={
                          product.image_path ||
                          "https://via.placeholder.com/150"
                        }
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <h3 className="font-semibold text-white capitalize truncate">
                      {product.name}
                    </h3>
                    <p className="text-xs text-amber-500 font-medium mb-3">
                      {product.category?.category_name || product.category?.name || "General"}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs text-slate-400">Select Size:</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {product.variants?.map((v) => (
                        <button
                          key={v._id || v.size}
                          onClick={() => addToCart(product, v)}
                          className="flex flex-col items-center justify-center p-1.5 bg-slate-900/80 hover:bg-amber-500 hover:text-slate-950 rounded-lg border border-slate-700/80 transition-colors group"
                        >
                          <span className="text-xs font-bold text-slate-200 group-hover:text-slate-950">
                            {v.size}
                          </span>
                          <span className="text-[10px] text-slate-400 group-hover:text-slate-900">
                            ${v.price.toFixed(2)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT SECTION: Cart / Order Summary */}
      <div className="w-96 bg-slate-950 border-l border-slate-800 p-6 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ShoppingBag className="text-amber-500" /> Current Order
            </h2>
            <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} Items
            </span>
          </div>

          <div className="mt-4 space-y-3 max-h-[calc(100vh-420px)] overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm">
                Cart is empty. Click a variant size to add.
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-10 h-10 rounded-lg object-cover bg-slate-800"
                    />
                    <div>
                      <h4 className="text-sm font-medium text-white truncate max-w-[110px]">
                        {item.name}
                      </h4>
                      <p className="text-xs text-slate-400">
                        Size:{" "}
                        <span className="text-amber-500">{item.size}</span> | $
                        {item.price.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-slate-800 rounded-lg border border-slate-700">
                      <button
                        onClick={() => updateQuantity(item.cartItemId, -1)}
                        className="p-1 hover:text-amber-500 text-slate-400"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2 text-xs font-semibold text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.cartItemId, 1)}
                        className="p-1 hover:text-amber-500 text-slate-400"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.cartItemId)}
                      className="text-slate-500 hover:text-red-400 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 space-y-3">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>Payment Method:</span>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="bg-slate-800 text-white rounded-lg px-2 py-1 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="Cash">Cash</option>
              <option value="KHQR">KHQR</option>
            </select>
          </div>

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Tax (10%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-slate-800">
              <span>Total</span>
              <span className="text-amber-500">${total.toFixed(2)}</span>
            </div>
          </div>

          {paymentSuccess && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs p-3 rounded-xl flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4" /> Order Processed Successfully!
            </div>
          )}

          {checkoutError && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs p-3 rounded-xl text-center">
              {checkoutError}
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0 || isSubmitting}
            className="w-full py-3 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-bold rounded-xl transition-all shadow-lg shadow-amber-500/10"
          >
            {isSubmitting ? "Processing..." : `Complete Order ($${total.toFixed(2)})`}
          </button>
        </div>
      </div>
    </div>
  );
}
