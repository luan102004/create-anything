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
    const categoryId = searchParams.get("category_id");

    // Get user's restaurant
    const restaurant = await sql`
      SELECT id FROM restaurants WHERE owner_id = ${userId} LIMIT 1
    `;

    if (restaurant.length === 0) {
      return Response.json({ error: "Restaurant not found" }, { status: 404 });
    }

    const restaurantId = restaurant[0].id;

    // Get menu items
    let itemsQuery = `
      SELECT mi.*, mc.name as category_name
      FROM menu_items mi
      LEFT JOIN menu_categories mc ON mi.category_id = mc.id
      WHERE mi.restaurant_id = $1
    `;
    const values = [restaurantId];

    if (categoryId) {
      itemsQuery += ` AND mi.category_id = $2`;
      values.push(categoryId);
    }

    itemsQuery += ` ORDER BY mi.sort_order ASC, mi.name ASC`;

    const items = await sql(itemsQuery, values);

    // Get categories
    const categories = await sql`
      SELECT * FROM menu_categories 
      WHERE restaurant_id = ${restaurantId} AND is_active = true
      ORDER BY sort_order ASC, name ASC
    `;

    return Response.json({
      items: items || [],
      categories: categories || [],
    });
  } catch (err) {
    console.error("GET /api/restaurant/menu error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request) {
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
      price,
      category_id,
      is_available,
      is_vegetarian,
      is_vegan,
      is_spicy,
      preparation_time,
      image_url,
    } = body;

    if (!name || !price) {
      return Response.json(
        {
          error: "Name and price are required",
        },
        { status: 400 },
      );
    }

    // Get user's restaurant
    const restaurant = await sql`
      SELECT id FROM restaurants WHERE owner_id = ${userId} LIMIT 1
    `;

    if (restaurant.length === 0) {
      return Response.json({ error: "Restaurant not found" }, { status: 404 });
    }

    const restaurantId = restaurant[0].id;

    // Validate category if provided
    if (category_id) {
      const category = await sql`
        SELECT id FROM menu_categories 
        WHERE id = ${category_id} AND restaurant_id = ${restaurantId}
        LIMIT 1
      `;

      if (category.length === 0) {
        return Response.json({ error: "Invalid category" }, { status: 400 });
      }
    }

    const menuItem = await sql`
      INSERT INTO menu_items (
        restaurant_id, category_id, name, description, price, 
        is_available, is_vegetarian, is_vegan, is_spicy,
        preparation_time, image_url
      ) VALUES (
        ${restaurantId}, ${category_id || null}, ${name}, ${description || ""}, ${price},
        ${is_available !== false}, ${is_vegetarian === true}, ${is_vegan === true}, ${is_spicy === true},
        ${preparation_time || 15}, ${image_url || ""}
      ) RETURNING *
    `;

    return Response.json({ item: menuItem[0] });
  } catch (err) {
    console.error("POST /api/restaurant/menu error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
