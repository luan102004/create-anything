import sql from "@/app/api/utils/sql";

export async function GET(req, { params }) {
  try {
    const { orderNumber } = params;

    // Get order details with restaurant and driver info
    const orderResult = await sql`
      SELECT 
        o.*,
        r.name as restaurant_name,
        r.address as restaurant_address,
        r.latitude as restaurant_latitude,
        r.longitude as restaurant_longitude,
        r.phone as restaurant_phone,
        u_driver.name as driver_name,
        u_driver.phone as driver_phone,
        d.vehicle_type,
        d.license_plate,
        d.current_latitude as driver_latitude,
        d.current_longitude as driver_longitude,
        d.rating as driver_rating
      FROM orders o
      LEFT JOIN restaurants r ON o.restaurant_id = r.id
      LEFT JOIN auth_users u_driver ON o.driver_id = u_driver.id
      LEFT JOIN drivers d ON o.driver_id = d.user_id
      WHERE o.order_number = ${orderNumber}
      LIMIT 1
    `;

    if (orderResult.length === 0) {
      return Response.json({ error: "Order not found" }, { status: 404 });
    }

    const order = orderResult[0];

    // Structure the response
    const response = {
      order: {
        id: order.id,
        order_number: order.order_number,
        status: order.status,
        total: order.total,
        delivery_address: order.delivery_address,
        delivery_latitude: order.delivery_latitude,
        delivery_longitude: order.delivery_longitude,
        customer_phone: order.customer_phone,
        special_instructions: order.special_instructions,
        payment_method: order.payment_method,
        payment_status: order.payment_status,
        estimated_delivery_time: order.estimated_delivery_time,
        placed_at: order.placed_at,
        confirmed_at: order.confirmed_at,
        prepared_at: order.prepared_at,
        picked_up_at: order.picked_up_at,
        delivered_at: order.delivered_at,
      },
      restaurant: order.restaurant_name
        ? {
            name: order.restaurant_name,
            address: order.restaurant_address,
            latitude: order.restaurant_latitude,
            longitude: order.restaurant_longitude,
            phone: order.restaurant_phone,
          }
        : null,
      driver: order.driver_name
        ? {
            name: order.driver_name,
            phone: order.driver_phone,
            vehicle_type: order.vehicle_type,
            license_plate: order.license_plate,
            current_latitude: order.driver_latitude,
            current_longitude: order.driver_longitude,
            rating: order.driver_rating,
          }
        : null,
    };

    return Response.json(response);
  } catch (error) {
    console.error("Failed to fetch order tracking data:", error);
    return Response.json(
      { error: "Failed to fetch order data" },
      { status: 500 },
    );
  }
}
