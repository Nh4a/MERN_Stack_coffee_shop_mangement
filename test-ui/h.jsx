
// import React, { useState, useMemo } from "react";
// import { useNavigate } from "react-router-dom"; // or your router hook
// import {
//   Search,
//   ShoppingBag,
//   Plus,
//   Minus,
//   Trash2,
//   CheckCircle,
//   Coffee,
//   ClipboardList,
//   QrCode,
//   Banknote,
// } from "lucide-react";
// import { useProductStore } from "../stores/useProductStore";
// import api from "../api/axios";
// import { useEffect } from "react";
// export default function POSPage() {
//   const navigate = useNavigate();
//   const { products, isLoading, fetchProduct } = useProductStore();

//   const [selectedCategory, setSelectedCategory] = useState("All");
//   const [searchQuery, setSearchQuery] = useState("");
//   const [cart, setCart] = useState([]);
//   const [paymentMethod, setPaymentMethod] = useState("Cash");
//   const [discount, setDiscount] = useState(0);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [paymentSuccess, setPaymentSuccess] = useState(false);

//   useEffect(() => {
//     const f = async () => await fetchProduct();
//     f();
//   }, [fetchProduct]);
//   // Extract categories
//   const categories = useMemo(() => {
//     const list = products.map((p) => p.category?.category_name).filter(Boolean);
//     return ["All", ...new Set(list)];
//   }, [products]);

//   // Filter products
//   const filteredProducts = useMemo(() => {
//     return products.filter((p) => {
//       const matchesCategory =
//         selectedCategory === "All" ||
//         p.category?.category_name === selectedCategory;
//       const matchesSearch = p.name
//         .toLowerCase()
//         .includes(searchQuery.toLowerCase());
//       return matchesCategory && matchesSearch && p.is_active;
//     });
//   }, [products, selectedCategory, searchQuery]);

//   // Add item to cart
//   const addToCart = (product, variant) => {
//     const cartItemId = `${product._id}-${variant._id || variant.size}`;

//     setCart((prevCart) => {
//       const existingItem = prevCart.find(
//         (item) => item.cartItemId === cartItemId,
//       );
//       if (existingItem) {
//         return prevCart.map((item) =>
//           item.cartItemId === cartItemId
//             ? { ...item, quantity: item.quantity + 1 }
//             : item,
//         );
//       }
//       return [
//         ...prevCart,
//         {
//           cartItemId,
//           product_id: product._id,
//           product_name: product.name,
//           size: variant.size,
//           unit_price: variant.price,
//           image: product.image_path,
//           quantity: 1,
//         },
//       ];
//     });
//   };

//   // Quantity updates
//   const updateQuantity = (cartItemId, delta) => {
//     setCart((prevCart) =>
//       prevCart
//         .map((item) => {
//           if (item.cartItemId === cartItemId) {
//             const newQty = item.quantity + delta;
//             return newQty > 0 ? { ...item, quantity: newQty } : null;
//           }
//           return item;
//         })
//         .filter(Boolean),
//     );
//   };

//   const removeFromCart = (cartItemId) => {
//     setCart((prevCart) =>
//       prevCart.filter((item) => item.cartItemId !== cartItemId),
//     );
//   };

//   // Total Calculation (NO TAX)
//   const subtotal = cart.reduce(
//     (sum, item) => sum + item.unit_price * item.quantity,
//     0,
//   );
//   const grandTotal = Math.max(0, subtotal - discount);

//   // Submit Order to Backend
//   const handleCheckout = async () => {
//     if (cart.length === 0 || isSubmitting) return;

//     setIsSubmitting(true);
//     try {
//       const orderPayload = {
//         payment_method: paymentMethod,
//         order_items: cart.map((item) => ({
//           product_id: item.product_id,
//           product_name: item.product_name,
//           qty: item.quantity,
//           unit_price: item.unit_price,
//           line_total: item.unit_price * item.quantity,
//           size: item.size,
//         })),
//         sub_total: subtotal,
//         tax: 0,
//         discount: Number(discount) || 0,
//         status: "Preparing",
//       };

//       await api.post("/orders", orderPayload);

//       setPaymentSuccess(true);
//       setCart([]);
//       setDiscount(0);

//       setTimeout(() => {
//         setPaymentSuccess(false);
//       }, 2500);
//     } catch (err) {
//       console.error("Order creation failed:", err);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <div className="flex h-screen bg-slate-900 text-slate-100 overflow-hidden font-sans">
//       {/* LEFT SECTION */}
//       <div className="flex-1 flex flex-col p-6 space-y-6 overflow-hidden">
//         {/* Header Bar */}
//         <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
//           <div>
//             <h1 className="text-2xl font-bold text-white flex items-center gap-2">
//               <Coffee className="text-amber-500" /> POS System
//             </h1>
//             <p className="text-sm text-slate-400">
//               Select items to place an order
//             </p>
//           </div>

//           <div className="flex items-center gap-3 w-full sm:w-auto">
//             <div className="relative flex-1 sm:w-72">
//               <Search className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
//               <input
//                 type="text"
//                 placeholder="Search menu..."
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
//               />
//             </div>

//             {/* NAVIGATE TO ORDERS BUTTON */}
//             <button
//               onClick={() => navigate("/orders")}
//               className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-amber-500 font-semibold border border-amber-500/30 rounded-xl transition-all"
//             >
//               <ClipboardList className="w-5 h-5" />
//               <span>Orders</span>
//             </button>
//           </div>
//         </div>

//         {/* Category Filter */}
//         <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
//           {categories.map((cat) => (
//             <button
//               key={cat}
//               onClick={() => setSelectedCategory(cat)}
//               className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
//                 selectedCategory === cat
//                   ? "bg-amber-500 text-slate-950 font-bold"
//                   : "bg-slate-800 text-slate-300 hover:bg-slate-700"
//               }`}
//             >
//               {cat}
//             </button>
//           ))}
//         </div>

//         {/* Products Grid */}
//         <div className="flex-1 overflow-y-auto pr-2">
//           {isLoading ? (
//             <div className="flex justify-center items-center h-64 text-slate-400">
//               Loading products...
//             </div>
//           ) : (
//             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
//               {filteredProducts.map((product) => (
//                 <div
//                   key={product._id}
//                   className="bg-slate-800 rounded-2xl border border-slate-700/60 p-4 flex flex-col justify-between"
//                 >
//                   <div>
//                     <div className="h-32 w-full rounded-xl bg-slate-900 overflow-hidden mb-3">
//                       <img
//                         src={product.image_path}
//                         alt={product.name}
//                         className="h-full w-full object-cover"
//                       />
//                     </div>
//                     <h3 className="font-semibold text-white capitalize truncate">
//                       {product.name}
//                     </h3>
//                     <p className="text-xs text-amber-500 mb-3">
//                       {product.category?.category_name || "General"}
//                     </p>
//                   </div>

//                   <div className="grid grid-cols-3 gap-1.5">
//                     {product.variants?.map((v) => (
//                       <button
//                         key={v._id || v.size}
//                         onClick={() => addToCart(product, v)}
//                         className="flex flex-col items-center justify-center p-1.5 bg-slate-900 hover:bg-amber-500 hover:text-slate-950 rounded-lg border border-slate-700/80 transition-colors group"
//                       >
//                         <span className="text-xs font-bold group-hover:text-slate-950">
//                           {v.size}
//                         </span>
//                         <span className="text-[10px] text-slate-400 group-hover:text-slate-900">
//                           ${v.price.toFixed(2)}
//                         </span>
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//       </div>

//       {/* RIGHT SIDE: CART */}
//       <div className="w-96 bg-slate-950 border-l border-slate-800 p-6 flex flex-col justify-between">
//         <div>
//           <div className="flex justify-between items-center pb-4 border-b border-slate-800">
//             <h2 className="text-lg font-bold text-white flex items-center gap-2">
//               <ShoppingBag className="text-amber-500" /> Current Order
//             </h2>
//             <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full">
//               {cart.reduce((sum, item) => sum + item.quantity, 0)} Items
//             </span>
//           </div>

//           <div className="mt-4 space-y-3 max-h-[calc(100vh-380px)] overflow-y-auto pr-1">
//             {cart.length === 0 ? (
//               <div className="text-center py-12 text-slate-500 text-sm">
//                 Cart is empty
//               </div>
//             ) : (
//               cart.map((item) => (
//                 <div
//                   key={item.cartItemId}
//                   className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex items-center justify-between"
//                 >
//                   <div>
//                     <h4 className="text-sm font-medium text-white truncate max-w-[120px]">
//                       {item.product_name}
//                     </h4>
//                     <p className="text-xs text-slate-400">
//                       Size: <span className="text-amber-500">{item.size}</span>{" "}
//                       | ${item.unit_price.toFixed(2)}
//                     </p>
//                   </div>

//                   <div className="flex items-center gap-2">
//                     <div className="flex items-center bg-slate-800 rounded-lg border border-slate-700">
//                       <button
//                         onClick={() => updateQuantity(item.cartItemId, -1)}
//                         className="p-1 text-slate-400 hover:text-amber-500"
//                       >
//                         <Minus className="w-3.5 h-3.5" />
//                       </button>
//                       <span className="px-2 text-xs font-semibold text-white">
//                         {item.quantity}
//                       </span>
//                       <button
//                         onClick={() => updateQuantity(item.cartItemId, 1)}
//                         className="p-1 text-slate-400 hover:text-amber-500"
//                       >
//                         <Plus className="w-3.5 h-3.5" />
//                       </button>
//                     </div>
//                     <button
//                       onClick={() => removeFromCart(item.cartItemId)}
//                       className="text-slate-500 hover:text-red-400 p-1"
//                     >
//                       <Trash2 className="w-4 h-4" />
//                     </button>
//                   </div>
//                 </div>
//               ))
//             )}
//           </div>
//         </div>

//         {/* PAYMENT & TOTALS */}
//         <div className="pt-4 border-t border-slate-800 space-y-3">
//           {/* Payment Method Selector */}
//           <div>
//             <label className="text-xs text-slate-400 mb-1.5 block">
//               Payment Method
//             </label>
//             <div className="grid grid-cols-2 gap-2">
//               <button
//                 type="button"
//                 onClick={() => setPaymentMethod("Cash")}
//                 className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border ${
//                   paymentMethod === "Cash"
//                     ? "bg-amber-500 text-slate-950 border-amber-500"
//                     : "bg-slate-900 text-slate-400 border-slate-800"
//                 }`}
//               >
//                 <Banknote className="w-4 h-4" /> Cash
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setPaymentMethod("KHQR")}
//                 className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border ${
//                   paymentMethod === "KHQR"
//                     ? "bg-amber-500 text-slate-950 border-amber-500"
//                     : "bg-slate-900 text-slate-400 border-slate-800"
//                 }`}
//               >
//                 <QrCode className="w-4 h-4" /> KHQR
//               </button>
//             </div>
//           </div>

//           <div className="space-y-1 text-sm">
//             <div className="flex justify-between text-slate-400">
//               <span>Subtotal</span>
//               <span>${subtotal.toFixed(2)}</span>
//             </div>
//             <div className="flex justify-between items-center text-slate-400">
//               <span>Discount</span>
//               <input
//                 type="number"
//                 min="0"
//                 value={discount}
//                 onChange={(e) =>
//                   setDiscount(Math.max(0, parseFloat(e.target.value) || 0))
//                 }
//                 className="w-16 text-right bg-slate-900 border border-slate-800 rounded px-1 text-xs text-white"
//               />
//             </div>
//             <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-slate-800">
//               <span>Total</span>
//               <span className="text-amber-500">${grandTotal.toFixed(2)}</span>
//             </div>
//           </div>

//           {paymentSuccess && (
//             <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs p-3 rounded-xl flex items-center justify-center gap-2">
//               <CheckCircle className="w-4 h-4" /> Order Sent to Kitchen!
//             </div>
//           )}

//           <button
//             onClick={handleCheckout}
//             disabled={cart.length === 0 || isSubmitting}
//             className="w-full py-3 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-bold rounded-xl transition-all"
//           >
//             {isSubmitting ? "Processing..." : `Pay $${grandTotal.toFixed(2)}`}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
