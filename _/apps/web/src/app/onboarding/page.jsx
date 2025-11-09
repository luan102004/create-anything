import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  ArrowRight,
  Check,
  Truck,
  Store,
  Phone,
  MapPin,
  CreditCard,
  User,
} from "lucide-react";

function MainComponent() {
  const { data: user, loading: userLoading } = useUser();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [role, setRole] = useState("customer");

  // Additional profile data
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  // Restaurant specific
  const [restaurantName, setRestaurantName] = useState("");
  const [cuisineType, setCuisineType] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");

  // Driver specific
  const [vehicleType, setVehicleType] = useState("");
  const [licensePlate, setLicensePlate] = useState("");

  useEffect(() => {
    // Load pending role from localStorage
    if (typeof window !== "undefined") {
      const pendingRole = localStorage.getItem("pendingRole");
      if (pendingRole) {
        setRole(pendingRole);
      }
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const profileData = {
        role,
        phone,
        address,
      };

      // Add role-specific data
      if (role === "restaurant") {
        profileData.restaurantName = restaurantName;
        profileData.cuisineType = cuisineType;
        profileData.businessAddress = businessAddress;
      } else if (role === "driver") {
        profileData.vehicleType = vehicleType;
        profileData.licensePlate = licensePlate;
      }

      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profileData),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      setSuccess(true);

      // Clear localStorage
      if (typeof window !== "undefined") {
        localStorage.removeItem("pendingRole");
      }

      // Redirect based on role
      setTimeout(() => {
        if (role === "restaurant") {
          window.location.href = "/restaurant";
        } else if (role === "driver") {
          window.location.href = "/driver";
        } else {
          window.location.href = "/";
        }
      }, 2000);
    } catch (err) {
      console.error("Onboarding error:", err);
      setError("Failed to complete setup. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0C8657] dark:border-[#22C55E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    if (typeof window !== "undefined") {
      window.location.href = "/account/signin";
    }
    return null;
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl shadow-xl border border-[#E4E8EE] dark:border-[#333333] p-8 text-center">
            <div className="w-16 h-16 bg-[#E9F6F1] dark:bg-[#0C8657]/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check size={32} className="text-[#0C8657] dark:text-[#22C55E]" />
            </div>
            <h1 className="text-2xl font-bold text-[#1F2739] dark:text-[#FFFFFF] mb-2">
              Setup Complete!
            </h1>
            <p className="text-[#5D667E] dark:text-[#B0B0B0] mb-6">
              Welcome to FoodDelivery! Redirecting you to your dashboard...
            </p>
            <div className="w-8 h-8 border-2 border-[#0C8657] dark:border-[#22C55E] border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl shadow-xl border border-[#E4E8EE] dark:border-[#333333] p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#1F2739] dark:text-[#FFFFFF] mb-2">
              Complete Your Setup
            </h1>
            <p className="text-[#5D667E] dark:text-[#B0B0B0] text-sm">
              Tell us more about yourself to get started
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Role Display */}
            <div className="p-4 bg-[#E9F6F1] dark:bg-[#0C8657]/20 border border-[#84D3A8] dark:border-[#22C55E]/30 rounded-lg">
              <div className="flex items-center gap-3">
                {role === "customer" && (
                  <User
                    size={20}
                    className="text-[#0C8657] dark:text-[#22C55E]"
                  />
                )}
                {role === "driver" && (
                  <Truck
                    size={20}
                    className="text-[#0C8657] dark:text-[#22C55E]"
                  />
                )}
                {role === "restaurant" && (
                  <Store
                    size={20}
                    className="text-[#0C8657] dark:text-[#22C55E]"
                  />
                )}
                <div>
                  <div className="font-medium text-[#0C8657] dark:text-[#22C55E]">
                    {role === "customer" && "Customer Account"}
                    {role === "driver" && "Delivery Driver Account"}
                    {role === "restaurant" && "Restaurant Owner Account"}
                  </div>
                  <div className="text-sm text-[#0C8657] dark:text-[#22C55E]">
                    {role === "customer" && "Order food from restaurants"}
                    {role === "driver" && "Deliver orders to customers"}
                    {role === "restaurant" && "Manage restaurant and menu"}
                  </div>
                </div>
              </div>
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone
                    size={16}
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#9DA5BC] dark:text-[#888888]"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    className="w-full pl-10 pr-4 py-3 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] placeholder-[#9DA5BC] dark:placeholder-[#888888] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                  Address
                </label>
                <div className="relative">
                  <MapPin
                    size={16}
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#9DA5BC] dark:text-[#888888]"
                  />
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your address"
                    className="w-full pl-10 pr-4 py-3 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] placeholder-[#9DA5BC] dark:placeholder-[#888888] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Restaurant specific fields */}
            {role === "restaurant" && (
              <div className="space-y-4 p-4 border border-[#E4E8EE] dark:border-[#333333] rounded-lg">
                <h3 className="font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                  Restaurant Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                      Restaurant Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={restaurantName}
                      onChange={(e) => setRestaurantName(e.target.value)}
                      placeholder="Enter restaurant name"
                      className="w-full px-4 py-3 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] placeholder-[#9DA5BC] dark:placeholder-[#888888] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                      Cuisine Type
                    </label>
                    <select
                      value={cuisineType}
                      onChange={(e) => setCuisineType(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                    >
                      <option value="">Select cuisine type</option>
                      <option value="Italian">Italian</option>
                      <option value="Chinese">Chinese</option>
                      <option value="Indian">Indian</option>
                      <option value="American">American</option>
                      <option value="Mexican">Mexican</option>
                      <option value="Thai">Thai</option>
                      <option value="Japanese">Japanese</option>
                      <option value="Mediterranean">Mediterranean</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                    Business Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={businessAddress}
                    onChange={(e) => setBusinessAddress(e.target.value)}
                    placeholder="Enter restaurant address"
                    className="w-full px-4 py-3 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] placeholder-[#9DA5BC] dark:placeholder-[#888888] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Driver specific fields */}
            {role === "driver" && (
              <div className="space-y-4 p-4 border border-[#E4E8EE] dark:border-[#333333] rounded-lg">
                <h3 className="font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                  Vehicle Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                      Vehicle Type
                    </label>
                    <select
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                    >
                      <option value="">Select vehicle type</option>
                      <option value="Car">Car</option>
                      <option value="Motorcycle">Motorcycle</option>
                      <option value="Bicycle">Bicycle</option>
                      <option value="Scooter">Scooter</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                      License Plate
                    </label>
                    <input
                      type="text"
                      value={licensePlate}
                      onChange={(e) => setLicensePlate(e.target.value)}
                      placeholder="Enter license plate"
                      className="w-full px-4 py-3 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] placeholder-[#9DA5BC] dark:placeholder-[#888888] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                    />
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 bg-[#FEF2F2] dark:bg-[#EF4444]/20 border border-[#FCA5A5] dark:border-[#EF4444]/30 rounded-lg">
                <p className="text-sm text-[#E95D5D] dark:text-[#EF4444]">
                  {error}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#0C8657] dark:bg-[#059669] text-white rounded-lg hover:bg-[#0a6b47] dark:hover:bg-[#047857] active:bg-[#085339] dark:active:bg-[#065f46] disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Complete Setup</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default MainComponent;
