import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { startOfDay, endOfDay, subDays, format } from "date-fns";
import { validateSession } from "@/lib/api-middleware";

export async function GET() {
  try {
    const { error, user } = await validateSession();
    if (error) return error;

    const businessId = user!.businessId as string;

    const now = new Date();
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);
    
    // 1. Summary Stats
    const totalRevenue = await prisma.invoice.aggregate({
      _sum: { totalAmount: true },
      where: { 
        businessId,
        status: "PAID" 
      }
    });

    const todayRevenue = await prisma.invoice.aggregate({
      _sum: { totalAmount: true },
      where: { 
        businessId,
        status: "PAID",
        createdAt: { gte: todayStart, lte: todayEnd }
      }
    });

    const totalInvoices = await prisma.invoice.count({
      where: { businessId }
    });

    const todayInvoices = await prisma.invoice.count({
      where: { 
        businessId,
        createdAt: { gte: todayStart, lte: todayEnd }
      }
    });

    // 2. Sales Trend (Last 7 days)
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = subDays(now, i);
      return {
        start: startOfDay(d),
        end: endOfDay(d),
        label: format(d, "EEE")
      };
    }).reverse();

    const trend = await Promise.all(last7Days.map(async (day) => {
      const revenue = await prisma.invoice.aggregate({
        _sum: { totalAmount: true },
        where: {
          businessId,
          status: "PAID",
          createdAt: { gte: day.start, lte: day.end }
        }
      });
      return {
        day: day.label,
        revenue: revenue._sum.totalAmount || 0
      };
    }));

    // 3. Top Products
    const topProductsRaw = await prisma.invoiceItem.groupBy({
      by: ["productId"],
      where: {
        invoice: { businessId, status: "PAID" }
      },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5
    });

    const topProducts = await Promise.all(topProductsRaw.map(async (item) => {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { category: true }
      });
      return {
        name: product?.name || "Unknown",
        quantity: item._sum.quantity || 0,
        category: product?.category?.name || "General",
        revenue: (item._sum.quantity || 0) * (product?.price || 0)
      };
    }));

    // 4. Payment Method Distribution
    const paymentMethods = await prisma.invoice.groupBy({
      by: ["paymentMethod"],
      where: { businessId, status: "PAID" },
      _count: { id: true },
      _sum: { totalAmount: true }
    });

    // 5. Low Stock Alerts (Using minStock)
    const allProducts = await prisma.product.findMany({ 
      where: { businessId },
      take: 100 
    });
    const lowStockManual = allProducts.filter((p) => p.stock <= (p.minStock || 5)).slice(0, 5);
    const lowStockCount = allProducts.filter((p) => p.stock <= (p.minStock || 5)).length;

    return NextResponse.json({
      summary: {
        totalRevenue: totalRevenue._sum.totalAmount || 0,
        todayRevenue: todayRevenue._sum.totalAmount || 0,
        totalInvoices,
        todayInvoices,
        lowStockCount
      },
      trend,
      topProducts,
      lowStockProducts: lowStockManual,
      paymentMethods: paymentMethods.map(m => ({
        method: m.paymentMethod,
        count: m._count.id,
        amount: m._sum.totalAmount || 0
      }))
    });
  } catch (error) {
    console.error("Stats API Error:", error);
    return NextResponse.json({ message: "Failed to fetch dashboard stats" }, { status: 500 });
  }
}
