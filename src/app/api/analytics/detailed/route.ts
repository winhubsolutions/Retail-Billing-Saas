import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { startOfDay, endOfDay, subDays, format, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";
import { validateSession } from "@/lib/api-middleware";

export async function GET() {
  try {
    const { error, user } = await validateSession();
    if (error) return error;

    const businessId = user!.businessId as string;
    const now = new Date();

    // 1. Sales Trend (Last 30 days)
    const thirtyDaysAgo = subDays(now, 29);
    const dateRange = eachDayOfInterval({ start: thirtyDaysAgo, end: now });

    const salesTrend = await Promise.all(dateRange.map(async (date) => {
      const revenue = await prisma.invoice.aggregate({
        _sum: { totalAmount: true },
        where: {
          businessId,
          status: "PAID",
          createdAt: { gte: startOfDay(date), lte: endOfDay(date) }
        }
      });
      return {
        date: format(date, "MMM dd"),
        revenue: revenue._sum.totalAmount || 0
      };
    }));

    // 2. Hourly Distribution (Last 24 hours of activity)
    // We group today's invoices by hour
    const todayInvoices = await prisma.invoice.findMany({
      where: {
        businessId,
        status: "PAID",
        createdAt: { gte: startOfDay(now), lte: endOfDay(now) }
      },
      select: { createdAt: true, totalAmount: true }
    });

    const hourlySales = Array.from({ length: 24 }).map((_, hour) => {
      const total = todayInvoices
        .filter(inv => new Date(inv.createdAt).getHours() === hour)
        .reduce((sum, inv) => sum + inv.totalAmount, 0);
      return { hour: `${hour}:00`, total };
    });

    // 3. Category Performance
    const categoryStatsRaw = await prisma.invoiceItem.findMany({
      where: {
        invoice: { businessId, status: "PAID" }
      },
      include: {
        product: {
          include: { category: true }
        }
      }
    });

    const categoryMap: Record<string, { value: number; count: number }> = {};
    categoryStatsRaw.forEach(item => {
      const catName = item.product?.category?.name || "Uncategorized";
      if (!categoryMap[catName]) categoryMap[catName] = { value: 0, count: 0 };
      categoryMap[catName].value += item.total;
      categoryMap[catName].count += item.quantity;
    });

    const categoryPerformance = Object.entries(categoryMap).map(([name, stats]) => ({
      name,
      ...stats
    })).sort((a, b) => b.value - a.value).slice(0, 5);

    // 4. Monthly Growth
    const currentMonthStart = startOfMonth(now);
    const lastMonthStart = startOfMonth(subDays(currentMonthStart, 1));
    const lastMonthEnd = endOfMonth(lastMonthStart);

    const currentMonthRev = await prisma.invoice.aggregate({
      _sum: { totalAmount: true },
      where: { businessId, status: "PAID", createdAt: { gte: currentMonthStart } }
    });

    const lastMonthRev = await prisma.invoice.aggregate({
      _sum: { totalAmount: true },
      where: { businessId, status: "PAID", createdAt: { gte: lastMonthStart, lte: lastMonthEnd } }
    });

    const cur = currentMonthRev._sum.totalAmount || 0;
    const prev = lastMonthRev._sum.totalAmount || 0;
    const growth = prev === 0 ? 100 : ((cur - prev) / prev) * 100;

    return NextResponse.json({
      salesTrend,
      hourlySales,
      categoryPerformance,
      metrics: {
        currentMonthRevenue: cur,
        lastMonthRevenue: prev,
        monthlyGrowth: growth.toFixed(1)
      }
    });
  } catch (err) {
    console.error("Analytics error:", err);
    return NextResponse.json({ message: "Analytics failed" }, { status: 500 });
  }
}
