import React, { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  Menu,
  Search,
  Bell,
  ShoppingCart,
  MapPin,
  Clock,
  Star,
  Filter,
  User,
  LogOut,
  Plus,
  Truck,
  Store,
  ChevronDown,
  Phone,
  Navigation,
} from "lucide-react";

export default function HomePage() {
  const { data: user, loading: userLoading } = useUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("");
  const [cartItems, setCartItems] = useState(0);

  useEffect(() => {
    // Load restaurants
    const loadRestaurants = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/restaurants");
        if (response.ok) {
          const data = await response.json();
          setRestaurants(data.restaurants || []);
        }
      } catch (error) {
        console.error("Failed to load restaurants:", error);
      } finally {
        setLoading(false);
      }
    };

    loadRestaurants();
  }, []);

  // Redirect based on user role
  useEffect(() => {
    if (user && user.role) {
      if (user.role === "restaurant") {
        window.location.href = "/restaurant";
      } else if (user.role === "driver") {
        window.location.href = "/driver";
      }
    }
  }, [user]);

  const filteredRestaurants = restaurants.filter((restaurant) => {
    const matchesSearch = restaurant.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCuisine = selectedCuisine
      ? restaurant.cuisine_type === selectedCuisine
      : true;
    return matchesSearch && matchesCuisine;
  });

  const cuisineTypes = [
    ...new Set(restaurants.map((r) => r.cuisine_type).filter(Boolean)),
  ];

  if (userLoading || loading) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0C8657] dark:border-[#22C55E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212]">
      {/* Header */}
      <header className="bg-white dark:bg-[#1E1E1E] shadow-sm border-b border-[#E4E8EE] dark:border-[#333333] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-[#0C8657] dark:text-[#22C55E]">
                  FoodDelivery
                </h1>
              </div>
            </div>

            {/* Search Bar */}
            <div className="flex-1 max-w-lg mx-8">
              <div className="relative">
                <Search
                  size={20}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#9DA5BC] dark:text-[#888888]"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search restaurants..."
                  className="w-full pl-10 pr-4 py-2 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] placeholder-[#9DA5BC] dark:placeholder-[#888888] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                />
              </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-4">
              {/* Location */}
              <div className="hidden md:flex items-center gap-2 text-[#5D667E] dark:text-[#B0B0B0]">
                <MapPin size={16} />
                <span className="text-sm">Deliver to your location</span>
              </div>

              {/* Cart */}
              <button className="relative p-2 text-[#5D667E] dark:text-[#B0B0B0] hover:text-[#0C8657] dark:hover:text-[#22C55E] transition-colors">
                <ShoppingCart size={24} />
                {cartItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#0C8657] dark:bg-[#22C55E] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartItems}
                  </span>
                )}
              </button>

              {/* User Menu */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-[#F6F8FA] dark:hover:bg-[#262626] transition-colors"
                  >
                    <div className="w-8 h-8 bg-[#0C8657] dark:bg-[#22C55E] rounded-full flex items-center justify-center">
                      <User size={16} className="text-white" />
                    </div>
                    <span className="hidden md:block text-[#1F2739] dark:text-[#FFFFFF] font-medium">
                      {user.name || "User"}
                    </span>
                    <ChevronDown
                      size={16}
                      className="text-[#9DA5BC] dark:text-[#888888]"
                    />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#1E1E1E] rounded-lg shadow-lg border border-[#E4E8EE] dark:border-[#333333] py-1 z-50">
                      <div className="px-4 py-2 border-b border-[#E4E8EE] dark:border-[#333333]">
                        <div className="text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                          {user.name}
                        </div>
                        <div className="text-xs text-[#5D667E] dark:text-[#B0B0B0]">
                          {user.email}
                        </div>
                      </div>
                      <a
                        href="/orders"
                        className="flex items-center gap-2 px-4 py-2 text-[#5D667E] dark:text-[#B0B0B0] hover:bg-[#F6F8FA] dark:hover:bg-[#262626] transition-colors"
                      >
                        <Clock size={16} />
                        <span>Order History</span>
                      </a>
                      <a
                        href="/account/logout"
                        className="flex items-center gap-2 px-4 py-2 text-[#E95D5D] dark:text-[#EF4444] hover:bg-[#FEF2F2] dark:hover:bg-[#EF4444]/20 transition-colors"
                      >
                        <LogOut size={16} />
                        <span>Sign Out</span>
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <a
                    href="/account/signin"
                    className="text-[#5D667E] dark:text-[#B0B0B0] hover:text-[#0C8657] dark:hover:text-[#22C55E] font-medium transition-colors"
                  >
                    Sign In
                  </a>
                  <a
                    href="/account/signup"
                    className="px-4 py-2 bg-[#0C8657] dark:bg-[#059669] text-white rounded-lg hover:bg-[#0a6b47] dark:hover:bg-[#047857] transition-colors font-medium"
                  >
                    Sign Up
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-[#0C8657] to-[#22C55E] rounded-2xl p-8 mb-8 text-white">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Delicious food delivered to your doorstep
            </h1>
            <p className="text-lg opacity-90 mb-6">
              Order from your favorite restaurants and get fresh, hot food
              delivered fast.
            </p>
            {!user && (
              <a
                href="/account/signup"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#0C8657] rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Get Started
                <Plus size={16} />
              </a>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-[#5D667E] dark:text-[#B0B0B0]" />
            <span className="text-[#5D667E] dark:text-[#B0B0B0] font-medium">
              Filter by:
            </span>
          </div>
          <select
            value={selectedCuisine}
            onChange={(e) => setSelectedCuisine(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-[#1E1E1E] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20"
          >
            <option value="">All Cuisines</option>
            {cuisineTypes.map((cuisine) => (
              <option key={cuisine} value={cuisine}>
                {cuisine}
              </option>
            ))}
          </select>
        </div>

        {/* Restaurants Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRestaurants.map((restaurant) => (
            <div
              key={restaurant.id}
              className="bg-white dark:bg-[#1E1E1E] rounded-xl shadow-sm border border-[#E4E8EE] dark:border-[#333333] overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="aspect-video bg-gradient-to-br from-[#F6F8FA] to-[#E4E8EE] dark:from-[#262626] dark:to-[#333333] flex items-center justify-center">
                <Store
                  size={48}
                  className="text-[#9DA5BC] dark:text-[#888888]"
                />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-[#1F2739] dark:text-[#FFFFFF] text-lg">
                    {restaurant.name}
                  </h3>
                  <div className="flex items-center gap-1 bg-[#E9F6F1] dark:bg-[#0C8657]/20 px-2 py-1 rounded">
                    <Star
                      size={14}
                      className="text-[#0C8657] dark:text-[#22C55E] fill-current"
                    />
                    <span className="text-sm font-medium text-[#0C8657] dark:text-[#22C55E]">
                      {restaurant.rating || "4.5"}
                    </span>
                  </div>
                </div>
                <p className="text-[#5D667E] dark:text-[#B0B0B0] text-sm mb-3">
                  {restaurant.description || restaurant.cuisine_type}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 text-[#5D667E] dark:text-[#B0B0B0]">
                      <Clock size={14} />
                      <span>
                        {restaurant.delivery_time_min}-
                        {restaurant.delivery_time_max} min
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[#5D667E] dark:text-[#B0B0B0]">
                      <Truck size={14} />
                      <span>${restaurant.delivery_fee}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredRestaurants.length === 0 && !loading && (
          <div className="text-center py-12">
            <Store
              size={48}
              className="text-[#9DA5BC] dark:text-[#888888] mx-auto mb-4"
            />
            <h3 className="text-lg font-medium text-[#1F2739] dark:text-[#FFFFFF] mb-2">
              No restaurants found
            </h3>
            <p className="text-[#5D667E] dark:text-[#B0B0B0]">
              Try adjusting your search or filters
            </p>
          </div>
        )}
      </main>

      {/* Click outside to close user menu */}
      {userMenuOpen && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => setUserMenuOpen(false)}
        />
      )}
    </div>
  );
}
