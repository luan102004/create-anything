import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function PUT(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const orderId = params.id;
    const body = await request.json();
    const { status } = body;

    if (!status) {
      return Response.json({ error: "Status is required" }, { status: 400 });
    }

    // Validate status
    const validStatuses = [
      "pending",
      "confirmed",
      "prepared",
      "picked_up",
      "delivered",
      "cancelled",
    ];
    if (!validStatuses.includes(status)) {
      return Response.json({ error: "Invalid status" }, { status: 400 });
    }

    // Get user's restaurant
    const restaurant = await sql`
      SELECT id FROM restaurants WHERE owner_id = ${userId} LIMIT 1
    `;

    if (restaurant.length === 0) {
      return Response.json({ error: "Restaurant not found" }, { status: 404 });
    }

    const restaurantId = restaurant[0].id;

    // Check if order belongs to this restaurant
    const existingOrder = await sql`
      SELECT id, status FROM orders 
      WHERE id = ${orderId} AND restaurant_id = ${restaurantId}
      LIMIT 1
    `;

    if (existingOrder.length === 0) {
      return Response.json({ error: "Order not found" }, { status: 404 });
    }

    // Update order status with timestamp
    const updateFields = ["status = $1", "updated_at = $2"];
    const updateValues = [status, new Date()];
    let paramIndex = 3;

    // Add status-specific timestamps
    if (status === "confirmed" && existingOrder[0].status === "pending") {
      updateFields.push(`confirmed_at = $${paramIndex}`);
      updateValues.push(new Date());
      paramIndex++;
    } else if (
      status === "prepared" &&
      existingOrder[0].status === "confirmed"
    ) {
      updateFields.push(`prepared_at = $${paramIndex}`);
      updateValues.push(new Date());
      paramIndex++;
    } else if (
      status === "picked_up" &&
      existingOrder[0].status === "prepared"
    ) {
      updateFields.push(`picked_up_at = $${paramIndex}`);
      updateValues.push(new Date());
      paramIndex++;
    } else if (
      status === "delivered" &&
      existingOrder[0].status === "picked_up"
    ) {
      updateFields.push(`delivered_at = $${paramIndex}`);
      updateValues.push(new Date());
      paramIndex++;
    } else if (status === "cancelled") {
      updateFields.push(`cancelled_at = $${paramIndex}`);
      updateValues.push(new Date());
      paramIndex++;
    }

    const updateQuery = `
      UPDATE orders 
      SET ${updateFields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await sql(updateQuery, [...updateValues, orderId]);

    if (result.length === 0) {
      return Response.json(
        { error: "Failed to update order" },
        { status: 500 },
      );
    }

    return Response.json({ order: result[0] });
  } catch (err) {
    console.error("PUT /api/restaurant/orders/[id] error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const orderId = params.id;

    // Get user's restaurant
    const restaurant = await sql`
      SELECT id FROM restaurants WHERE owner_id = ${userId} LIMIT 1
    `;

    if (restaurant.length === 0) {
      return Response.json({ error: "Restaurant not found" }, { status: 404 });
    }

    const restaurantId = restaurant[0].id;

    // Get order details
    const orders = await sql`
      SELECT o.*, 
             c.name as customer_name, c.email as customer_email, c.phone as customer_phone,
             d.name as driver_name,
             r.name as restaurant_name
      FROM orders o
      LEFT JOIN auth_users c ON o.customer_id = c.id
      LEFT JOIN auth_users d ON o.driver_id = d.id
      LEFT JOIN restaurants r ON o.restaurant_id = r.id
      WHERE o.id = ${orderId} AND o.restaurant_id = ${restaurantId}
      LIMIT 1
    `;

    if (orders.length === 0) {
      return Response.json({ error: "Order not found" }, { status: 404 });
    }

    // Get order items
    const orderItems = await sql`
      SELECT oi.*, mi.name as item_name, mi.price as item_price, mi.description as item_description
      FROM order_items oi
      LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
      WHERE oi.order_id = ${orderId}
    `;

    const orderWithItems = {
      ...orders[0],
      items: orderItems,
    };

    return Response.json({ order: orderWithItems });
  } catch (err) {
    console.error("GET /api/restaurant/orders/[id] error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
