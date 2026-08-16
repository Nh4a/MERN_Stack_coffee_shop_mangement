import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Coffee,
  RefreshCw,
  ArrowLeft,
  Clock,
  CheckCircle2,
  XCircle,
  DollarSign,
} from "lucide-react";
import { useOrderStore } from "../stores/useOrderStore";

export default function OrdersPage() {
  const navigate = useNavigate();
  const {
    fetchOrders,
    updateOrderStatus,
    getPreparingOrders,
    getCompletedOrCancelledOrders,
    getTodaySalesTotal,
    loading,
    error,
  } = useOrderStore();

  useEffect(() => {
    fetchOrders();

    // Auto-refresh kitchen screen every 15 seconds
    const interval = setInterval(() => {
      fetchOrders();
    }, 15000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const preparingOrders = getPreparingOrders();
  const historyOrders = getCompletedOrCancelledOrders();
  const todaySales = getTodaySalesTotal();

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 sm:p-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-950 p-6 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-4">
            {/* Navigation Button to POS */}
            <button
              onClick={() => navigate("/pos")}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-xl border border-slate-700 transition-colors text-base font-bold shadow-md"
            >
              <ArrowLeft className="w-5 h-5 text-amber-500" /> Back to POS
            </button>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                <Coffee className="text-amber-500 w-7 h-7" /> Kitchen & Orders
              </h1>
              <p className="text-sm text-slate-400 font-medium">
                Live Kitchen Display & Order Tracking
              </p>
            </div>
          </div>

          {/* Today's Sales Box */}
          <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
            <div className="bg-slate-900 border border-slate-800 px-5 py-3 rounded-xl flex items-center gap-4">
              <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded-xl">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-400 font-extrabold">
                  Today's Sales
                </p>
                <p className="text-2xl sm:text-3xl font-black text-amber-500">
                  ${todaySales.toFixed(2)}
                </p>
              </div>
            </div>

            <button
              onClick={fetchOrders}
              className="p-3.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white rounded-xl transition-colors"
              title="Refresh Orders"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Global Error Banner */}
        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-xl text-center text-base font-semibold">
            {error}
          </div>
        )}

        {/* Main 2-Column Grid */}
        <div className="grid lg:grid-cols-2 gap-6 items-start">
          {/* LEFT COLUMN: Preparing Orders */}
          <section className="bg-slate-950 rounded-2xl border border-slate-800 p-6">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Clock className="w-6 h-6 text-amber-500" />
                <h2 className="font-extrabold text-xl sm:text-2xl text-white">Preparing</h2>
              </div>
              <span className="bg-amber-500/10 border border-amber-500/30 text-amber-400 font-extrabold px-4 py-1.5 rounded-full text-sm">
                {preparingOrders.length} Pending
              </span>
            </div>

            <div className="space-y-5 max-h-[calc(100vh-220px)] overflow-y-auto pr-2">
              {loading && preparingOrders.length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-base font-semibold animate-pulse">
                  Fetching live orders...
                </div>
              ) : preparingOrders.length === 0 ? (
                <div className="text-center py-16 text-slate-500 text-base font-medium">
                  No active orders preparing right now.
                </div>
              ) : (
                preparingOrders.map((order) => {
                  const grandTotal =
                    (order.sub_total || 0) -
                    (order.discount || 0) +
                    (order.tax || 0);

                  return (
                    <div
                      key={order._id}
                      className="border border-slate-800 bg-slate-900 rounded-2xl p-5 hover:border-slate-700 transition-all space-y-4 shadow-md"
                    >
                      {/* Top Meta info */}
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-extrabold text-white text-lg sm:text-xl tracking-wide">
                            Order #{order._id.slice(-5).toUpperCase()}
                          </h3>
                          <p className="text-sm text-slate-400 font-medium mt-1">
                            {new Date(order.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                            {" • "}
                            <span className="text-slate-200 font-semibold">
                              {order.sell_by?.user_name || "Cashier"}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold uppercase px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                            {order.payment_method}
                          </span>
                          <span className="bg-amber-500/10 text-amber-400 text-xs font-extrabold px-3 py-1 rounded-md border border-amber-500/30">
                            Preparing
                          </span>
                        </div>
                      </div>

                      {/* Items List */}
                      <div className="space-y-3 py-3 border-y border-slate-800 text-slate-200">
                        {order.order_items?.map((item) => (
                          <div
                            key={item._id || item.product_id}
                            className="flex justify-between items-center text-base"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white capitalize text-base sm:text-lg">
                                {item.product_name}
                              </span>
                              {item.size && (
                                <span className="text-xs uppercase font-black text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">
                                  {item.size}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="font-black text-amber-500 text-lg">
                                x{item.qty}
                              </span>
                              <span className="text-sm font-semibold text-slate-400">
                                (${item.line_total?.toFixed(2)})
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Card Footer Actions */}
                      <div className="flex justify-between items-end pt-1">
                        <div>
                          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">
                            Total Amount
                          </span>
                          <span className="font-black text-xl sm:text-2xl text-amber-500">
                            ${grandTotal.toFixed(2)}
                          </span>
                        </div>

                        <div className="flex gap-2.5">
                          <button
                            onClick={() =>
                              updateOrderStatus(order._id, "Cancelled")
                            }
                            className="px-4 py-2 text-sm font-bold text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-xl transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() =>
                              updateOrderStatus(order._id, "Completed")
                            }
                            className="px-5 py-2 text-sm font-extrabold text-slate-950 bg-emerald-500 hover:bg-emerald-400 rounded-xl shadow-lg shadow-emerald-500/10 transition-colors"
                          >
                            Complete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* RIGHT COLUMN: Completed & Cancelled Orders */}
          <section className="bg-slate-950 rounded-2xl border border-slate-800 p-6">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-800">
              <h2 className="font-extrabold text-xl sm:text-2xl text-white">
                Completed & Cancelled
              </h2>
              <span className="bg-slate-800 text-slate-300 font-bold px-4 py-1.5 rounded-full text-sm border border-slate-700">
                Today
              </span>
            </div>

            <div className="space-y-4 max-h-[calc(100vh-220px)] overflow-y-auto pr-2">
              {historyOrders.length === 0 ? (
                <div className="text-center py-16 text-slate-500 text-base font-medium">
                  No completed or cancelled orders today.
                </div>
              ) : (
                historyOrders.map((order) => {
                  const isCompleted = order.status === "Completed";
                  const grandTotal =
                    (order.sub_total || 0) -
                    (order.discount || 0) +
                    (order.tax || 0);

                  return (
                    <div
                      key={order._id}
                      className="border border-slate-800 bg-slate-900 rounded-2xl p-4 space-y-3 shadow-md"
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2.5">
                          <h3 className="font-extrabold text-slate-100 text-base sm:text-lg">
                            Order #{order._id.slice(-5).toUpperCase()}
                          </h3>
                          <span className="text-xs text-slate-400 font-bold">
                            ({order.payment_method})
                          </span>
                        </div>
                        <span
                          className={`text-xs font-extrabold px-3 py-1 rounded-lg flex items-center gap-1.5 ${
                            isCompleted
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                              : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                          {order.status}
                        </span>
                      </div>

                      {/* Items Brief */}
                      <div className="text-sm text-slate-300 space-y-1.5">
                        {order.order_items?.map((item) => (
                          <div
                            key={item._id || item.product_id}
                            className="flex justify-between items-center"
                          >
                            <span className="capitalize font-semibold text-base">
                              {item.product_name}{" "}
                              {item.size ? `(${item.size})` : ""}
                            </span>
                            <span className="font-extrabold text-slate-100 text-base">
                              x{item.qty}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Footer Info */}
                      <div className="flex justify-between items-center pt-2.5 border-t border-slate-800">
                        <span className="text-xs text-slate-400 font-medium">
                          {new Date(order.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          • {order.sell_by?.user_name || "Cashier"}
                        </span>
                        <span className="font-black text-base text-slate-100">
                          ${grandTotal.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
