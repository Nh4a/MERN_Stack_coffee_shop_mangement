import React, { useEffect, useMemo } from "react";
import { ArrowUpRight, CircleAlert, Clock3, DollarSign, PackageCheck, ReceiptText } from "lucide-react";
import { useOrderStore } from "../stores/useOrderStore";
import { useInventoryStore } from "../stores/useInventoryStore";

const total = (order) => Number(order.sub_total || 0) + Number(order.tax || 0) - Number(order.discount || 0);

export default function DashboardPage() {
  const { orders, fetchOrders, loading } = useOrderStore();
  const { inventories, fetchInventories } = useInventoryStore();
  useEffect(() => { fetchOrders(); fetchInventories(); }, [fetchOrders, fetchInventories]);

  const today = new Date().toDateString();
  const todayOrders = orders.filter((order) => new Date(order.createdAt).toDateString() === today);
  const completed = todayOrders.filter((order) => order.status === "Completed");
  const lowStock = useMemo(() => inventories.filter((item) => Number(item.total_quantity || 0) <= Number(item.reorder_level ?? 10)).length, [inventories]);
  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const stats = [
    { label: "Today’s sales", value: `$${completed.reduce((sum, order) => sum + total(order), 0).toFixed(2)}`, icon: DollarSign, color: "bg-blue-50 text-blue-600" },
    { label: "Completed orders", value: completed.length, icon: ReceiptText, color: "bg-emerald-50 text-emerald-600" },
    { label: "Preparing now", value: todayOrders.filter((order) => order.status === "Preparing").length, icon: Clock3, color: "bg-amber-50 text-amber-600" },
    { label: "Low stock items", value: lowStock, icon: CircleAlert, color: "bg-rose-50 text-rose-600" },
  ];

  return <main className="app-page">
    <div className="mb-7"><p className="app-eyebrow">Today at a glance</p><h1 className="app-title">Good to see you</h1><p className="app-subtitle">A live summary of sales, orders, and stock levels.</p></div>
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(({ label, value, icon: Icon, color }) => <div key={label} className="app-panel p-5"><div className="flex items-start justify-between"><div><p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p><p className="mt-2 text-2xl font-black text-slate-950">{value}</p></div><span className={`rounded-xl p-2.5 ${color}`}><Icon className="h-5 w-5" /></span></div></div>)}</section>
    <section className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      <div className="app-panel overflow-hidden"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-bold text-slate-900">Recent orders</h2><p className="mt-0.5 text-xs text-slate-400">Latest transactions from the register</p></div><span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">{orders.length} total</span></div><div className="divide-y divide-slate-100">{loading ? <p className="p-8 text-center text-sm text-slate-400">Loading orders…</p> : recentOrders.length ? recentOrders.map((order) => <div key={order._id} className="flex items-center justify-between gap-4 px-5 py-4"><div><p className="font-bold text-sm text-slate-800">Order #{order._id.slice(-6).toUpperCase()}</p><p className="mt-0.5 text-xs text-slate-400">{new Date(order.createdAt).toLocaleString()} · {order.sell_by?.user_name || "Cashier"}</p></div><div className="text-right"><p className="font-black text-sm text-slate-900">${total(order).toFixed(2)}</p><p className="mt-0.5 text-[11px] font-bold text-slate-500">{order.status}</p></div></div>) : <p className="p-8 text-center text-sm text-slate-400">No orders yet.</p>}</div></div>
      <div className="app-panel p-5"><div className="flex items-center gap-3"><span className="rounded-xl bg-amber-50 p-2.5 text-amber-600"><PackageCheck className="h-5 w-5" /></span><div><h2 className="font-bold text-slate-900">Inventory check</h2><p className="text-xs text-slate-400">Stock requiring attention</p></div></div><div className="mt-6 rounded-xl bg-slate-50 p-4"><p className="text-sm font-bold text-slate-800">{lowStock === 0 ? "All stock levels look good" : `${lowStock} item${lowStock === 1 ? "" : "s"} need restocking`}</p><p className="mt-1 text-xs leading-5 text-slate-500">Review inventory levels and add a batch before service is affected.</p></div><a href="/dashboard/inventory" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700">Open inventory <ArrowUpRight className="h-3.5 w-3.5" /></a></div>
    </section>
  </main>;
}
