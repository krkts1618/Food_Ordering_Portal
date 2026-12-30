import { useMemo, useState } from "react";
import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";
import { createOrder } from "../services/api";

const formatCurrency = (value) => Number(value ?? 0).toFixed(2);

const CheckoutOrders = () => {
  const { cartItems, removeFromCart, updateQuantity, clearCart } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const { subtotal, tax, deliveryFee, total } = useMemo(() => {
    const sub = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const fee = sub >= 500 ? 0 : 40;
    const tx = Number((sub * 0.05).toFixed(2));
    return {
      subtotal: formatCurrency(sub),
      tax: formatCurrency(tx),
      deliveryFee: formatCurrency(fee),
      total: formatCurrency(sub + fee + tx),
    };
  }, [cartItems]);

  const [deliveryDetails, setDeliveryDetails] = useState({
    name: "",
    phone: "",
    address: "",
    notes: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setDeliveryDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    const orderPayload = {
      items: cartItems.map((item) => ({
        foodId: item._id,
        quantity: item.quantity,
      })),
      deliveryDetails,
    };

    try {
      const createdOrder = await createOrder(orderPayload);
      setConfirmedOrder(createdOrder);
      clearCart();
    } catch (err) {
      setError(err.message || "Failed to submit order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <main className="page-container py-12 flex justify-center">
        <div className="panel w-full max-w-xl flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="badge-brand w-fit">Order Confirmed</span>
            <h1 className="section-title text-2xl">
              Thank you, {confirmedOrder.deliveryDetails?.name}!
            </h1>
            <p className="text-sm text-neutral-400">
              Order ID: <span className="text-white">{confirmedOrder._id}</span>
            </p>
            <p className="text-sm text-neutral-400">
              Status: <span className="text-brand font-semibold">{confirmedOrder.status}</span>
            </p>
          </div>

          {Array.isArray(confirmedOrder.items) && confirmedOrder.items.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-white/10 pt-4">
              <h2 className="text-sm font-semibold text-neutral-300">Items</h2>
              {confirmedOrder.items.map((item) => (
                <div
                  key={item.foodId}
                  className="flex justify-between text-sm text-neutral-300"
                >
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>
                    ${formatCurrency(item.priceAtPurchase * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-3 text-sm text-neutral-300 border-t border-white/10 pt-4">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${formatCurrency(confirmedOrder.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>${formatCurrency(confirmedOrder.tax)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span>${formatCurrency(confirmedOrder.deliveryFee)}</span>
            </div>
            <div className="divider my-1"></div>
            <div className="flex justify-between text-lg font-bold text-white">
              <span>Final Total</span>
              <span className="text-brand">
                ${formatCurrency(confirmedOrder.finalTotal)}
              </span>
            </div>
          </div>

          <Link to="/" className="btn-primary w-full py-2 rounded-2xl text-center">
            Back to Restaurants
          </Link>
        </div>
      </main>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="page-container py-12 flex justify-center">
        <div className="empty-state w-full max-w-md">
          <p className="text-lg font-bold text-white mb-4">
            Your cart is empty.
          </p>
          <Link to="/">
            <button className="btn-primary rounded-xl px-3 py-1">
              Go to Menu
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="page-container py-8">
      <h1 className="section-title mb-6">Checkout</h1>

      {error && (
        <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-4">
          {cartItems.map((item) => (
            <div className="panel flex items-center gap-4" key={item._id}>
              <img
                src={item.imageUrl}
                alt={item.name}
                className="h-20 w-20 rounded-lg object-cover"
              />
              <div className="flex-grow">
                <h3 className="font-bold text-white">{item.name}</h3>
                <p className="text-brand">${formatCurrency(item.price)}</p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="btn-icon bg-midnight-elevated"
                  onClick={() => updateQuantity(item._id, -1)}
                >
                  -
                </button>
                <span className="text-white font-medium">{item.quantity}</span>
                <button
                  type="button"
                  className="btn-icon bg-midnight-elevated"
                  onClick={() => updateQuantity(item._id, 1)}
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="btn-danger ml-4 px-3 py-1 rounded-xl"
                onClick={() => removeFromCart(item._id)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="panel">
            <h2 className="text-xl font-bold text-white mb-4">
              Delivery Details
            </h2>
            <form
              id="checkout-form"
              onSubmit={handleCheckout}
              className="flex flex-col gap-4"
            >
              <div>
                <label className="label" htmlFor="name">
                  Full Name
                </label>
                <input
                  className="input"
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={deliveryDetails.name}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <label className="label" htmlFor="phone">
                  Phone Number
                </label>
                <input
                  className="input"
                  type="tel"
                  id="phone"
                  name="phone"
                  required
                  value={deliveryDetails.phone}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <label className="label" htmlFor="address">
                  Delivery Address
                </label>
                <textarea
                  className="input"
                  id="address"
                  name="address"
                  rows="3"
                  required
                  value={deliveryDetails.address}
                  onChange={handleInputChange}
                ></textarea>
              </div>
              <div>
                <label className="label" htmlFor="notes">
                  Order Notes (Optional)
                </label>
                <input
                  className="input"
                  type="text"
                  id="notes"
                  name="notes"
                  value={deliveryDetails.notes}
                  onChange={handleInputChange}
                />
              </div>
            </form>
          </div>

          <div className="panel sticky top-24">
            <h2 className="text-xl font-bold text-white mb-2">Order Summary</h2>
            <p className="text-xs text-neutral-400 mb-5">
              Final totals are verified and calculated by the server.
            </p>
            <div className="flex flex-col gap-3 text-sm text-neutral-300 mb-6">
              <div className="flex justify-between">
                <span>Estimated Subtotal</span>
                <span>${subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Tax (5%)</span>
                <span>${tax}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Delivery Fee</span>
                <span>${deliveryFee}</span>
              </div>
              <div className="divider my-2"></div>
              <div className="flex justify-between text-lg font-bold text-white">
                <span>Estimated Total</span>
                <span className="text-brand">${total}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={isSubmitting || cartItems.length === 0}
              className="btn-primary w-full py-2 rounded-2xl"
            >
              {isSubmitting ? "Processing..." : "Confirm Order"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default CheckoutOrders;
