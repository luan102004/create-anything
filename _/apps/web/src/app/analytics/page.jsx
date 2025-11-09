import React, { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import {
  TrendingUp,
  DollarSign,
  Package,
  Users,
  Calendar,
  Filter,
  Download,
  BarChart3,
  PieChart as PieChartIcon,
} from "lucide-react";

export default function AdvancedAnalytics() {
  const { data: user, loading: userLoading } = useUser();
  const [timeframe, setTimeframe] = useState("week");
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    revenue: [],
    orders: [],
    topItems: [],
    customerStats: [],
    hourlyOrders: [],
    summary: {
      totalRevenue: 0,
      totalOrders: 0,
      avgOrderValue: 0,
      topSellingItem: "",
      growthRate: 0,
    },
  });

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user, timeframe]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/analytics?timeframe=${timeframe}&role=${user.role}`,
      );
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      }
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const timeframeOptions = [
    { value: "day", label: "Today" },
    { value: "week", label: "This Week" },
    { value: "month", label: "This Month" },
    { value: "quarter", label: "This Quarter" },
    { value: "year", label: "This Year" },
  ];

  const COLORS = [
    "#0C8657",
    "#22C55E",
    "#3B82F6",
    "#F59E0B",
    "#E95D5D",
    "#8B5CF6",
  ];

  if (userLoading || loading) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0C8657] dark:border-[#22C55E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user || !["restaurant", "admin"].includes(user.role)) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF] mb-4">
            Access Denied
          </h1>
          <p className="text-[#5D667E] dark:text-[#B0B0B0]">
            You don't have permission to view analytics.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212]">
      {/* Header */}
      <header className="bg-white dark:bg-[#1E1E1E] shadow-sm border-b border-[#E4E8EE] dark:border-[#333333]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <BarChart3
                size={24}
                className="text-[#0C8657] dark:text-[#22C55E]"
              />
              <div>
                <h1 className="text-xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  Advanced Analytics
                </h1>
                <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                  Deep insights into your business performance
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="px-3 py-2 bg-white dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#0C8657] dark:focus:ring-[#22C55E]"
              >
                {timeframeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button className="flex items-center gap-2 px-4 py-2 bg-[#0C8657] text-white rounded-lg hover:bg-[#0a6b47] transition-colors">
                <Download size={16} />
                <span>Export</span>
              </button>
              <a
                href={user.role === "restaurant" ? "/restaurant" : "/"}
                className="text-[#5D667E] dark:text-[#B0B0B0] hover:text-[#0C8657] dark:hover:text-[#22C55E] transition-colors"
              >
                Back
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E4E8EE] dark:border-[#333333]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0] mb-1">
                  Total Revenue
                </p>
                <p className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  ${analytics.summary.totalRevenue?.toLocaleString() || "0"}
                </p>
                <p
                  className={`text-sm flex items-center gap-1 ${
                    analytics.summary.growthRate >= 0
                      ? "text-[#0C8657]"
                      : "text-[#E95D5D]"
                  }`}
                >
                  <TrendingUp size={14} />
                  {analytics.summary.growthRate || 0}% vs last period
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
                  Total Orders
                </p>
                <p className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  {analytics.summary.totalOrders?.toLocaleString() || "0"}
                </p>
                <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                  Orders processed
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
                  Avg Order Value
                </p>
                <p className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF]">
                  ${analytics.summary.avgOrderValue?.toFixed(2) || "0.00"}
                </p>
                <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                  Per order
                </p>
              </div>
              <div className="w-12 h-12 bg-[#EBF8FF] dark:bg-[#3B82F6]/20 rounded-lg flex items-center justify-center">
                <TrendingUp size={24} className="text-[#3B82F6]" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E4E8EE] dark:border-[#333333]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0] mb-1">
                  Top Selling Item
                </p>
                <p className="text-lg font-bold text-[#1F2739] dark:text-[#FFFFFF] truncate">
                  {analytics.summary.topSellingItem || "N/A"}
                </p>
                <p className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                  Best performer
                </p>
              </div>
              <div className="w-12 h-12 bg-[#FFF7ED] dark:bg-[#F59E0B]/20 rounded-lg flex items-center justify-center">
                <Package size={24} className="text-[#F59E0B]" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Revenue Chart */}
          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333] p-6">
            <h3 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF] mb-6">
              Revenue Trend
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analytics.revenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E8EE" />
                <XAxis dataKey="date" stroke="#5D667E" />
                <YAxis stroke="#5D667E" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E4E8EE",
                    borderRadius: "8px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0C8657"
                  fill="#0C8657"
                  fillOpacity={0.1}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Orders Chart */}
          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333] p-6">
            <h3 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF] mb-6">
              Order Volume
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.orders}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E8EE" />
                <XAxis dataKey="date" stroke="#5D667E" />
                <YAxis stroke="#5D667E" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E4E8EE",
                    borderRadius: "8px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="orders"
                  stroke="#22C55E"
                  strokeWidth={2}
                  dot={{ fill: "#22C55E" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Menu Items */}
          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333] p-6">
            <h3 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF] mb-6">
              Top Menu Items
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.topItems}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analytics.topItems?.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Hourly Orders */}
          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333] p-6">
            <h3 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF] mb-6">
              Orders by Hour
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.hourlyOrders}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E8EE" />
                <XAxis dataKey="hour" stroke="#5D667E" />
                <YAxis stroke="#5D667E" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E4E8EE",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="orders" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
}
