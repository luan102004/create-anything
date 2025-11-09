import React, { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  Store,
  Plus,
  Settings,
  Clock,
  DollarSign,
  Package,
  Users,
  TrendingUp,
  Bell,
  Edit,
  Eye,
  Trash2,
  MoreVertical,
} from "lucide-react";

export default function RestaurantDashboard() {
  const { data: user, loading: userLoading } = useUser();
  const [restaurant, setRestaurant] = useState(null);
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayOrders: 0,
    todayRevenue: 0,
    pendingOrders: 0,
    totalMenuItems: 0,
  });

  useEffect(() => {
    if (user && user.role !== "restaurant") {
      window.location.href = "/";
      return;
    }

    if (user) {
      loadRestaurantData();
    }
  }, [user]);

  const loadRestaurantData = async () => {
    try {
      setLoading(true);

      // Load restaurant info, orders, and menu items
      const [restaurantRes, ordersRes, menuRes] = await Promise.all([
        fetch("/api/restaurant/profile"),
        fetch("/api/restaurant/orders"),
        fetch("/api/restaurant/menu"),
      ]);

      if (restaurantRes.ok) {
        const restaurantData = await restaurantRes.json();
        setRestaurant(restaurantData.restaurant);
      }

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        setOrders(ordersData.orders || []);
      }

      if (menuRes.ok) {
        const menuData = await menuRes.json();
        setMenuItems(menuData.items || []);
      }

      // Calculate stats
      const today = new Date().toDateString();
      const todayOrders = orders.filter(
        (order) => new Date(order.created_at).toDateString() === today,
      );
      const todayRevenue = todayOrders.reduce(
        (sum, order) => sum + parseFloat(order.total || 0),
        0,
      );
      const pendingOrders = orders.filter((order) =>
        ["pending", "confirmed", "preparing"].includes(order.status),
      );

      setStats({
        todayOrders: todayOrders.length,
        todayRevenue: todayRevenue,
        pendingOrders: pendingOrders.length,
        totalMenuItems: menuItems.length,
      });
    } catch (error) {
      console.error("Failed to load restaurant data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (userLoading || loading) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0C8657] dark:border-[#22C55E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user || user.role !== "restaurant") {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212]">
      {/* Header */}
      <header className="bg-white dark:bg-[#1E1E1E] shadow-sm border-b border-[#E4E8EE] dark:border-[#333333]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Store size={24} className="text-[#0C8657] dark:text-[#22C55E]" />
              <div>
                <h1 className="text-xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  {restaurant?.name || "Restaurant Dashboard"}
                </h1>
                <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                  Manage your restaurant
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button className="relative p-2 text-[#5D667E] dark:text-[#B0B0B0] hover:text-[#0C8657] dark:hover:text-[#22C55E] transition-colors">
                <Bell size={20} />
                {stats.pendingOrders > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#E95D5D] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {stats.pendingOrders}
                  </span>
                )}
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
                  Today's Orders
                </p>
                <p className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  {stats.todayOrders}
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
                  Today's Revenue
                </p>
                <p className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  ${stats.todayRevenue.toFixed(2)}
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
                  Pending Orders
                </p>
                <p className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  {stats.pendingOrders}
                </p>
              </div>
              <div className="w-12 h-12 bg-[#FEF2F2] dark:bg-[#E95D5D]/20 rounded-lg flex items-center justify-center">
                <Clock
                  size={24}
                  className="text-[#E95D5D] dark:text-[#EF4444]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E4E8EE] dark:border-[#333333]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0] mb-1">
                  Menu Items
                </p>
                <p className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  {stats.totalMenuItems}
                </p>
              </div>
              <div className="w-12 h-12 bg-[#E9F6F1] dark:bg-[#0C8657]/20 rounded-lg flex items-center justify-center">
                <Store
                  size={24}
                  className="text-[#0C8657] dark:text-[#22C55E]"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Orders */}
          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333]">
            <div className="p-6 border-b border-[#E4E8EE] dark:border-[#333333]">
              <h2 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF]">
                Recent Orders
              </h2>
            </div>
            <div className="p-6">
              {orders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between py-3 border-b border-[#F6F8FA] dark:border-[#262626] last:border-b-0"
                >
                  <div>
                    <p className="font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                      Order #{order.order_number}
                    </p>
                    <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                      ${order.total}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      order.status === "pending"
                        ? "bg-[#FEF2F2] text-[#E95D5D]"
                        : order.status === "confirmed"
                          ? "bg-[#EBF8FF] text-[#3B82F6]"
                          : order.status === "preparing"
                            ? "bg-[#FFF7ED] text-[#F59E0B]"
                            : "bg-[#E9F6F1] text-[#0C8657]"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333]">
            <div className="p-6 border-b border-[#E4E8EE] dark:border-[#333333]">
              <h2 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF]">
                Quick Actions
              </h2>
            </div>
            <div className="p-6 space-y-3">
              <button className="w-full flex items-center gap-3 p-3 text-left border border-[#E4E8EE] dark:border-[#333333] rounded-lg hover:bg-[#F6F8FA] dark:hover:bg-[#262626] transition-colors">
                <Plus
                  size={20}
                  className="text-[#0C8657] dark:text-[#22C55E]"
                />
                <span className="text-[#1F2739] dark:text-[#FFFFFF] font-medium">
                  Add Menu Item
                </span>
              </button>
              <button className="w-full flex items-center gap-3 p-3 text-left border border-[#E4E8EE] dark:border-[#333333] rounded-lg hover:bg-[#F6F8FA] dark:hover:bg-[#262626] transition-colors">
                <Settings
                  size={20}
                  className="text-[#0C8657] dark:text-[#22C55E]"
                />
                <span className="text-[#1F2739] dark:text-[#FFFFFF] font-medium">
                  Restaurant Settings
                </span>
              </button>
              <button className="w-full flex items-center gap-3 p-3 text-left border border-[#E4E8EE] dark:border-[#333333] rounded-lg hover:bg-[#F6F8FA] dark:hover:bg-[#262626] transition-colors">
                <TrendingUp
                  size={20}
                  className="text-[#0C8657] dark:text-[#22C55E]"
                />
                <span className="text-[#1F2739] dark:text-[#FFFFFF] font-medium">
                  View Analytics
                </span>
              </button>
              <button className="w-full flex items-center gap-3 p-3 text-left border border-[#E4E8EE] dark:border-[#333333] rounded-lg hover:bg-[#F6F8FA] dark:hover:bg-[#262626] transition-colors">
                <Users
                  size={20}
                  className="text-[#0C8657] dark:text-[#22C55E]"
                />
                <span className="text-[#1F2739] dark:text-[#FFFFFF] font-medium">
                  Manage Orders
                </span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
