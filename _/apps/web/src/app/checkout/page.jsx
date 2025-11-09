import React, { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  ShoppingCart,
  MapPin,
  CreditCard,
  Clock,
  Phone,
  User,
  ArrowLeft,
  CheckCircle,
  Loader,
  Tag,
  Trash2,
} from "lucide-react";

export default function CheckoutPage() {
  const { data: user, loading: userLoading } = useUser();
  const [cart, setCart] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  // Form data
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card");

  // Promotion state
  const [promotionCode, setPromotionCode] = useState("");
  const [appliedPromotion, setAppliedPromotion] = useState(null);
  const [promotionLoading, setPromotionLoading] = useState(false);
  const [promotionError, setPromotionError] = useState("");

  useEffect(() => {
    if (!user && !userLoading) {
      window.location.href = "/account/signin?callbackUrl=/checkout";
      return;
    }

    if (user) {
      loadCheckoutData();
    }
  }, [user, userLoading]);

  const loadCheckoutData = async () => {
    try {
      setLoading(true);
      const urlParams = new URLSearchParams(window.location.search);
      const restaurantId = urlParams.get("restaurant_id");

      if (!restaurantId) {
        window.location.href = "/";
        return;
      }

      // Load cart from localStorage
      const savedCart = localStorage.getItem(`cart_${restaurantId}`);
      if (!savedCart) {
        window.location.href = `/restaurant/${restaurantId}`;
        return;
      }

      const cartData = JSON.parse(savedCart);
      if (cartData.length === 0) {
        window.location.href = `/restaurant/${restaurantId}`;
        return;
      }

      setCart(cartData);

      // Load restaurant data
      const restaurantRes = await fetch(`/api/restaurants/${restaurantId}`);
      if (restaurantRes.ok) {
        const restaurantData = await restaurantRes.json();
        setRestaurant(restaurantData.restaurant);
      }

      // Pre-fill user data
      if (user.phone) setCustomerPhone(user.phone);
      if (user.address) setDeliveryAddress(user.address);
    } catch (error) {
      console.error("Failed to load checkout data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getTax = () => {
    return getCartTotal() * 0.08; // 8% tax
  };

  const getDeliveryFee = () => {
    return parseFloat(restaurant?.delivery_fee || 0);
  };

  const getTotal = () => {
    return getCartTotal() + getTax() + getDeliveryFee();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!deliveryAddress || !customerPhone) {
      alert("Please fill in all required fields");
      return;
    }

    setSubmitting(true);

    try {
      // Create order
      const orderData = {
        restaurant_id: restaurant.id,
        items: cart.map((item) => ({
          menu_item_id: item.id,
          quantity: item.quantity,
          unit_price: item.price,
          total_price: item.price * item.quantity,
          special_requests: "",
        })),
        subtotal: getCartTotal(),
        delivery_fee: getDeliveryFee(),
        tax: getTax(),
        total: getTotal(),
        delivery_address: deliveryAddress,
        customer_phone: customerPhone,
        special_instructions: specialInstructions,
        payment_method: paymentMethod,
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        const result = await response.json();
        setOrderNumber(result.order.order_number);
        setOrderComplete(true);

        // Clear cart
        localStorage.removeItem(`cart_${restaurant.id}`);
      } else {
        const error = await response.json();
        alert(error.message || "Failed to place order. Please try again.");
      }
    } catch (error) {
      console.error("Order submission error:", error);
      alert("Failed to place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (userLoading || loading) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0C8657] dark:border-[#22C55E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (orderComplete) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl shadow-xl border border-[#E4E8EE] dark:border-[#333333] p-8 text-center">
            <div className="w-16 h-16 bg-[#E9F6F1] dark:bg-[#0C8657]/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle
                size={32}
                className="text-[#0C8657] dark:text-[#22C55E]"
              />
            </div>
            <h1 className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF] mb-2">
              Order Placed!
            </h1>
            <p className="text-[#5D667E] dark:text-[#B0B0B0] mb-2">
              Your order has been successfully placed.
            </p>
            <p className="text-[#0C8657] dark:text-[#22C55E] font-medium mb-6">
              Order #{orderNumber}
            </p>
            <p className="text-[#5D667E] dark:text-[#B0B0B0] text-sm mb-6">
              We'll send you updates about your order status. Estimated
              delivery: {restaurant?.delivery_time_min}-
              {restaurant?.delivery_time_max} minutes.
            </p>
            <div className="space-y-3">
              <a
                href="/orders"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#0C8657] dark:bg-[#059669] text-white rounded-lg hover:bg-[#0a6b47] dark:hover:bg-[#047857] transition-colors font-medium"
              >
                View Order Status
              </a>
              <a
                href="/"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-[#E4E8EE] dark:border-[#333333] text-[#1F2739] dark:text-[#FFFFFF] rounded-lg hover:bg-[#F6F8FA] dark:hover:bg-[#262626] transition-colors font-medium"
              >
                Continue Shopping
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212]">
      {/* Header */}
      <header className="bg-white dark:bg-[#1E1E1E] shadow-sm border-b border-[#E4E8EE] dark:border-[#333333]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => window.history.back()}
                className="p-2 hover:bg-[#F6F8FA] dark:hover:bg-[#262626] rounded-lg transition-colors"
              >
                <ArrowLeft
                  size={20}
                  className="text-[#5D667E] dark:text-[#B0B0B0]"
                />
              </button>
              <h1 className="text-xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                Checkout
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Form */}
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Delivery Information */}
              <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333] p-6">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin
                    size={20}
                    className="text-[#0C8657] dark:text-[#22C55E]"
                  />
                  <h2 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF]">
                    Delivery Address
                  </h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF] mb-2">
                      Address *
                    </label>
                    <textarea
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Enter your complete delivery address"
                      rows={3}
                      className="w-full px-3 py-2 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] placeholder-[#9DA5BC] dark:placeholder-[#888888] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF] mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Enter your phone number"
                      className="w-full px-3 py-2 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] placeholder-[#9DA5BC] dark:placeholder-[#888888] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF] mb-2">
                      Special Instructions
                    </label>
                    <textarea
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      placeholder="Any special delivery instructions (optional)"
                      rows={2}
                      className="w-full px-3 py-2 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] placeholder-[#9DA5BC] dark:placeholder-[#888888] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333] p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CreditCard
                    size={20}
                    className="text-[#0C8657] dark:text-[#22C55E]"
                  />
                  <h2 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF]">
                    Payment Method
                  </h2>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-3 border border-[#E4E8EE] dark:border-[#333333] rounded-lg cursor-pointer hover:bg-[#F6F8FA] dark:hover:bg-[#262626] transition-colors">
                    <input
                      type="radio"
                      name="payment"
                      value="card"
                      checked={paymentMethod === "card"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="text-[#0C8657] dark:text-[#22C55E]"
                    />
                    <CreditCard
                      size={20}
                      className="text-[#5D667E] dark:text-[#B0B0B0]"
                    />
                    <span className="text-[#1F2739] dark:text-[#FFFFFF] font-medium">
                      Credit/Debit Card
                    </span>
                  </label>

                  <label className="flex items-center gap-3 p-3 border border-[#E4E8EE] dark:border-[#333333] rounded-lg cursor-pointer hover:bg-[#F6F8FA] dark:hover:bg-[#262626] transition-colors">
                    <input
                      type="radio"
                      name="payment"
                      value="cash"
                      checked={paymentMethod === "cash"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="text-[#0C8657] dark:text-[#22C55E]"
                    />
                    <span className="w-5 h-5 bg-[#22C55E] rounded text-white text-xs flex items-center justify-center">
                      $
                    </span>
                    <span className="text-[#1F2739] dark:text-[#FFFFFF] font-medium">
                      Cash on Delivery
                    </span>
                  </label>
                </div>
              </div>

              {/* Place Order Button */}
              <button
                type="submit"
                disabled={submitting || !deliveryAddress || !customerPhone}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-[#0C8657] dark:bg-[#059669] text-white rounded-xl hover:bg-[#0a6b47] dark:hover:bg-[#047857] disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold text-lg"
              >
                {submitting ? (
                  <>
                    <Loader size={20} className="animate-spin" />
                    <span>Placing Order...</span>
                  </>
                ) : (
                  <>
                    <span>Place Order - ${getTotal().toFixed(2)}</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333] p-6">
                <div className="flex items-center gap-2 mb-4">
                  <ShoppingCart
                    size={20}
                    className="text-[#0C8657] dark:text-[#22C55E]"
                  />
                  <h2 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF]">
                    Order Summary
                  </h2>
                </div>

                {/* Restaurant Info */}
                {restaurant && (
                  <div className="mb-4 pb-4 border-b border-[#E4E8EE] dark:border-[#333333]">
                    <h3 className="font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                      {restaurant.name}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-[#5D667E] dark:text-[#B0B0B0] mt-1">
                      <Clock size={14} />
                      <span>
                        {restaurant.delivery_time_min}-
                        {restaurant.delivery_time_max} min
                      </span>
                    </div>
                  </div>
                )}

                {/* Cart Items */}
                <div className="space-y-3 mb-4">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center"
                    >
                      <div className="flex-1">
                        <h4 className="font-medium text-[#1F2739] dark:text-[#FFFFFF] text-sm">
                          {item.quantity}x {item.name}
                        </h4>
                        <p className="text-[#0C8657] dark:text-[#22C55E] text-sm">
                          ${item.price} each
                        </p>
                      </div>
                      <span className="font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Order Totals */}
                <div className="space-y-2 pt-4 border-t border-[#E4E8EE] dark:border-[#333333]">
                  <div className="flex justify-between">
                    <span className="text-[#5D667E] dark:text-[#B0B0B0]">
                      Subtotal
                    </span>
                    <span className="text-[#1F2739] dark:text-[#FFFFFF]">
                      ${getCartTotal().toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5D667E] dark:text-[#B0B0B0]">
                      Delivery Fee
                    </span>
                    <span className="text-[#1F2739] dark:text-[#FFFFFF]">
                      ${getDeliveryFee().toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5D667E] dark:text-[#B0B0B0]">
                      Tax
                    </span>
                    <span className="text-[#1F2739] dark:text-[#FFFFFF]">
                      ${getTax().toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E4E8EE] dark:border-[#333333]">
                    <span className="font-semibold text-[#1F2739] dark:text-[#FFFFFF]">
                      Total
                    </span>
                    <span className="font-bold text-[#0C8657] dark:text-[#22C55E] text-lg">
                      ${getTotal().toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
