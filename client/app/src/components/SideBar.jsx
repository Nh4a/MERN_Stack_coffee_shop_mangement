import React from "react";
import { useProfileStore } from "../stores/useProfileStore";
import { useNavigate, useLocation } from "react-router-dom";

function SideBar() {
  const navigate = useNavigate();
  const location = useLocation(); // Ensures component re-renders when path changes
  const currentURL = location.pathname;

  // Pull real-time profile data directly from global Zustand store
  const { profile } = useProfileStore();
  const displayName = profile?.user_full_name || profile?.user_name || "User";

  // Clean up leading '@' prefixes if fallback username is used for the avatar letter
  const cleanInitialSeed = displayName.startsWith("@")
    ? displayName.slice(1)
    : displayName;
  const userInitial = cleanInitialSeed.charAt(0).toUpperCase();

  // Unified navigation configuration matrix
  const navItems = [
    { name: "Dashboard", target: "index", path: "/dashboard/index" },
    { name: "Product", target: "product", path: "/dashboard/product" },
    { name: "Category", target: "category", path: "/dashboard/category" },
    { name: "Inventory", target: "inventory", path: "/dashboard/inventory" },
    { name: "Sales Reports", target: "sale", path: "/dashboard/sale" },
    { name: "Supplier", target: "supplier", path: "/dashboard/supplier" },
    { name: "User", target: "user", path: "/dashboard/user" },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between h-full z-20 shadow-xl select-none">
      <div>
        {/* Logo Brand Area */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800 gap-2">
          <span className="font-black text-white tracking-wider text-sm uppercase">
            Cafe Management
          </span>
        </div>

        {/* Navigation Links Grid Block */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            // Evaluates exact structural URL match
            const isActive = currentURL === item.path;

            return (
              <button
                key={item.target}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-left transition-all duration-150 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Mini Profile Section */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold select-none shadow-xs">
          {userInitial}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-white truncate">{displayName}</p>
          <p className="text-[10px] font-medium text-slate-500 capitalize tracking-wide">
            {profile?.user_role || "Staff"}
          </p>
        </div>
      </div>
    </aside>
  );
}

export default SideBar;
