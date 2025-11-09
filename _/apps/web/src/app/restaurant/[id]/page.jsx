import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import useUser from "@/utils/useUser";
import {
  Store,
  Star,
  Clock,
  MapPin,
  Phone,
  Plus,
  Minus,
  ShoppingCart,
  Filter,
  Search,
  Leaf,
  Flame,
  DollarSign,
} from "lucide-react";

export default function RestaurantPage() {
  const params = useParams();
  const restaurantId = params.id;
  const { data: user } = useUser();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    loadRestaurantData();
    loadCart();
  }, [restaurantId]);

  const loadRestaurantData = async () => {
    try {
      setLoading(true);
      const [restaurantRes, menuRes] = await Promise.all([
        fetch(`/api/restaurants/${restaurantId}`),
        fetch(`/api/restaurants/${restaurantId}/menu`),
      ]);

      if (restaurantRes.ok) {
        const restaurantData = await restaurantRes.json();
        setRestaurant(restaurantData.restaurant);
      }

      if (menuRes.ok) {
        const menuData = await menuRes.json();
        setMenuItems(menuData.items || []);
        setCategories(menuData.categories || []);
      }
    } catch (error) {
      console.error("Failed to load restaurant data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadCart = () => {
    if (typeof window !== "undefined") {
      const savedCart = localStorage.getItem(`cart_${restaurantId}`);
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
    }
  };

  const saveCart = (newCart) => {
    setCart(newCart);
    if (typeof window !== "undefined") {
      localStorage.setItem(`cart_${restaurantId}`, JSON.stringify(newCart));
    }
  };

  const addToCart = (item) => {
    const existingItem = cart.find((cartItem) => cartItem.id === item.id);
    if (existingItem) {
      const newCart = cart.map((cartItem) =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem,
      );
      saveCart(newCart);
    } else {
      const newCart = [...cart, { ...item, quantity: 1 }];
      saveCart(newCart);
    }
  };

  const updateCartQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      const newCart = cart.filter((item) => item.id !== itemId);
      saveCart(newCart);
    } else {
      const newCart = cart.map((item) =>
        item.id === itemId ? { ...item, quantity } : item,
      );
      saveCart(newCart);
    }
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getCartItemCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  const filteredMenuItems = menuItems.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory
      ? item.category_id === selectedCategory
      : true;
    return matchesSearch && matchesCategory && item.is_available;
  });

  const handleCheckout = () => {
    if (!user) {
      window.location.href = "/account/signin";
      return;
    }
    window.location.href = `/checkout?restaurant_id=${restaurantId}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0C8657] dark:border-[#22C55E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="text-center">
          <Store
            size={48}
            className="text-[#9DA5BC] dark:text-[#888888] mx-auto mb-4"
          />
          <h1 className="text-xl font-semibold text-[#1F2739] dark:text-[#FFFFFF] mb-2">
            Restaurant not found
          </h1>
          <p className="text-[#5D667E] dark:text-[#B0B0B0]">
            The restaurant you're looking for doesn't exist.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212]">
      {/* Restaurant Header */}
      <div className="bg-white dark:bg-[#1E1E1E] border-b border-[#E4E8EE] dark:border-[#333333]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="aspect-video md:w-1/3 bg-gradient-to-br from-[#F6F8FA] to-[#E4E8EE] dark:from-[#262626] dark:to-[#333333] rounded-xl flex items-center justify-center">
              <Store size={64} className="text-[#9DA5BC] dark:text-[#888888]" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-[#1F2739] dark:text-[#FFFFFF] mb-2">
                {restaurant.name}
              </h1>
              <p className="text-[#5D667E] dark:text-[#B0B0B0] mb-4">
                {restaurant.description}
              </p>

              <div className="flex flex-wrap gap-4 mb-4">
                <div className="flex items-center gap-1">
                  <Star size={16} className="text-[#F59E0B] fill-current" />
                  <span className="text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                    {restaurant.rating || 4.5} ({restaurant.review_count || 0}{" "}
                    reviews)
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock
                    size={16}
                    className="text-[#5D667E] dark:text-[#B0B0B0]"
                  />
                  <span className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                    {restaurant.delivery_time_min}-
                    {restaurant.delivery_time_max} min
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <DollarSign
                    size={16}
                    className="text-[#5D667E] dark:text-[#B0B0B0]"
                  />
                  <span className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                    ${restaurant.delivery_fee} delivery
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <MapPin
                  size={16}
                  className="text-[#5D667E] dark:text-[#B0B0B0]"
                />
                <span className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                  {restaurant.address}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Menu Section */}
          <div className="lg:col-span-3">
            {/* Search and Filters */}
            <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333] p-6 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#9DA5BC] dark:text-[#888888]"
                  />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search menu items..."
                    className="w-full pl-10 pr-4 py-2 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] placeholder-[#9DA5BC] dark:placeholder-[#888888] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3 py-2 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20"
                >
                  <option value="">All Categories</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Menu Items */}
            <div className="space-y-4">
              {filteredMenuItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333] p-6 hover:shadow-sm transition-shadow"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF]">
                          {item.name}
                        </h3>
                        <div className="flex items-center gap-1">
                          {item.is_vegetarian && (
                            <Leaf size={16} className="text-[#22C55E]" />
                          )}
                          {item.is_spicy && (
                            <Flame size={16} className="text-[#EF4444]" />
                          )}
                        </div>
                      </div>
                      <p className="text-[#5D667E] dark:text-[#B0B0B0] text-sm mb-3">
                        {item.description}
                      </p>
                      <div className="flex items-center gap-4">
                        <span className="text-lg font-bold text-[#0C8657] dark:text-[#22C55E]">
                          ${item.price}
                        </span>
                        <span className="text-sm text-[#5D667E] dark:text-[#B0B0B0]">
                          {item.preparation_time} min
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      {cart.find((cartItem) => cartItem.id === item.id) ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              updateCartQuantity(
                                item.id,
                                cart.find((cartItem) => cartItem.id === item.id)
                                  .quantity - 1,
                              )
                            }
                            className="w-8 h-8 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-full flex items-center justify-center hover:bg-[#ECEFF4] dark:hover:bg-[#333333] transition-colors"
                          >
                            <Minus
                              size={16}
                              className="text-[#5D667E] dark:text-[#B0B0B0]"
                            />
                          </button>
                          <span className="w-8 text-center font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                            {
                              cart.find((cartItem) => cartItem.id === item.id)
                                .quantity
                            }
                          </span>
                          <button
                            onClick={() =>
                              updateCartQuantity(
                                item.id,
                                cart.find((cartItem) => cartItem.id === item.id)
                                  .quantity + 1,
                              )
                            }
                            className="w-8 h-8 bg-[#0C8657] dark:bg-[#22C55E] rounded-full flex items-center justify-center hover:bg-[#0a6b47] dark:hover:bg-[#16A34A] transition-colors"
                          >
                            <Plus size={16} className="text-white" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addToCart(item)}
                          className="flex items-center gap-2 px-4 py-2 bg-[#0C8657] dark:bg-[#22C55E] text-white rounded-lg hover:bg-[#0a6b47] dark:hover:bg-[#16A34A] transition-colors"
                        >
                          <Plus size={16} />
                          <span>Add</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {filteredMenuItems.length === 0 && (
                <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333] p-12 text-center">
                  <Store
                    size={48}
                    className="text-[#9DA5BC] dark:text-[#888888] mx-auto mb-4"
                  />
                  <h3 className="text-lg font-medium text-[#1F2739] dark:text-[#FFFFFF] mb-2">
                    No menu items found
                  </h3>
                  <p className="text-[#5D667E] dark:text-[#B0B0B0]">
                    Try adjusting your search or filters
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Cart Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E4E8EE] dark:border-[#333333] p-6">
                <div className="flex items-center gap-2 mb-4">
                  <ShoppingCart
                    size={20}
                    className="text-[#0C8657] dark:text-[#22C55E]"
                  />
                  <h2 className="text-lg font-semibold text-[#1F2739] dark:text-[#FFFFFF]">
                    Your Order
                  </h2>
                  <span className="bg-[#0C8657] dark:bg-[#22C55E] text-white text-sm rounded-full w-6 h-6 flex items-center justify-center">
                    {getCartItemCount()}
                  </span>
                </div>

                {cart.length > 0 ? (
                  <>
                    <div className="space-y-3 mb-4">
                      {cart.map((item) => (
                        <div
                          key={item.id}
                          className="flex justify-between items-center"
                        >
                          <div className="flex-1">
                            <h4 className="font-medium text-[#1F2739] dark:text-[#FFFFFF] text-sm">
                              {item.name}
                            </h4>
                            <p className="text-[#0C8657] dark:text-[#22C55E] text-sm">
                              ${item.price} x {item.quantity}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() =>
                                updateCartQuantity(item.id, item.quantity - 1)
                              }
                              className="w-6 h-6 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-full flex items-center justify-center"
                            >
                              <Minus
                                size={12}
                                className="text-[#5D667E] dark:text-[#B0B0B0]"
                              />
                            </button>
                            <span className="w-6 text-center text-sm text-[#1F2739] dark:text-[#FFFFFF]">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateCartQuantity(item.id, item.quantity + 1)
                              }
                              className="w-6 h-6 bg-[#0C8657] dark:bg-[#22C55E] rounded-full flex items-center justify-center"
                            >
                              <Plus size={12} className="text-white" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-[#E4E8EE] dark:border-[#333333] pt-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[#5D667E] dark:text-[#B0B0B0]">
                          Subtotal
                        </span>
                        <span className="font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                          ${getCartTotal().toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[#5D667E] dark:text-[#B0B0B0]">
                          Delivery Fee
                        </span>
                        <span className="font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                          ${restaurant.delivery_fee}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mb-4">
                        <span className="font-semibold text-[#1F2739] dark:text-[#FFFFFF]">
                          Total
                        </span>
                        <span className="font-bold text-[#0C8657] dark:text-[#22C55E] text-lg">
                          $
                          {(
                            getCartTotal() +
                            parseFloat(restaurant.delivery_fee || 0)
                          ).toFixed(2)}
                        </span>
                      </div>

                      {getCartTotal() < restaurant.min_order_amount && (
                        <p className="text-[#E95D5D] dark:text-[#EF4444] text-sm mb-4">
                          Minimum order: ${restaurant.min_order_amount}
                        </p>
                      )}

                      <button
                        onClick={handleCheckout}
                        disabled={getCartTotal() < restaurant.min_order_amount}
                        className="w-full px-4 py-3 bg-[#0C8657] dark:bg-[#22C55E] text-white rounded-lg hover:bg-[#0a6b47] dark:hover:bg-[#16A34A] disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                      >
                        Proceed to Checkout
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <ShoppingCart
                      size={48}
                      className="text-[#9DA5BC] dark:text-[#888888] mx-auto mb-4"
                    />
                    <h3 className="font-medium text-[#1F2739] dark:text-[#FFFFFF] mb-2">
                      Your cart is empty
                    </h3>
                    <p className="text-[#5D667E] dark:text-[#B0B0B0] text-sm">
                      Add items to get started
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
