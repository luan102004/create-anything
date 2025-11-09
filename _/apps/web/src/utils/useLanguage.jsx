import { useState, useEffect, createContext, useContext } from "react";

// Language context
const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};

// Language translations
export const translations = {
  en: {
    // Common
    loading: "Loading...",
    error: "Error",
    success: "Success",
    cancel: "Cancel",
    save: "Save",
    edit: "Edit",
    delete: "Delete",
    confirm: "Confirm",
    back: "Back",
    next: "Next",
    close: "Close",

    // Navigation
    home: "Home",
    restaurants: "Restaurants",
    orders: "Orders",
    profile: "Profile",
    signIn: "Sign In",
    signUp: "Sign Up",
    signOut: "Sign Out",

    // Restaurant
    viewMenu: "View Menu",
    addToCart: "Add to Cart",
    orderNow: "Order Now",
    delivery: "Delivery",
    pickup: "Pickup",
    rating: "Rating",
    reviews: "Reviews",

    // Cart & Checkout
    cart: "Cart",
    checkout: "Checkout",
    subtotal: "Subtotal",
    deliveryFee: "Delivery Fee",
    tax: "Tax",
    total: "Total",
    placeOrder: "Place Order",
    paymentMethod: "Payment Method",
    deliveryAddress: "Delivery Address",

    // Order Status
    pending: "Pending",
    confirmed: "Confirmed",
    preparing: "Preparing",
    ready: "Ready",
    pickedUp: "Picked Up",
    delivered: "Delivered",
    cancelled: "Cancelled",

    // Promotions
    promocode: "Promo Code",
    applyPromo: "Apply",
    discount: "Discount",
    freeDelivery: "Free Delivery",

    // Auth
    email: "Email",
    password: "Password",
    name: "Name",
    phone: "Phone",
    address: "Address",
    welcomeBack: "Welcome back",
    createAccount: "Create Account",

    // Dashboard
    dashboard: "Dashboard",
    analytics: "Analytics",
    todayOrders: "Today's Orders",
    revenue: "Revenue",
    pendingOrders: "Pending Orders",
    menuItems: "Menu Items",
  },

  vi: {
    // Common
    loading: "Đang tải...",
    error: "Lỗi",
    success: "Thành công",
    cancel: "Hủy",
    save: "Lưu",
    edit: "Sửa",
    delete: "Xóa",
    confirm: "Xác nhận",
    back: "Quay lại",
    next: "Tiếp theo",
    close: "Đóng",

    // Navigation
    home: "Trang chủ",
    restaurants: "Nhà hàng",
    orders: "Đơn hàng",
    profile: "Hồ sơ",
    signIn: "Đăng nhập",
    signUp: "Đăng ký",
    signOut: "Đăng xuất",

    // Restaurant
    viewMenu: "Xem thực đơn",
    addToCart: "Thêm vào giỏ",
    orderNow: "Đặt ngay",
    delivery: "Giao hàng",
    pickup: "Tự đến lấy",
    rating: "Đánh giá",
    reviews: "Nhận xét",

    // Cart & Checkout
    cart: "Giỏ hàng",
    checkout: "Thanh toán",
    subtotal: "Tạm tính",
    deliveryFee: "Phí giao hàng",
    tax: "Thuế",
    total: "Tổng cộng",
    placeOrder: "Đặt hàng",
    paymentMethod: "Phương thức thanh toán",
    deliveryAddress: "Địa chỉ giao hàng",

    // Order Status
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    preparing: "Đang chuẩn bị",
    ready: "Sẵn sàng",
    pickedUp: "Đã lấy hàng",
    delivered: "Đã giao",
    cancelled: "Đã hủy",

    // Promotions
    promocode: "Mã giảm giá",
    applyPromo: "Áp dụng",
    discount: "Giảm giá",
    freeDelivery: "Miễn phí giao hàng",

    // Auth
    email: "Email",
    password: "Mật khẩu",
    name: "Tên",
    phone: "Điện thoại",
    address: "Địa chỉ",
    welcomeBack: "Chào mừng trở lại",
    createAccount: "Tạo tài khoản",

    // Dashboard
    dashboard: "Bảng điều khiển",
    analytics: "Phân tích",
    todayOrders: "Đơn hôm nay",
    revenue: "Doanh thu",
    pendingOrders: "Đơn chờ",
    menuItems: "Món ăn",
  },
};

// Language Provider Component
export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState("vi"); // Default to Vietnamese

  useEffect(() => {
    // Load saved language preference
    const savedLanguage = localStorage.getItem("language") || "vi";
    setLanguageState(savedLanguage);
  }, []);

  const setLanguage = (lang) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  const t = (key, fallback = key) => {
    return translations[language]?.[key] || fallback;
  };

  const value = {
    language,
    setLanguage,
    t,
    translations: translations[language] || translations.vi,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
