import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const {
      restaurant_id,
      items,
      subtotal,
      delivery_fee,
      tax,
      total,
      delivery_address,
      customer_phone,
      special_instructions,
      payment_method,
    } = body;

    // Validation
    if (!restaurant_id || !items || items.length === 0 || !delivery_address) {
      return Response.json(
        {
          error: "Missing required fields",
        },
        { status: 400 },
      );
    }

    // Generate unique order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Create order and order items in transaction
    const result = await sql.transaction(async (txn) => {
      // Create the order
      const order = await txn`
        INSERT INTO orders (
          customer_id, restaurant_id, order_number, status,
          subtotal, delivery_fee, tax, total,
          delivery_address, customer_phone, special_instructions,
          payment_method, payment_status, placed_at
        ) VALUES (
          ${userId}, ${restaurant_id}, ${orderNumber}, 'pending',
          ${subtotal}, ${delivery_fee}, ${tax || 0}, ${total},
          ${delivery_address}, ${customer_phone || ""}, ${special_instructions || ""},
          ${payment_method || "card"}, 'pending', ${new Date()}
        ) RETURNING *
      `;

      const orderId = order[0].id;

      // Create order items
      for (const item of items) {
        await txn`
          INSERT INTO order_items (
            order_id, menu_item_id, quantity, unit_price, total_price, special_requests
          ) VALUES (
            ${orderId}, ${item.menu_item_id}, ${item.quantity}, 
            ${item.unit_price}, ${item.total_price}, ${item.special_requests || ""}
          )
        `;
      }

      return order[0];
    });

    return Response.json({
      order: result,
      message: "Order placed successfully",
    });
  } catch (err) {
    console.error("POST /api/orders error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const limit = parseInt(searchParams.get("limit")) || 20;
    const offset = parseInt(searchParams.get("offset")) || 0;

    let query = `
      SELECT o.*, r.name as restaurant_name, r.image_url as restaurant_image,
             d.name as driver_name, d.phone as driver_phone
      FROM orders o
      LEFT JOIN restaurants r ON o.restaurant_id = r.id
      LEFT JOIN auth_users d ON o.driver_id = d.id
      WHERE o.customer_id = $1
    `;

    const values = [userId];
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
        SELECT oi.*, mi.name as item_name, mi.description as item_description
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
    console.error("GET /api/orders error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
