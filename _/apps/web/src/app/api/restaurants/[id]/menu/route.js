import sql from "@/app/api/utils/sql";

export async function GET(request, { params }) {
  try {
    const restaurantId = params.id;
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("category_id");

    if (!restaurantId) {
      return Response.json(
        { error: "Restaurant ID is required" },
        { status: 400 },
      );
    }

    // Check if restaurant exists and is active
    const restaurant = await sql`
      SELECT id FROM restaurants 
      WHERE id = ${restaurantId} AND is_active = true
      LIMIT 1
    `;

    if (restaurant.length === 0) {
      return Response.json({ error: "Restaurant not found" }, { status: 404 });
    }

    // Get menu items
    let itemsQuery = `
      SELECT mi.*, mc.name as category_name
      FROM menu_items mi
      LEFT JOIN menu_categories mc ON mi.category_id = mc.id
      WHERE mi.restaurant_id = $1 AND mi.is_available = true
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
    console.error("GET /api/restaurants/[id]/menu error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
