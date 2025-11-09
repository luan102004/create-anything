import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(req) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const timeframe = url.searchParams.get("timeframe") || "week";
    const role = url.searchParams.get("role") || session.user.role;

    // Calculate date range based on timeframe
    const getDateRange = (timeframe) => {
      const now = new Date();
      const ranges = {
        day: {
          start: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
          end: now,
        },
        week: {
          start: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
          end: now,
        },
        month: {
          start: new Date(now.getFullYear(), now.getMonth(), 1),
          end: now,
        },
        quarter: {
          start: new Date(
            now.getFullYear(),
            Math.floor(now.getMonth() / 3) * 3,
            1,
          ),
          end: now,
        },
        year: {
          start: new Date(now.getFullYear(), 0, 1),
          end: now,
        },
      };
      return ranges[timeframe] || ranges.week;
    };

    const { start, end } = getDateRange(timeframe);

    // Build base query condition based on user role
    let roleCondition = "";
    if (role === "restaurant") {
      const restaurantResult = await sql`
        SELECT id FROM restaurants WHERE owner_id = ${session.user.id}
      `;
      if (restaurantResult.length === 0) {
        return Response.json(
          { error: "Restaurant not found" },
          { status: 404 },
        );
      }
      roleCondition = `AND o.restaurant_id = ${restaurantResult[0].id}`;
    }

    // Revenue data
    const revenueQuery =
      timeframe === "day"
        ? sql`
          SELECT 
            EXTRACT(hour FROM o.created_at) as period,
            SUM(o.total) as revenue
          FROM orders o
          WHERE o.created_at >= ${start} 
            AND o.created_at <= ${end}
            AND o.status NOT IN ('cancelled')
            ${sql.raw(roleCondition)}
          GROUP BY EXTRACT(hour FROM o.created_at)
          ORDER BY period
        `
        : sql`
          SELECT 
            DATE(o.created_at) as period,
            SUM(o.total) as revenue
          FROM orders o
          WHERE o.created_at >= ${start} 
            AND o.created_at <= ${end}
            AND o.status NOT IN ('cancelled')
            ${sql.raw(roleCondition)}
          GROUP BY DATE(o.created_at)
          ORDER BY period
        `;

    const revenueData = await revenueQuery;

    // Orders data
    const ordersQuery =
      timeframe === "day"
        ? sql`
          SELECT 
            EXTRACT(hour FROM o.created_at) as period,
            COUNT(*) as orders
          FROM orders o
          WHERE o.created_at >= ${start} 
            AND o.created_at <= ${end}
            ${sql.raw(roleCondition)}
          GROUP BY EXTRACT(hour FROM o.created_at)
          ORDER BY period
        `
        : sql`
          SELECT 
            DATE(o.created_at) as period,
            COUNT(*) as orders
          FROM orders o
          WHERE o.created_at >= ${start} 
            AND o.created_at <= ${end}
            ${sql.raw(roleCondition)}
          GROUP BY DATE(o.created_at)
          ORDER BY period
        `;

    const ordersData = await ordersQuery;

    // Top menu items
    const topItemsData = await sql`
      SELECT 
        mi.name,
        SUM(oi.quantity) as value
      FROM order_items oi
      JOIN menu_items mi ON oi.menu_item_id = mi.id
      JOIN orders o ON oi.order_id = o.id
      WHERE o.created_at >= ${start} 
        AND o.created_at <= ${end}
        AND o.status NOT IN ('cancelled')
        ${sql.raw(roleCondition)}
      GROUP BY mi.name
      ORDER BY value DESC
      LIMIT 6
    `;

    // Hourly orders pattern
    const hourlyOrdersData = await sql`
      SELECT 
        EXTRACT(hour FROM o.created_at) as hour,
        COUNT(*) as orders
      FROM orders o
      WHERE o.created_at >= ${start} 
        AND o.created_at <= ${end}
        ${sql.raw(roleCondition)}
      GROUP BY EXTRACT(hour FROM o.created_at)
      ORDER BY hour
    `;

    // Summary statistics
    const summaryData = await sql`
      SELECT 
        COUNT(*) as total_orders,
        COALESCE(SUM(total), 0) as total_revenue,
        COALESCE(AVG(total), 0) as avg_order_value
      FROM orders o
      WHERE o.created_at >= ${start} 
        AND o.created_at <= ${end}
        AND o.status NOT IN ('cancelled')
        ${sql.raw(roleCondition)}
    `;

    // Get top selling item
    const topSellingItem = topItemsData.length > 0 ? topItemsData[0].name : "";

    // Calculate growth rate (compare with previous period)
    const prevStart = new Date(
      start.getTime() - (end.getTime() - start.getTime()),
    );
    const prevRevenue = await sql`
      SELECT COALESCE(SUM(total), 0) as revenue
      FROM orders o
      WHERE o.created_at >= ${prevStart} 
        AND o.created_at < ${start}
        AND o.status NOT IN ('cancelled')
        ${sql.raw(roleCondition)}
    `;

    const currentRevenue = summaryData[0]?.total_revenue || 0;
    const previousRevenue = prevRevenue[0]?.revenue || 0;
    const growthRate =
      previousRevenue > 0
        ? ((currentRevenue - previousRevenue) / previousRevenue) * 100
        : 0;

    // Format data for charts
    const formatPeriod = (period, timeframe) => {
      if (timeframe === "day") {
        return `${period}:00`;
      } else {
        const date = new Date(period);
        return date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
      }
    };

    const revenue = revenueData.map((item) => ({
      date: formatPeriod(item.period, timeframe),
      revenue: parseFloat(item.revenue || 0),
    }));

    const orders = ordersData.map((item) => ({
      date: formatPeriod(item.period, timeframe),
      orders: parseInt(item.orders || 0),
    }));

    const topItems = topItemsData.map((item) => ({
      name: item.name,
      value: parseInt(item.value),
    }));

    const hourlyOrders = Array.from({ length: 24 }, (_, i) => {
      const hourData = hourlyOrdersData.find((h) => parseInt(h.hour) === i);
      return {
        hour: `${i}:00`,
        orders: parseInt(hourData?.orders || 0),
      };
    });

    const response = {
      revenue,
      orders,
      topItems,
      hourlyOrders,
      summary: {
        totalRevenue: parseFloat(summaryData[0]?.total_revenue || 0),
        totalOrders: parseInt(summaryData[0]?.total_orders || 0),
        avgOrderValue: parseFloat(summaryData[0]?.avg_order_value || 0),
        topSellingItem,
        growthRate: parseFloat(growthRate.toFixed(2)),
      },
    };

    return Response.json(response);
  } catch (error) {
    console.error("Failed to fetch analytics:", error);
    return Response.json(
      { error: "Failed to fetch analytics" },
      { status: 500 },
    );
  }
}
