import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function POST(req) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { code, restaurantId, orderTotal } = await req.json();

    if (!code || !restaurantId || !orderTotal) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Find the promotion
    const promotion = await sql`
      SELECT * FROM promotions 
      WHERE code = ${code} 
        AND restaurant_id = ${restaurantId}
        AND is_active = true
        AND valid_from <= CURRENT_TIMESTAMP
        AND valid_until >= CURRENT_TIMESTAMP
      LIMIT 1
    `;

    if (promotion.length === 0) {
      return Response.json(
        { error: "Invalid or expired promotion code", valid: false },
        { status: 400 },
      );
    }

    const promo = promotion[0];

    // Check minimum order amount
    if (orderTotal < promo.min_order_amount) {
      return Response.json(
        {
          error: `Minimum order amount is $${promo.min_order_amount}`,
          valid: false,
          minOrderAmount: promo.min_order_amount,
        },
        { status: 400 },
      );
    }

    // Check usage limit
    if (promo.usage_limit && promo.used_count >= promo.usage_limit) {
      return Response.json(
        { error: "Promotion code usage limit reached", valid: false },
        { status: 400 },
      );
    }

    // Check if user has already used this promotion
    const userUsage = await sql`
      SELECT id FROM user_promotions 
      WHERE user_id = ${session.user.id} 
        AND promotion_id = ${promo.id}
    `;

    if (userUsage.length > 0) {
      return Response.json(
        { error: "You have already used this promotion code", valid: false },
        { status: 400 },
      );
    }

    // Calculate discount
    let discountAmount = 0;

    if (promo.discount_type === "percentage") {
      discountAmount = (orderTotal * promo.discount_value) / 100;
      if (promo.max_discount) {
        discountAmount = Math.min(discountAmount, promo.max_discount);
      }
    } else if (promo.discount_type === "fixed_amount") {
      discountAmount = promo.discount_value;
    } else if (promo.discount_type === "free_delivery") {
      // Free delivery discount will be handled separately
      discountAmount = 0;
    }

    // Ensure discount doesn't exceed order total
    discountAmount = Math.min(discountAmount, orderTotal);

    return Response.json({
      valid: true,
      promotion: {
        id: promo.id,
        code: promo.code,
        name: promo.name,
        description: promo.description,
        discountType: promo.discount_type,
        discountAmount: parseFloat(discountAmount.toFixed(2)),
      },
    });
  } catch (error) {
    console.error("Failed to validate promotion:", error);
    return Response.json(
      { error: "Failed to validate promotion" },
      { status: 500 },
    );
  }
}
