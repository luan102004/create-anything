import React, { useState, useEffect } from "react";
import GoogleMap from "@/components/GoogleMap";
import {
  Clock,
  MapPin,
  Phone,
  CheckCircle,
  Package,
  Truck,
} from "lucide-react";

export default function TrackOrderPage({ params }) {
  const [order, setOrder] = useState(null);
  const [driver, setDriver] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (params.orderNumber) {
      fetchOrderData();
      // Set up polling for real-time updates
      const interval = setInterval(fetchOrderData, 30000); // Update every 30 seconds
      return () => clearInterval(interval);
    }
  }, [params.orderNumber]);

  const fetchOrderData = async () => {
    try {
      const response = await fetch(`/api/orders/track/${params.orderNumber}`);
      if (response.ok) {
        const data = await response.json();
        setOrder(data.order);
        setDriver(data.driver);
        setRestaurant(data.restaurant);
      } else {
        setError("Order not found");
      }
    } catch (err) {
      console.error("Failed to fetch order data:", err);
      setError("Failed to load order data");
    } finally {
      setLoading(false);
    }
  };

  const getStatusSteps = () => {
    const steps = [
      { id: "placed", label: "Order Placed", icon: CheckCircle },
      { id: "confirmed", label: "Restaurant Confirmed", icon: Package },
      { id: "preparing", label: "Preparing Food", icon: Clock },
      { id: "ready", label: "Ready for Pickup", icon: CheckCircle },
      { id: "picked_up", label: "Out for Delivery", icon: Truck },
      { id: "delivered", label: "Delivered", icon: CheckCircle },
    ];

    const statusOrder = [
      "placed",
      "confirmed",
      "preparing",
      "ready",
      "picked_up",
      "delivered",
    ];
    const currentIndex = statusOrder.indexOf(order?.status || "placed");

    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      active: index === currentIndex,
    }));
  };

  const getEstimatedTime = () => {
    if (!order) return null;

    const baseTime = 30; // 30 minutes base
    const statusTimes = {
      placed: 25,
      confirmed: 20,
      preparing: 15,
      ready: 10,
      picked_up: 5,
      delivered: 0,
    };

    return statusTimes[order.status] || baseTime;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0C8657] dark:border-[#22C55E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF] mb-4">
            Order Not Found
          </h1>
          <p className="text-[#5D667E] dark:text-[#B0B0B0] mb-6">
            We couldn't find an order with this number.
          </p>
          <a
            href="/"
            className="inline-flex items-center px-6 py-3 bg-[#0C8657] text-white rounded-lg hover:bg-[#0a6b47] transition-colors"
          >
            Back to Home
          </a>
        </div>
      </div>
    );
  }

  const statusSteps = getStatusSteps();
  const estimatedTime = getEstimatedTime();

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212]">
      {/* Header */}
      <header className="bg-white dark:bg-[#1E1E1E] shadow-sm border-b border-[#E4E8EE] dark:border-[#333333]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <MapPin
                size={24}
                className="text-[#0C8657] dark:text-[#22C55E]"
              />
              <div>
                <h1 className="text-xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  Track Order #{order.order_number}
                </h1>
                <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                  Real-time delivery tracking
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <a
                href="/"
                className="text-[#5D667E] dark:text-[#B0B0B0] hover:text-[#0C8657] dark:hover:text-[#22C55E] transition-colors"
              >
                Back to Home
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Order Status */}
          <div className="space-y-6">
            {/* Estimated Time */}
            <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E4E8EE] dark:border-[#333333]">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF]">
                  Estimated Delivery
                </h2>
                <Clock
                  size={20}
                  className="text-[#0C8657] dark:text-[#22C55E]"
                />
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-[#0C8657] dark:text-[#22C55E] mb-2">
                  {estimatedTime} min
                </p>
                <p className="text-[#5D667E] dark:text-[#B0B0B0]">
                  {order.status === "delivered"
                    ? "Delivered!"
                    : "Estimated time remaining"}
                </p>
              </div>
            </div>

            {/* Status Timeline */}
            <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E4E8EE] dark:border-[#333333]">
              <h2 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF] mb-6">
                Order Status
              </h2>
              <div className="space-y-4">
                {statusSteps.map((step, index) => {
                  const IconComponent = step.icon;
                  return (
                    <div key={step.id} className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                          step.completed
                            ? "bg-[#0C8657] border-[#0C8657] text-white"
                            : step.active
                              ? "bg-[#FFF7ED] border-[#F59E0B] text-[#F59E0B]"
                              : "bg-[#F6F8FA] border-[#E4E8EE] text-[#9DA5BC] dark:bg-[#262626] dark:border-[#333333] dark:text-[#888888]"
                        }`}
                      >
                        <IconComponent size={16} />
                      </div>
                      <div className="flex-1">
                        <p
                          className={`font-medium ${
                            step.completed || step.active
                              ? "text-[#1F2739] dark:text-[#FFFFFF]"
                              : "text-[#9DA5BC] dark:text-[#888888]"
                          }`}
                        >
                          {step.label}
                        </p>
                        {step.active && (
                          <p className="text-sm text-[#F59E0B]">
                            In progress...
                          </p>
                        )}
                      </div>
                      {index < statusSteps.length - 1 && (
                        <div
                          className={`absolute left-[24px] mt-10 w-0.5 h-6 ${
                            step.completed
                              ? "bg-[#0C8657]"
                              : "bg-[#E4E8EE] dark:bg-[#333333]"
                          }`}
                          style={{ marginLeft: "20px" }}
                        ></div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Order Details */}
            <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E4E8EE] dark:border-[#333333]">
              <h2 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF] mb-4">
                Order Details
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-[#5D667E] dark:text-[#B0B0B0]">
                    Restaurant:
                  </span>
                  <span className="font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                    {restaurant?.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5D667E] dark:text-[#B0B0B0]">
                    Total:
                  </span>
                  <span className="font-medium text-[#0C8657] dark:text-[#22C55E]">
                    ${order.total}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5D667E] dark:text-[#B0B0B0]">
                    Payment:
                  </span>
                  <span className="font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                    {order.payment_method || "Card"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5D667E] dark:text-[#B0B0B0]">
                    Delivery to:
                  </span>
                  <span className="font-medium text-[#1F2739] dark:text-[#FFFFFF] text-right max-w-[200px]">
                    {order.delivery_address}
                  </span>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            {driver && (
              <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E4E8EE] dark:border-[#333333]">
                <h2 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF] mb-4">
                  Your Driver
                </h2>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#0C8657] rounded-full flex items-center justify-center text-white font-bold">
                    {driver.name?.charAt(0).toUpperCase() || "D"}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                      {driver.name || "Driver"}
                    </p>
                    <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                      {driver.vehicle_type} • {driver.license_plate}
                    </p>
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2 bg-[#0C8657] text-white rounded-lg hover:bg-[#0a6b47] transition-colors">
                    <Phone size={16} />
                    <span>Call</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Map */}
          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333] overflow-hidden">
            <div className="p-4 border-b border-[#E4E8EE] dark:border-[#333333]">
              <h2 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF]">
                Live Tracking
              </h2>
              <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                Follow your order in real-time
              </p>
            </div>
            <GoogleMap
              center={
                order.delivery_latitude && order.delivery_longitude
                  ? {
                      lat: parseFloat(order.delivery_latitude),
                      lng: parseFloat(order.delivery_longitude),
                    }
                  : { lat: 10.7769, lng: 106.7009 }
              }
              zoom={14}
              restaurants={restaurant ? [restaurant] : []}
              drivers={driver ? [driver] : []}
              orders={[order]}
              showDrivers={true}
              showRestaurants={true}
              height="500px"
              className="w-full"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
