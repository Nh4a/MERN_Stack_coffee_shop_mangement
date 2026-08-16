import React from "react";
import { useProfileStore } from "../stores/useProfileStore";
import { useNavigate, useLocation } from "react-router-dom";
import { Boxes, ChartNoAxesCombined, LayoutDashboard, Package, Settings2, Truck, Users } from "lucide-react";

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
    { name: "Overview", target: "index", path: "/dashboard/index", icon: LayoutDashboard },
    { name: "Categories", target: "category", path: "/dashboard/category", icon: Boxes },
    { name: "Products", target: "product", path: "/dashboard/product", icon: Package },
    { name: "Suppliers", target: "supplier", path: "/dashboard/supplier", icon: Truck },
    { name: "Inventory", target: "inventory", path: "/dashboard/inventory", icon: Settings2 },
    { name: "Sales", target: "sale", path: "/dashboard/sale", icon: ChartNoAxesCombined },
    { name: "Users", target: "user", path: "/dashboard/user", icon: Users },
  ];

  return (
    <aside className="w-64 shrink-0 bg-slate-950 text-slate-300 flex flex-col justify-between h-full z-20 shadow-xl select-none">
      <div>
        {/* Logo Brand Area */}
        <div className="h-16 flex items-center px-5 border-b border-slate-800 gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-sm font-black text-white">C</span>
          <div><p className="font-black text-white tracking-tight text-sm">Coffee House</p><p className="text-[10px] font-semibold tracking-wider uppercase text-slate-500">Management</p></div>
        </div>

        {/* Navigation Links Grid Block */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            // Evaluates exact structural URL match
            const isActive = currentURL === item.path;

            const Icon = item.icon;
            return (
              <button
                key={item.target}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-left transition-all duration-150 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Mini Profile Section */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/40 flex items-center gap-3">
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
