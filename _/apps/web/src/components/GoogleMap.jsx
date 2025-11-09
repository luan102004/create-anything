import React, { useState, useEffect } from "react";
import {
  APIProvider,
  Map,
  Marker,
  InfoWindow,
} from "@vis.gl/react-google-maps";
import { MapPin, Truck, Store, User } from "lucide-react";

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

export default function GoogleMap({
  center = { lat: 10.7769, lng: 106.7009 }, // Ho Chi Minh City
  zoom = 12,
  restaurants = [],
  drivers = [],
  orders = [],
  selectedOrder = null,
  showDrivers = false,
  showRestaurants = true,
  onRestaurantClick = null,
  onDriverClick = null,
  className = "",
  height = "400px",
}) {
  const [selectedMarker, setSelectedMarker] = useState(null);

  const getMarkerIcon = (type, status = null) => {
    const icons = {
      restaurant: {
        path: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
        fillColor: "#0C8657",
        fillOpacity: 1,
        strokeWeight: 2,
        strokeColor: "#ffffff",
        scale: 1.5,
      },
      driver: {
        path: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z",
        fillColor: status === "available" ? "#22C55E" : "#6B7280",
        fillOpacity: 1,
        strokeWeight: 2,
        strokeColor: "#ffffff",
        scale: 1.2,
      },
      customer: {
        path: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z",
        fillColor: "#3B82F6",
        fillOpacity: 1,
        strokeWeight: 2,
        strokeColor: "#ffffff",
        scale: 1,
      },
    };
    return icons[type] || icons.customer;
  };

  const handleMarkerClick = (marker, type) => {
    setSelectedMarker({ ...marker, type });

    if (type === "restaurant" && onRestaurantClick) {
      onRestaurantClick(marker);
    } else if (type === "driver" && onDriverClick) {
      onDriverClick(marker);
    }
  };

  return (
    <div className={`${className}`} style={{ height }}>
      <APIProvider apiKey={API_KEY}>
        <Map
          center={center}
          zoom={zoom}
          gestureHandling={"greedy"}
          disableDefaultUI={false}
          mapTypeControl={false}
          fullscreenControl={false}
          streetViewControl={false}
          styles={[
            {
              featureType: "poi",
              elementType: "labels",
              stylers: [{ visibility: "off" }],
            },
          ]}
        >
          {/* Restaurant Markers */}
          {showRestaurants &&
            restaurants.map(
              (restaurant) =>
                restaurant.latitude &&
                restaurant.longitude && (
                  <Marker
                    key={`restaurant-${restaurant.id}`}
                    position={{
                      lat: parseFloat(restaurant.latitude),
                      lng: parseFloat(restaurant.longitude),
                    }}
                    icon={getMarkerIcon("restaurant")}
                    onClick={() => handleMarkerClick(restaurant, "restaurant")}
                  />
                ),
            )}

          {/* Driver Markers */}
          {showDrivers &&
            drivers.map(
              (driver) =>
                driver.current_latitude &&
                driver.current_longitude && (
                  <Marker
                    key={`driver-${driver.id}`}
                    position={{
                      lat: parseFloat(driver.current_latitude),
                      lng: parseFloat(driver.current_longitude),
                    }}
                    icon={getMarkerIcon(
                      "driver",
                      driver.is_available ? "available" : "busy",
                    )}
                    onClick={() => handleMarkerClick(driver, "driver")}
                  />
                ),
            )}

          {/* Order Delivery Locations */}
          {orders.map(
            (order) =>
              order.delivery_latitude &&
              order.delivery_longitude && (
                <Marker
                  key={`order-${order.id}`}
                  position={{
                    lat: parseFloat(order.delivery_latitude),
                    lng: parseFloat(order.delivery_longitude),
                  }}
                  icon={getMarkerIcon("customer")}
                  onClick={() => handleMarkerClick(order, "order")}
                />
              ),
          )}

          {/* Info Window */}
          {selectedMarker && (
            <InfoWindow
              position={
                selectedMarker.type === "restaurant"
                  ? {
                      lat: parseFloat(selectedMarker.latitude),
                      lng: parseFloat(selectedMarker.longitude),
                    }
                  : selectedMarker.type === "driver"
                    ? {
                        lat: parseFloat(selectedMarker.current_latitude),
                        lng: parseFloat(selectedMarker.current_longitude),
                      }
                    : {
                        lat: parseFloat(selectedMarker.delivery_latitude),
                        lng: parseFloat(selectedMarker.delivery_longitude),
                      }
              }
              onCloseClick={() => setSelectedMarker(null)}
            >
              <div className="p-3 min-w-[200px]">
                {selectedMarker.type === "restaurant" && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Store size={16} className="text-[#0C8657]" />
                      <h3 className="font-medium">{selectedMarker.name}</h3>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {selectedMarker.cuisine_type}
                    </p>
                    <p className="text-sm text-gray-600 mb-2">
                      {selectedMarker.address}
                    </p>
                    <div className="flex items-center justify-between text-sm">
                      <span>
                        ⭐ {selectedMarker.rating?.toFixed(1) || "N/A"}
                      </span>
                      <span>${selectedMarker.delivery_fee} delivery</span>
                    </div>
                  </div>
                )}

                {selectedMarker.type === "driver" && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Truck size={16} className="text-[#22C55E]" />
                      <h3 className="font-medium">Driver</h3>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {selectedMarker.vehicle_type}
                    </p>
                    <div className="flex items-center justify-between text-sm">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          selectedMarker.is_available
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {selectedMarker.is_available ? "Available" : "Busy"}
                      </span>
                      <span>
                        ⭐ {selectedMarker.rating?.toFixed(1) || "N/A"}
                      </span>
                    </div>
                  </div>
                )}

                {selectedMarker.type === "order" && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <User size={16} className="text-[#3B82F6]" />
                      <h3 className="font-medium">
                        Order #{selectedMarker.order_number}
                      </h3>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {selectedMarker.delivery_address}
                    </p>
                    <div className="flex items-center justify-between text-sm">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          selectedMarker.status === "delivered"
                            ? "bg-green-100 text-green-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {selectedMarker.status}
                      </span>
                      <span>${selectedMarker.total}</span>
                    </div>
                  </div>
                )}
              </div>
            </InfoWindow>
          )}
        </Map>
      </APIProvider>
    </div>
  );
}
