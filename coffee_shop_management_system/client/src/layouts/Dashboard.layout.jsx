import React from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useProfileStore } from "../stores/useProfileStore";
import SideBar from "../components/SideBar";
import { useEffect } from "react";
import { userCategoryStore } from "../stores/userCategoryStore";

function Dashboard() {
  const navigate = useNavigate();
  const { profile } = useProfileStore();
  const { fetchCategory } = userCategoryStore();
  // Safely grab user details
  const displayName = profile?.user_full_name || profile?.user_name || "User";
  const cleanInitialSeed = displayName.startsWith("@")
    ? displayName.slice(1)
    : displayName;
  const userInitial = cleanInitialSeed.charAt(0).toUpperCase();

  // Mock data for quick insights
  const stats = [
    {
      title: "Today's Gross Revenue",
      value: "$1,245.50",
      change: "+12.5%",
      isPositive: true,
      icon: "💰",
    },
    {
      title: "Orders Processed",
      value: "84 Tickets",
      change: "+8.2%",
      isPositive: true,
      icon: "🎫",
    },
    {
      title: "Active Categories",
      value: "5 Groups",
      change: "Stable",
      isPositive: true,
      icon: "📂",
    },
    {
      title: "Top Selling Item",
      value: "Iced Latte",
      change: "42 Sold Today",
      isPositive: true,
      icon: "☕",
    },
  ];

  useEffect(() => {
    const fetch = async () => {
      await fetchCategory();
    };
    fetch()
  }, []);

  const recentTransactions = [
    {
      id: "#1042",
      time: "11:45 AM",
      type: "Walk-in",
      total: "$18.50",
      status: "Completed",
    },
    {
      id: "#1041",
      time: "11:30 AM",
      type: "Walk-in",
      total: "$6.25",
      status: "Completed",
    },
    {
      id: "#1040",
      time: "11:15 AM",
      type: "Delivery",
      total: "$24.00",
      status: "Completed",
    },
    {
      id: "#1039",
      time: "10:50 AM",
      type: "Walk-in",
      total: "$12.75",
      status: "Refunded",
    },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-100 font-sans antialiased text-slate-800">
      {/* side bar */}
      <SideBar />

      {/* ================= MAIN CONTENT MONITOR ================= */}
      <div className="flex-1 flex flex-col overflow-hidden h-full min-h-0">
        {/* TOP INTERFACE APP BAR */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shadow-sm z-10">
          <div>
            <h1 className="text-base font-bold text-slate-900">
              Back Office Control Panel
            </h1>
            <p className="text-[11px] font-semibold text-slate-400">
              Manage products, view transactions, and track analytics.
            </p>
          </div>

          {/* Action Trigger Link back to Register UI */}
          <button
            onClick={() => navigate("/pos")}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/10 transition-all active:scale-[0.98]"
          >
            🛒 Open POS Terminal Register
          </button>
        </header>

        {/* CONTROLLER MAIN VIEWPORT CONTAINER */}
        <Outlet />
      </div>
    </div>
  );
}

export default Dashboard;
// <main className="flex-1 overflow-y-auto p-8 space-y-6">
//         {/* 1. GRID METRIC HIGHLIGHT STAT CARDS */}
//         <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
//           {stats.map((stat, idx) => (
//             <div
//               key={idx}
//               className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between"
//             >
//               <div className="space-y-1">
//                 <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
//                   {stat.title}
//                 </p>
//                 <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
//                   {stat.value}
//                 </h3>
//                 <span
//                   className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
//                     stat.isPositive
//                       ? "bg-green-50 text-green-600"
//                       : "bg-red-50 text-red-600"
//                   }`}
//                 >
//                   {stat.change}
//                 </span>
//               </div>
//               <div className="text-2xl bg-slate-50 p-3 rounded-xl border border-slate-100">
//                 {stat.icon}
//               </div>
//             </div>
//           ))}
//         </section>

//         {/* 2. TRANSACTIONS SUMMARY & QUICK ACTIONS LAYOUT LINK */}
//         <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//           {/* Left Block: Recent Transactions List Table */}
//           <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 lg:col-span-2 flex flex-col justify-between">
//             <div>
//               <div className="flex items-center justify-between pb-4 border-b border-slate-100">
//                 <h3 className="text-sm font-bold text-slate-900">
//                   Recent Live Ticket Receipts
//                 </h3>
//                 <button className="text-[11px] font-bold text-blue-600 hover:underline">
//                   View All Logs
//                 </button>
//               </div>
//               <div className="overflow-x-auto">
//                 <table className="w-full text-left mt-2 text-xs">
//                   <thead>
//                     <tr className="text-slate-400 font-bold border-b border-slate-50 text-[10px] uppercase tracking-wider">
//                       <th className="py-2.5">Ticket ID</th>
//                       <th className="py-2.5">Time Stamp</th>
//                       <th className="py-2.5">Order Path</th>
//                       <th className="py-2.5">Total Bill</th>
//                       <th className="py-2.5 text-right">Status</th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
//                     {recentTransactions.map((tx, idx) => (
//                       <tr
//                         key={idx}
//                         className="hover:bg-slate-50/60 transition-colors"
//                       >
//                         <td className="py-3 font-bold text-slate-900">
//                           {tx.id}
//                         </td>
//                         <td className="py-3 text-slate-500">{tx.time}</td>
//                         <td className="py-3">{tx.type}</td>
//                         <td className="py-3 font-bold text-blue-600">
//                           {tx.total}
//                         </td>
//                         <td className="py-3 text-right">
//                           <span
//                             className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
//                               tx.status === "Completed"
//                                 ? "bg-green-100 text-green-700"
//                                 : "bg-red-100 text-red-700"
//                             }`}
//                           >
//                             {tx.status}
//                           </span>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           </div>

//           {/* Right Block: Core Fast Operational Controls */}
//           <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex flex-col justify-between">
//             <div>
//               <h3 className="text-sm font-bold text-slate-900 pb-4 border-b border-slate-100">
//                 Quick Configuration Shortcuts
//               </h3>
//               <div className="mt-4 space-y-2">
//                 <button className="w-full py-2.5 px-4 bg-slate-50 border border-slate-200 rounded-xl text-left text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all flex items-center gap-2">
//                   ➕ Create New Drink/Food Item
//                 </button>
//                 <button className="w-full py-2.5 px-4 bg-slate-50 border border-slate-200 rounded-xl text-left text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all flex items-center gap-2">
//                   🏷️ Modify Categories Strip
//                 </button>
//                 <button className="w-full py-2.5 px-4 bg-slate-50 border border-slate-200 rounded-xl text-left text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all flex items-center gap-2">
//                   🖨️ Thermal Printer Layout Options
//                 </button>
//               </div>
//             </div>

//             <div className="mt-6 bg-slate-50 rounded-xl p-3 border border-slate-100 text-[11px] font-semibold text-slate-400 text-center">
//               System Active • Secure JWT Verification Verified
//             </div>
//           </div>
//         </section>
//       </main>
