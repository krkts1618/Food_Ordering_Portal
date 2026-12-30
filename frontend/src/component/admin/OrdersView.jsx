import { useState } from "react";
import { updateOrderStatus, cancelOrder } from "../../services/api";

const formatCurrency = (value) => Number(value ?? 0).toFixed(2);

const STATUS_BADGE_CLASSES = {
  Placed: "bg-blue-500/15 text-blue-400",
  Preparing: "bg-amber-500/15 text-amber-400",
  Ready: "bg-purple-500/15 text-purple-400",
  Delivered: "bg-green-500/15 text-green-400",
  Cancelled: "bg-red-500/15 text-red-400",
};

const OrdersView = ({ orders, setOrders }) => {
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const handleStatusChange = async (orderId, newStatus) => {
    setError("");
    setUpdatingId(orderId);
    try {
      const updatedOrder = await updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? updatedOrder : o)),
      );
    } catch (err) {
      setError(err.message || "Error updating order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Cancel this order?")) return;
    setError("");
    setUpdatingId(orderId);
    try {
      const updatedOrder = await cancelOrder(orderId);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? updatedOrder : o)),
      );
    } catch (err) {
      setError(err.message || "Error cancelling order.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (orders.length === 0) {
    return <div className="empty-state">No live orders at the moment.</div>;
  }

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {orders.map((order) => {
        const isBusy = updatingId === order._id;

        return (
          <div
            key={order._id}
            className="panel flex flex-col gap-4 p-5 border border-white/10 rounded-xl bg-midnight-card"
          >
            <div className="flex flex-col md:flex-row justify-between items-start gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-neutral-400 text-xs">
                    Order #{order._id}
                  </span>
                  <span
                    className={`badge ${
                      STATUS_BADGE_CLASSES[order.status] || ""
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white">
                  {order.restaurantId?.name || "Unknown Restaurant"}
                </h3>
                <p className="text-sm text-neutral-300">
                  {order.deliveryDetails?.name || "Guest"}
                  {order.deliveryDetails?.phone
                    ? ` • ${order.deliveryDetails.phone}`
                    : ""}
                </p>
                <p className="text-sm text-neutral-400">
                  {order.deliveryDetails?.address}
                </p>
                {order.deliveryDetails?.notes && (
                  <p className="text-xs text-neutral-500 italic">
                    Note: {order.deliveryDetails.notes}
                  </p>
                )}
              </div>

              <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
                <span className="text-xl font-bold text-brand">
                  ${formatCurrency(order.finalTotal)}
                </span>
                <span className="text-xs text-neutral-400">
                  Sub ${formatCurrency(order.subtotal)} • Tax $
                  {formatCurrency(order.tax)} • Del $
                  {formatCurrency(order.deliveryFee)}
                </span>

                <div className="flex flex-wrap gap-2">
                  {order.status === "Placed" && (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        className="btn btn-primary py-2 text-sm"
                        onClick={() =>
                          handleStatusChange(order._id, "Preparing")
                        }
                      >
                        Start Preparing
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        className="btn btn-danger py-2 text-sm"
                        onClick={() => handleCancelOrder(order._id)}
                      >
                        Cancel Order
                      </button>
                    </>
                  )}

                  {order.status === "Preparing" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      className="btn btn-primary py-2 text-sm"
                      onClick={() => handleStatusChange(order._id, "Ready")}
                    >
                      Mark Ready
                    </button>
                  )}

                  {order.status === "Ready" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      className="btn btn-primary py-2 text-sm"
                      onClick={() => handleStatusChange(order._id, "Delivered")}
                    >
                      Mark Delivered
                    </button>
                  )}
                </div>
              </div>
            </div>

            {Array.isArray(order.items) && order.items.length > 0 && (
              <div className="border-t border-white/10 pt-3 flex flex-col gap-2">
                {order.items.map((item, idx) => (
                  <div
                    key={`${item.foodId}-${idx}`}
                    className="flex justify-between text-sm text-neutral-300"
                  >
                    <span>
                      {item.name} × {item.quantity}{" "}
                      <span className="text-neutral-500">
                        (${formatCurrency(item.priceAtPurchase)} each)
                      </span>
                    </span>
                    <span>
                      ${formatCurrency(item.priceAtPurchase * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default OrdersView;
