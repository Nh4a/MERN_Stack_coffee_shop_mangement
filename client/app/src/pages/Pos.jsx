import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProfileStore } from '../stores/useProfileStore'; 

function Pos() {
  const navigate = useNavigate();
  const { profile, fetch_profile } = useProfileStore(); 

  // Local Search Query State
  const [searchQuery, setSearchQuery] = useState("");

  // Trigger profile fetch on load if state isn't populated
  useEffect(() => {
    if (!profile) {
      fetch_profile();
    }
  }, [profile, fetch_profile]);

  // Mock array matching your MongoDB variant structure
  const [products] = useState([
    {
      _id: { $oid: "6a380d9b77dd63c1fa982397" },
      name: "Iced Latte",
      category_id: { $oid: "6a301b43a8fe9ff668c1cd74" },
      image_path: "https://res.cloudinary.com/dvea52wwc/image/upload/v1782058393/posts/ckcq3k5vceaxkhojdgey.jpg",
      public_id: "posts/ckcq3k5vceaxkhojdgey",
      variants: [
        { size: "Small", price: 1.5, _id: { $oid: "6a380d9b77dd63c1fa982398" } },
        { size: "Medium", price: 2.0, _id: { $oid: "6a380d9b77dd63c1fa982399" } },
        { size: "Large", price: 2.5, _id: { $oid: "6a380d9b77dd63c1fa98239a" } }
      ],
      is_active: true
    },
    {
      _id: { $oid: "6a380d9b77dd63c1fa982400" },
      name: "Americano",
      category_id: { $oid: "6a301b43a8fe9ff668c1cd74" },
      image_path: "",
      variants: [
        { size: "Small", price: 1.25, _id: { $oid: "6a380d9b77dd63c1fa982401" } },
        { size: "Large", price: 1.75, _id: { $oid: "6a380d9b77dd63c1fa982402" } }
      ],
      is_active: true
    },
    {
      _id: { $oid: "6a380d9b77dd63c1fa982403" },
      name: "Green Tea Latte",
      category_id: { $oid: "6a301b43a8fe9ff668c1cd75" },
      image_path: "",
      variants: [
        { size: "Medium", price: 2.25, _id: { $oid: "6a380d9b77dd63c1fa982404" } },
        { size: "Large", price: 2.75, _id: { $oid: "6a380d9b77dd63c1fa982405" } }
      ],
      is_active: true
    },
    {
      _id: { $oid: "6a380d9b77dd63c1fa982406" },
      name: "Chocolate Croissant",
      category_id: { $oid: "6a301b43a8fe9ff668c1cd76" },
      image_path: "",
      variants: [
        { size: "Regular", price: 2.50, _id: { $oid: "6a380d9b77dd63c1fa982407" } }
      ],
      is_active: true
    }
  ]);

  const categories = ["All Items", "Coffee", "Tea", "Frappe", "Bakery"];
  const [activeCategory, setActiveCategory] = useState("All Items");
  const [cart, setCart] = useState([]);

  // Filter products based on search query text match
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddToCart = (product, variant) => {
    const productId = product._id.$oid;
    const variantId = variant._id.$oid;
    const uniqueId = `${productId}-${variantId}`;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(item => item.uniqueId === uniqueId);
      if (existingIndex > -1) {
        const updatedCart = [...prevCart];
        updatedCart[existingIndex].quantity += 1;
        return updatedCart;
      } else {
        return [
          ...prevCart,
          {
            uniqueId,
            productId,
            variantId,
            name: product.name,
            size: variant.size,
            price: variant.price,
            quantity: 1
          }
        ];
      }
    });
  };

  const updateQuantity = (uniqueId, amount) => {
    setCart((prevCart) => 
      prevCart.map(item => {
        if (item.uniqueId === uniqueId) {
          const newQty = item.quantity + amount;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean)
    );
  };

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = subtotal * 0.10;
  const total = subtotal + tax;

  const displayName = profile?.user_full_name || profile?.user_name || "User";
  const cleanInitialSeed = displayName.startsWith('@') ? displayName.slice(1) : displayName;
  const userInitial = cleanInitialSeed.charAt(0).toUpperCase();

  return (
    /* MAIN ROOT: Locks full screen window height */
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 font-sans antialiased text-slate-800">
      
      {/* ================= LEFT CONSOLE CONTAINER ================= */}
      <div className="flex flex-1 flex-col h-full min-w-0 overflow-hidden">
        
        {/* TOP HEADER BAR (Fixed) */}
        <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-xs shrink-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-lg font-bold text-blue-700 select-none">
              {userInitial}
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 leading-tight">
                {displayName}
              </h4>
              <p className="text-xs font-medium text-slate-400 capitalize">
                Role : {profile?.role || "Staff"}
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 shadow-xs transition-all active:scale-[0.98]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5 text-slate-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 8.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
            </svg>
            Back Office Dashboard
          </button>
        </header>

        {/* SEARCH AND CATEGORY BAR (Fixed Filter Controls) */}
        <section className="bg-white border-b border-slate-200 px-6 py-3 space-y-3 shrink-0">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search items by product name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-400 focus:bg-white transition-all"
            />
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-150 ${
                  activeCategory === category
                    ? "bg-blue-600 text-white shadow-xs shadow-blue-500/20"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </section>

        {/* PRODUCT GRID AREA (Scrolls Smoothly) */}
        <main className="flex-1 overflow-y-auto p-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 content-start min-h-0">
          {filteredProducts.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-400 text-xs font-medium">
              No products found matching "{searchQuery}"
            </div>
          ) : (
            filteredProducts.map((product) => (
              <div 
                key={product._id.$oid}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between hover:shadow-xs transition-all"
              >
                <div>
                  {product.image_path ? (
                    <img 
                      src={product.image_path} 
                      alt={product.name} 
                      className="w-full aspect-video object-cover rounded-xl mb-3 border border-slate-100"
                    />
                  ) : (
                    <div className="w-full aspect-video bg-slate-50 rounded-xl mb-3 border border-slate-100 flex items-center justify-center text-slate-400 font-medium text-xs">
                      ☕ No Image
                    </div>
                  )}
                  <h4 className="font-bold text-slate-900 tracking-tight line-clamp-1 text-sm mb-1">{product.name}</h4>
                </div>

                <div className="mt-3 space-y-1.5">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Select Size:</p>
                  <div className="grid grid-cols-1 gap-1">
                    {product.variants.map((variant) => (
                      <button
                        key={variant._id.$oid}
                        onClick={() => handleAddToCart(product, variant)}
                        className="flex items-center justify-between w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition-all active:scale-[0.97]"
                      >
                        <span className="text-xs font-semibold text-slate-700">{variant.size}</span>
                        <span className="text-xs font-bold text-blue-600">${variant.price.toFixed(2)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </main>
      </div>

      {/* ================= RIGHT CART CONSOLE ================= */}
      <aside className="w-[380px] border-l border-slate-200 bg-white flex flex-col h-full shadow-2xl shadow-slate-200 shrink-0 min-w-0">
        
        {/* SIDEBAR HEADER (Fixed) */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Current Order</h3>
            <p className="text-[11px] text-slate-400 font-semibold">Ticket #1042 · Walk-in</p>
          </div>
          <button 
            onClick={() => setCart([])}
            className="text-[11px] font-bold bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 px-2.5 py-1.5 rounded-lg border border-slate-200/60 transition-colors"
          >
            Clear All
          </button>
        </div>

        {/* 
            CART LIST CONTAINER
            - flex-1 + min-h-0 + overflow-y-auto allows internal scrolling.
            - Using a flex column structure solves the layout bugs of <table> inside flex containers.
        */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
              <span className="text-3xl">🛒</span>
              <p className="text-xs font-medium">Cart is empty</p>
            </div>
          ) : (
            <div className="w-full flex flex-col">
              
              {/* STICKY HEADER ROW */}
              <div className="sticky top-0 bg-white border-b border-slate-200 pb-2 grid grid-cols-12 text-[11px] font-bold text-slate-400 uppercase z-10">
                <span className="col-span-6">Item</span>
                <span className="col-span-3 text-center">Qty</span>
                <span className="col-span-3 text-right">Price</span>
              </div>

              {/* SCROLLABLE ROWS */}
              <div className="divide-y divide-slate-100">
                {cart.map((item) => (
                  <div key={item.uniqueId} className="grid grid-cols-12 items-center py-2.5 hover:bg-slate-50/80 transition-colors">
                    
                    {/* ITEM DETAILS */}
                    <div className="col-span-6 pr-2">
                      <h5 className="font-semibold text-slate-900 text-xs truncate">{item.name}</h5>
                      <span className="text-[10px] font-bold text-slate-500">Size: {item.size}</span>
                    </div>

                    {/* QUANTITY CONTROLS */}
                    <div className="col-span-3 flex justify-center">
                      <div className="flex items-center justify-center gap-1 bg-slate-100 border border-slate-200 rounded-lg p-0.5">
                        <button 
                          onClick={() => updateQuantity(item.uniqueId, -1)}
                          className="w-4 h-4 rounded hover:bg-white flex items-center justify-center text-[10px] font-bold text-slate-600 transition-colors"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold w-4 text-center text-slate-800">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.uniqueId, 1)}
                          className="w-4 h-4 rounded hover:bg-white flex items-center justify-center text-[10px] font-bold text-slate-600 transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* PRICE */}
                    <div className="col-span-3 text-right font-bold text-xs text-blue-600">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>

                  </div>
                ))}
              </div>

            </div>
          )}
        </div>

        {/* BILL TOTALS SUMMARY (Fixed) */}
        <div className="border-t border-slate-200 bg-slate-50/50 p-4 space-y-2 text-xs font-medium shrink-0">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Tax (10%)</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-dashed border-slate-200">
            <span>Total Amount</span>
            <span className="text-blue-600">${total.toFixed(2)}</span>
          </div>
        </div>

        {/* PAYMENT BUTTON (Fixed) */}
        <div className="p-4 bg-white border-t border-slate-100 shrink-0">
          <button 
            disabled={cart.length === 0}
            onClick={() => alert(`Processing transaction summary worth $${total.toFixed(2)}`)}
            className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none text-white font-bold text-sm py-3 px-4 rounded-xl shadow-lg shadow-blue-600/10 transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            Proceed to Payment
          </button>
        </div>

      </aside>

    </div>
  );
}

export default Pos;