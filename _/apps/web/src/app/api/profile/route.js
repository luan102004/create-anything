import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const rows = await sql`
      SELECT u.id, u.name, u.email, u.image, u.role, u.phone, u.address,
             d.vehicle_type, d.license_plate, d.is_available as driver_available,
             d.current_latitude as driver_lat, d.current_longitude as driver_lng,
             d.rating as driver_rating, d.completed_deliveries
      FROM auth_users u
      LEFT JOIN drivers d ON u.id = d.user_id
      WHERE u.id = ${userId} 
      LIMIT 1
    `;

    const user = rows?.[0] || null;
    return Response.json({ user });
  } catch (err) {
    console.error("GET /api/profile error", err);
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
      role,
      phone,
      address,
      restaurantName,
      cuisineType,
      businessAddress,
      vehicleType,
      licensePlate,
    } = body || {};

    // Start transaction
    const updateResults = await sql.transaction(async (txn) => {
      // Update basic user info
      const setClauses = [];
      const values = [];

      if (typeof role === "string" && role.trim().length > 0) {
        setClauses.push("role = $" + (values.length + 1));
        values.push(role.trim());
      }

      if (typeof phone === "string" && phone.trim().length > 0) {
        setClauses.push("phone = $" + (values.length + 1));
        values.push(phone.trim());
      }

      if (typeof address === "string" && address.trim().length > 0) {
        setClauses.push("address = $" + (values.length + 1));
        values.push(address.trim());
      }

      let updatedUser = null;
      if (setClauses.length > 0) {
        const userQuery = `UPDATE auth_users SET ${setClauses.join(", ")} WHERE id = $${values.length + 1} RETURNING id, name, email, image, role, phone, address`;
        const userResult = await txn(userQuery, [...values, userId]);
        updatedUser = userResult?.[0] || null;
      } else {
        const userResult =
          await txn`SELECT id, name, email, image, role, phone, address FROM auth_users WHERE id = ${userId}`;
        updatedUser = userResult?.[0] || null;
      }

      // Handle restaurant creation
      if (role === "restaurant" && restaurantName && businessAddress) {
        // Check if restaurant already exists for this user
        const existingRestaurant = await txn`
          SELECT id FROM restaurants WHERE owner_id = ${userId} LIMIT 1
        `;

        if (existingRestaurant.length === 0) {
          await txn`
            INSERT INTO restaurants (owner_id, name, description, address, cuisine_type, is_active)
            VALUES (${userId}, ${restaurantName}, ${""}, ${businessAddress}, ${cuisineType || "Other"}, ${true})
          `;
        } else {
          // Update existing restaurant
          await txn`
            UPDATE restaurants 
            SET name = ${restaurantName}, address = ${businessAddress}, cuisine_type = ${cuisineType || "Other"}
            WHERE owner_id = ${userId}
          `;
        }
      }

      // Handle driver profile creation
      if (role === "driver") {
        // Check if driver profile already exists
        const existingDriver = await txn`
          SELECT id FROM drivers WHERE user_id = ${userId} LIMIT 1
        `;

        if (existingDriver.length === 0) {
          await txn`
            INSERT INTO drivers (user_id, vehicle_type, license_plate, phone, is_available)
            VALUES (${userId}, ${vehicleType || ""}, ${licensePlate || ""}, ${phone || ""}, ${true})
          `;
        } else {
          // Update existing driver profile
          const driverSetClauses = [];
          const driverValues = [];

          if (typeof vehicleType === "string") {
            driverSetClauses.push(
              "vehicle_type = $" + (driverValues.length + 1),
            );
            driverValues.push(vehicleType);
          }

          if (typeof licensePlate === "string") {
            driverSetClauses.push(
              "license_plate = $" + (driverValues.length + 1),
            );
            driverValues.push(licensePlate);
          }

          if (typeof phone === "string") {
            driverSetClauses.push("phone = $" + (driverValues.length + 1));
            driverValues.push(phone);
          }

          if (driverSetClauses.length > 0) {
            const driverQuery = `UPDATE drivers SET ${driverSetClauses.join(", ")} WHERE user_id = $${driverValues.length + 1}`;
            await txn(driverQuery, [...driverValues, userId]);
          }
        }
      }

      return updatedUser;
    });

    return Response.json({ user: updateResults });
  } catch (err) {
    console.error("PUT /api/profile error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
