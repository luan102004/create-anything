import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const cuisine = searchParams.get("cuisine") || "";
    const limit = parseInt(searchParams.get("limit")) || 50;
    const offset = parseInt(searchParams.get("offset")) || 0;

    let query = `
      SELECT r.id, r.name, r.description, r.image_url, r.address, 
             r.latitude, r.longitude, r.phone, r.cuisine_type,
             r.rating, r.review_count, r.delivery_fee, r.min_order_amount,
             r.delivery_time_min, r.delivery_time_max, r.is_active,
             r.opens_at, r.closes_at, r.created_at,
             u.name as owner_name, u.email as owner_email
      FROM restaurants r
      LEFT JOIN auth_users u ON r.owner_id = u.id
      WHERE r.is_active = true
    `;

    const values = [];
    let paramIndex = 1;

    if (search.trim()) {
      query += ` AND (LOWER(r.name) LIKE LOWER($${paramIndex}) OR LOWER(r.description) LIKE LOWER($${paramIndex}))`;
      values.push(`%${search.trim()}%`);
      paramIndex++;
    }

    if (cuisine.trim()) {
      query += ` AND r.cuisine_type = $${paramIndex}`;
      values.push(cuisine.trim());
      paramIndex++;
    }

    query += ` ORDER BY r.rating DESC, r.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    values.push(limit, offset);

    const restaurants = await sql(query, values);

    return Response.json({
      restaurants: restaurants || [],
      total: restaurants?.length || 0,
    });
  } catch (err) {
    console.error("GET /api/restaurants error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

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
    } = body;

    if (!name || !address) {
      return Response.json(
        {
          error: "Name and address are required",
        },
        { status: 400 },
      );
    }

    const restaurant = await sql`
      INSERT INTO restaurants (
        owner_id, name, description, address, phone, cuisine_type,
        delivery_fee, min_order_amount, delivery_time_min, delivery_time_max,
        opens_at, closes_at, is_active
      ) VALUES (
        ${session.user.id}, ${name}, ${description || ""}, ${address}, 
        ${phone || ""}, ${cuisine_type || "Other"}, 
        ${delivery_fee || 2.99}, ${min_order_amount || 15.0},
        ${delivery_time_min || 30}, ${delivery_time_max || 60},
        ${opens_at || "09:00"}, ${closes_at || "22:00"}, ${true}
      ) RETURNING *
    `;

    return Response.json({ restaurant: restaurant[0] });
  } catch (err) {
    console.error("POST /api/restaurants error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
