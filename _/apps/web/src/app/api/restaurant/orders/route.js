import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const limit = parseInt(searchParams.get("limit")) || 50;
    const offset = parseInt(searchParams.get("offset")) || 0;

    // Get user's restaurant
    const restaurant = await sql`
      SELECT id FROM restaurants WHERE owner_id = ${userId} LIMIT 1
    `;

    if (restaurant.length === 0) {
      return Response.json({ error: "Restaurant not found" }, { status: 404 });
    }

    const restaurantId = restaurant[0].id;

    let query = `
      SELECT o.*, 
             c.name as customer_name, c.email as customer_email, c.phone as customer_phone,
             d.name as driver_name,
             r.name as restaurant_name
      FROM orders o
      LEFT JOIN auth_users c ON o.customer_id = c.id
      LEFT JOIN auth_users d ON o.driver_id = d.id
      LEFT JOIN restaurants r ON o.restaurant_id = r.id
      WHERE o.restaurant_id = $1
    `;

    const values = [restaurantId];
    let paramIndex = 2;

    if (status) {
      query += ` AND o.status = $${paramIndex}`;
      values.push(status);
      paramIndex++;
    }

    query += ` ORDER BY o.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    values.push(limit, offset);

    const orders = await sql(query, values);

    // Get order items for each order
    const orderIds = orders.map((order) => order.id);
    let orderItems = [];

    if (orderIds.length > 0) {
      const itemsQuery = `
        SELECT oi.*, mi.name as item_name, mi.price as item_price
        FROM order_items oi
        LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE oi.order_id = ANY($1)
      `;
      orderItems = await sql(itemsQuery, [orderIds]);
    }

    // Group items by order
    const ordersWithItems = orders.map((order) => ({
      ...order,
      items: orderItems.filter((item) => item.order_id === order.id),
    }));

    return Response.json({
      orders: ordersWithItems,
      total: ordersWithItems.length,
    });
  } catch (err) {
    console.error("GET /api/restaurant/orders error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
