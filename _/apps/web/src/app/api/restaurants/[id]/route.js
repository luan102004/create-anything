import sql from "@/app/api/utils/sql";

export async function GET(request, { params }) {
  try {
    const restaurantId = params.id;

    if (!restaurantId) {
      return Response.json(
        { error: "Restaurant ID is required" },
        { status: 400 },
      );
    }

    // Get restaurant details
    const restaurants = await sql`
      SELECT r.*, u.name as owner_name, u.email as owner_email
      FROM restaurants r
      LEFT JOIN auth_users u ON r.owner_id = u.id
      WHERE r.id = ${restaurantId} AND r.is_active = true
      LIMIT 1
    `;

    if (restaurants.length === 0) {
      return Response.json({ error: "Restaurant not found" }, { status: 404 });
    }

    return Response.json({ restaurant: restaurants[0] });
  } catch (err) {
    console.error("GET /api/restaurants/[id] error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
