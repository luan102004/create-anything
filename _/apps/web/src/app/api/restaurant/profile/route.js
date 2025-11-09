import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get user and check if they have restaurant role
    const user = await sql`
      SELECT role FROM auth_users WHERE id = ${userId}
    `;

    if (!user[0] || user[0].role !== "restaurant") {
      return Response.json(
        { error: "Access denied. Restaurant role required." },
        { status: 403 },
      );
    }

    // Get restaurant profile
    const restaurants = await sql`
      SELECT r.*, u.name as owner_name, u.email as owner_email, u.phone as owner_phone
      FROM restaurants r
      LEFT JOIN auth_users u ON r.owner_id = u.id
      WHERE r.owner_id = ${userId}
      LIMIT 1
    `;

    if (restaurants.length === 0) {
      return Response.json({ error: "Restaurant not found" }, { status: 404 });
    }

    return Response.json({ restaurant: restaurants[0] });
  } catch (err) {
    console.error("GET /api/restaurant/profile error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const {
      name,
      description,
      address,
      phone,
      cuisine_type,
      delivery_fee,
      min_order_amount,
      delivery_time_min,
      delivery_time_max,
      opens_at,
      closes_at,
      is_active,
    } = body;

    // Check if user owns a restaurant
    const existingRestaurant = await sql`
      SELECT id FROM restaurants WHERE owner_id = ${userId} LIMIT 1
    `;

    if (existingRestaurant.length === 0) {
      return Response.json({ error: "Restaurant not found" }, { status: 404 });
    }

    const setClauses = [];
    const values = [];

    if (typeof name === "string" && name.trim().length > 0) {
      setClauses.push("name = $" + (values.length + 1));
      values.push(name.trim());
    }

    if (typeof description === "string") {
      setClauses.push("description = $" + (values.length + 1));
      values.push(description);
    }

    if (typeof address === "string" && address.trim().length > 0) {
      setClauses.push("address = $" + (values.length + 1));
      values.push(address.trim());
    }

    if (typeof phone === "string") {
      setClauses.push("phone = $" + (values.length + 1));
      values.push(phone);
    }

    if (typeof cuisine_type === "string") {
      setClauses.push("cuisine_type = $" + (values.length + 1));
      values.push(cuisine_type);
    }

    if (typeof delivery_fee === "number" && delivery_fee >= 0) {
      setClauses.push("delivery_fee = $" + (values.length + 1));
      values.push(delivery_fee);
    }

    if (typeof min_order_amount === "number" && min_order_amount >= 0) {
      setClauses.push("min_order_amount = $" + (values.length + 1));
      values.push(min_order_amount);
    }

    if (typeof delivery_time_min === "number" && delivery_time_min > 0) {
      setClauses.push("delivery_time_min = $" + (values.length + 1));
      values.push(delivery_time_min);
    }

    if (typeof delivery_time_max === "number" && delivery_time_max > 0) {
      setClauses.push("delivery_time_max = $" + (values.length + 1));
      values.push(delivery_time_max);
    }

    if (typeof opens_at === "string") {
      setClauses.push("opens_at = $" + (values.length + 1));
      values.push(opens_at);
    }

    if (typeof closes_at === "string") {
      setClauses.push("closes_at = $" + (values.length + 1));
      values.push(closes_at);
    }

    if (typeof is_active === "boolean") {
      setClauses.push("is_active = $" + (values.length + 1));
      values.push(is_active);
    }

    if (setClauses.length === 0) {
      return Response.json(
        { error: "No valid fields to update" },
        { status: 400 },
      );
    }

    setClauses.push("updated_at = $" + (values.length + 1));
    values.push(new Date());

    const query = `UPDATE restaurants SET ${setClauses.join(", ")} WHERE owner_id = $${values.length + 1} RETURNING *`;
    const result = await sql(query, [...values, userId]);

    if (result.length === 0) {
      return Response.json({ error: "Restaurant not found" }, { status: 404 });
    }

    return Response.json({ restaurant: result[0] });
  } catch (err) {
    console.error("PUT /api/restaurant/profile error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
