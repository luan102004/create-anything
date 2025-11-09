import React, { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  Truck,
  MapPin,
  Navigation,
  Clock,
  DollarSign,
  Package,
  Star,
  ToggleLeft,
  ToggleRight,
  Bell,
  Route,
  Phone,
} from "lucide-react";

export default function DriverDashboard() {
  const { data: user, loading: userLoading } = useUser();
  const [driverProfile, setDriverProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [isAvailable, setIsAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayDeliveries: 0,
    todayEarnings: 0,
    currentDelivery: null,
    rating: 5.0,
  });

  useEffect(() => {
    if (user && user.role !== "driver") {
      window.location.href = "/";
      return;
    }

    if (user) {
      loadDriverData();
    }
  }, [user]);

  const loadDriverData = async () => {
    try {
      setLoading(true);

      const [profileRes, ordersRes] = await Promise.all([
        fetch("/api/driver/profile"),
        fetch("/api/driver/orders"),
      ]);

      if (profileRes.ok) {
        const profileData = await profileRes.json();
        setDriverProfile(profileData.driver);
        setIsAvailable(profileData.driver?.is_available || false);
      }

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        setOrders(ordersData.orders || []);
      }

      // Calculate stats
      const today = new Date().toDateString();
      const todayOrders = orders.filter(
        (order) =>
          order.delivered_at &&
          new Date(order.delivered_at).toDateString() === today,
      );
      const todayEarnings = todayOrders.reduce(
        (sum, order) => sum + parseFloat(order.delivery_fee || 0),
        0,
      );
      const currentDelivery = orders.find(
        (order) =>
          ["confirmed", "prepared", "picked_up"].includes(order.status) &&
          order.driver_id === user?.id,
      );

      setStats({
        todayDeliveries: todayOrders.length,
        todayEarnings: todayEarnings,
        currentDelivery: currentDelivery || null,
        rating: driverProfile?.rating || 5.0,
      });
    } catch (error) {
      console.error("Failed to load driver data:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleAvailability = async () => {
    try {
      const response = await fetch("/api/driver/availability", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ is_available: !isAvailable }),
      });

      if (response.ok) {
        setIsAvailable(!isAvailable);
      }
    } catch (error) {
      console.error("Failed to update availability:", error);
    }
  };

  if (userLoading || loading) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0C8657] dark:border-[#22C55E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user || user.role !== "driver") {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212]">
      {/* Header */}
      <header className="bg-white dark:bg-[#1E1E1E] shadow-sm border-b border-[#E4E8EE] dark:border-[#333333]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Truck size={24} className="text-[#0C8657] dark:text-[#22C55E]" />
              <div>
                <h1 className="text-xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  Driver Dashboard
                </h1>
                <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                  Welcome back, {user.name}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Availability Toggle */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                  {isAvailable ? "Available" : "Offline"}
                </span>
                <button onClick={toggleAvailability}>
                  {isAvailable ? (
                    <ToggleRight
                      size={32}
                      className="text-[#0C8657] dark:text-[#22C55E]"
                    />
                  ) : (
                    <ToggleLeft
                      size={32}
                      className="text-[#9DA5BC] dark:text-[#888888]"
                    />
                  )}
                </button>
              </div>
              <button className="relative p-2 text-[#5D667E] dark:text-[#B0B0B0] hover:text-[#0C8657] dark:hover:text-[#22C55E] transition-colors">
                <Bell size={20} />
              </button>
              <a
                href="/account/logout"
                className="text-[#5D667E] dark:text-[#B0B0B0] hover:text-[#E95D5D] dark:hover:text-[#EF4444] transition-colors"
              >
                Sign Out
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E4E8EE] dark:border-[#333333]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0] mb-1">
                  Today's Deliveries
                </p>
                <p className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  {stats.todayDeliveries}
                </p>
              </div>
              <div className="w-12 h-12 bg-[#E9F6F1] dark:bg-[#0C8657]/20 rounded-lg flex items-center justify-center">
                <Package
                  size={24}
                  className="text-[#0C8657] dark:text-[#22C55E]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E4E8EE] dark:border-[#333333]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0] mb-1">
                  Today's Earnings
                </p>
                <p className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  ${stats.todayEarnings.toFixed(2)}
                </p>
              </div>
              <div className="w-12 h-12 bg-[#E9F6F1] dark:bg-[#0C8657]/20 rounded-lg flex items-center justify-center">
                <DollarSign
                  size={24}
                  className="text-[#0C8657] dark:text-[#22C55E]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E4E8EE] dark:border-[#333333]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0] mb-1">
                  Rating
                </p>
                <p className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  {stats.rating}
                </p>
              </div>
              <div className="w-12 h-12 bg-[#FFF7ED] dark:bg-[#F59E0B]/20 rounded-lg flex items-center justify-center">
                <Star
                  size={24}
                  className="text-[#F59E0B] dark:text-[#F59E0B] fill-current"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E4E8EE] dark:border-[#333333]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0] mb-1">
                  Status
                </p>
                <p className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  {stats.currentDelivery
                    ? "Busy"
                    : isAvailable
                      ? "Available"
                      : "Offline"}
                </p>
              </div>
              <div
                className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  stats.currentDelivery
                    ? "bg-[#FFF7ED] dark:bg-[#F59E0B]/20"
                    : isAvailable
                      ? "bg-[#E9F6F1] dark:bg-[#0C8657]/20"
                      : "bg-[#F6F8FA] dark:bg-[#333333]"
                }`}
              >
                <Truck
                  size={24}
                  className={
                    stats.currentDelivery
                      ? "text-[#F59E0B]"
                      : isAvailable
                        ? "text-[#0C8657] dark:text-[#22C55E]"
                        : "text-[#9DA5BC] dark:text-[#888888]"
                  }
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Current Delivery */}
          {stats.currentDelivery ? (
            <div className="lg:col-span-2 bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333]">
              <div className="p-6 border-b border-[#E4E8EE] dark:border-[#333333]">
                <h2 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF]">
                  Current Delivery
                </h2>
              </div>
              <div className="p-6">
                <div className="bg-[#FFF7ED] dark:bg-[#F59E0B]/20 rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-[#F59E0B] dark:text-[#F59E0B]">
                      Order #{stats.currentDelivery.order_number}
                    </h3>
                    <span className="bg-[#F59E0B] text-white px-2 py-1 rounded text-sm font-medium">
                      {stats.currentDelivery.status}
                    </span>
                  </div>
                  <p className="text-[#F59E0B] dark:text-[#F59E0B] text-lg font-medium mb-2">
                    Total: ${stats.currentDelivery.total}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-[#F59E0B] dark:text-[#F59E0B] font-medium mb-1">
                        Pickup:
                      </p>
                      <p className="text-sm text-[#F59E0B] dark:text-[#F59E0B]">
                        {stats.currentDelivery.restaurant_name || "Restaurant"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-[#F59E0B] dark:text-[#F59E0B] font-medium mb-1">
                        Delivery:
                      </p>
                      <p className="text-sm text-[#F59E0B] dark:text-[#F59E0B]">
                        {stats.currentDelivery.delivery_address}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[#0C8657] dark:bg-[#059669] text-white rounded-lg hover:bg-[#0a6b47] dark:hover:bg-[#047857] transition-colors">
                    <Navigation size={16} />
                    <span>Navigate</span>
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-[#E4E8EE] dark:border-[#333333] text-[#1F2739] dark:text-[#FFFFFF] rounded-lg hover:bg-[#F6F8FA] dark:hover:bg-[#262626] transition-colors">
                    <Phone size={16} />
                    <span>Call Customer</span>
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[#0C8657] dark:bg-[#059669] text-white rounded-lg hover:bg-[#0a6b47] dark:hover:bg-[#047857] transition-colors">
                    <Package size={16} />
                    <span>Mark Delivered</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Available Orders */}
              <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333]">
                <div className="p-6 border-b border-[#E4E8EE] dark:border-[#333333]">
                  <h2 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF]">
                    Available Orders
                  </h2>
                </div>
                <div className="p-6">
                  {isAvailable ? (
                    orders.filter((order) => order.status === "prepared")
                      .length > 0 ? (
                      orders
                        .filter((order) => order.status === "prepared")
                        .slice(0, 3)
                        .map((order) => (
                          <div
                            key={order.id}
                            className="border border-[#E4E8EE] dark:border-[#333333] rounded-lg p-4 mb-3 last:mb-0"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                                Order #{order.order_number}
                              </h3>
                              <span className="text-[#0C8657] dark:text-[#22C55E] font-medium">
                                ${order.delivery_fee}
                              </span>
                            </div>
                            <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0] mb-3">
                              {order.delivery_address}
                            </p>
                            <button className="w-full px-4 py-2 bg-[#0C8657] dark:bg-[#059669] text-white rounded-lg hover:bg-[#0a6b47] dark:hover:bg-[#047857] transition-colors text-sm font-medium">
                              Accept Order
                            </button>
                          </div>
                        ))
                    ) : (
                      <div className="text-center py-8">
                        <Package
                          size={48}
                          className="text-[#9DA5BC] dark:text-[#888888] mx-auto mb-4"
                        />
                        <h3 className="text-lg font-medium text-[#1F2739] dark:text-[#FFFFFF] mb-2">
                          No orders available
                        </h3>
                        <p className="text-[#5D667E] dark:text-[#B0B0B0]">
                          Orders will appear here when restaurants prepare them
                        </p>
                      </div>
                    )
                  ) : (
                    <div className="text-center py-8">
                      <Truck
                        size={48}
                        className="text-[#9DA5BC] dark:text-[#888888] mx-auto mb-4"
                      />
                      <h3 className="text-lg font-medium text-[#1F2739] dark:text-[#FFFFFF] mb-2">
                        You're offline
                      </h3>
                      <p className="text-[#5D667E] dark:text-[#B0B0B0] mb-4">
                        Toggle your availability to start receiving orders
                      </p>
                      <button
                        onClick={toggleAvailability}
                        className="px-4 py-2 bg-[#0C8657] dark:bg-[#059669] text-white rounded-lg hover:bg-[#0a6b47] dark:hover:bg-[#047857] transition-colors font-medium"
                      >
                        Go Online
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Deliveries */}
              <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333]">
                <div className="p-6 border-b border-[#E4E8EE] dark:border-[#333333]">
                  <h2 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF]">
                    Recent Deliveries
                  </h2>
                </div>
                <div className="p-6">
                  {orders
                    .filter((order) => order.delivered_at)
                    .slice(0, 5)
                    .map((order) => (
                      <div
                        key={order.id}
                        className="flex items-center justify-between py-3 border-b border-[#F6F8FA] dark:border-[#262626] last:border-b-0"
                      >
                        <div>
                          <p className="font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                            Order #{order.order_number}
                          </p>
                          <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                            {new Date(order.delivered_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-[#0C8657] dark:text-[#22C55E]">
                            +${order.delivery_fee}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
