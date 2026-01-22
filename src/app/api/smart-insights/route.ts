import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateSession } from "@/lib/api-middleware";
import { startOfMonth, subMonths } from "date-fns";

export async function GET() {
  try {
    const { error, user } = await validateSession();
    if (error) return error;

    const businessId = user!.businessId as string;
    const now = new Date();
    const currentMonthStart = startOfMonth(now);
    const lastMonthStart = startOfMonth(subMonths(now, 1));

    // Gather business data
    const [
      lowStockItems,
      currentRevenue,
      lastMonthRevenue,
      topProducts,
      recentExpenses,
      totalExpenses
    ] = await Promise.all([
      // Low stock products
      prisma.product.findMany({
        where: { 
          businessId, 
          stock: { lte: prisma.raw('COALESCE("minStock", 5)') }
        },
        select: { id: true, name: true, stock: true, minStock: true },
        take: 5
      }),
      
      // Current month revenue
      prisma.invoice.aggregate({
        _sum: { totalAmount: true },
        where: { businessId, status: "PAID", createdAt: { gte: currentMonthStart } }
      }),
      
      // Last month revenue
      prisma.invoice.aggregate({
        _sum: { totalAmount: true },
        where: { 
          businessId, 
          status: "PAID", 
          createdAt: { gte: lastMonthStart, lt: currentMonthStart } 
        }
      }),
      
      // Top selling products
      prisma.invoiceItem.groupBy({
        by: ["productId"],
        where: { invoice: { businessId, status: "PAID" } },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 3
      }),
      
      // Recent expenses
      prisma.expense.findMany({
        where: { businessId },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { amount: true, category: true }
      }),
      
      // Total expenses this month
      prisma.expense.aggregate({
        _sum: { amount: true },
        where: { businessId, createdAt: { gte: currentMonthStart } }
      })
    ]);

    // Generate insights based on data
    const insights = [];

    // 1. Low Stock Alerts
    if (lowStockItems.length > 0) {
      lowStockItems.forEach(item => {
        insights.push({
          type: "REORDER_SUGGESTION",
          title: `Low Stock: ${item.name}`,
          description: `Only ${item.stock} units remaining. Minimum threshold is ${item.minStock || 5} units. Consider reordering to avoid stockouts.`,
          priority: item.stock === 0 ? "CRITICAL" : item.stock <= 2 ? "HIGH" : "MEDIUM",
          actionLink: "/dashboard/catalog/products",
          actionLabel: "View Inventory"
        });
      });
    }

    // 2. Revenue Trend Analysis
    const currentRev = currentRevenue._sum.totalAmount || 0;
    const lastRev = lastMonthRevenue._sum.totalAmount || 0;
    const revChange = lastRev > 0 ? ((currentRev - lastRev) / lastRev) * 100 : 0;

    if (Math.abs(revChange) > 5) {
      insights.push({
        type: revChange > 0 ? "FAST_MOVING_ITEM" : "REVENUE_DROP",
        title: revChange > 0 ? "Revenue Growth Detected" : "Revenue Decline Alert",
        description: `Revenue ${revChange > 0 ? 'increased' : 'decreased'} by ${Math.abs(revChange).toFixed(1)}% compared to last month (₹${currentRev.toLocaleString()} vs ₹${lastRev.toLocaleString()}).`,
        priority: Math.abs(revChange) > 20 ? "HIGH" : "MEDIUM",
        actionLink: "/dashboard/analytics",
        actionLabel: "View Analytics"
      });
    }

    // 3. Top Products Insight
    if (topProducts.length > 0) {
      const topProduct = await prisma.product.findUnique({
        where: { id: topProducts[0].productId },
        select: { name: true }
      });
      
      if (topProduct) {
        insights.push({
          type: "FAST_MOVING_ITEM",
          title: `Best Seller: ${topProduct.name}`,
          description: `${topProduct.name} is your top-selling product with ${topProducts[0]._sum.quantity} units sold. Consider stocking more inventory.`,
          priority: "LOW",
          actionLink: "/dashboard/analytics",
          actionLabel: "View Report"
        });
      }
    }

    // 4. Expense Analysis
    const expenseAmount = totalExpenses._sum.amount || 0;
    if (expenseAmount > currentRev * 0.7) {
      insights.push({
        type: "EXPENSE_WARNING",
        title: "High Expense Ratio",
        description: `Expenses (₹${expenseAmount.toLocaleString()}) are ${((expenseAmount / currentRev) * 100).toFixed(0)}% of revenue. Review cost optimization opportunities.`,
        priority: "HIGH",
        actionLink: "/dashboard/finance/expenses",
        actionLabel: "Review Expenses"
      });
    }

    // 5. Profit Margin Insight
    const profit = currentRev - expenseAmount;
    const profitMargin = currentRev > 0 ? (profit / currentRev) * 100 : 0;
    
    insights.push({
      type: "PROFIT_SUMMARY",
      title: "Profit Margin Analysis",
      description: `Current profit margin is ${profitMargin.toFixed(1)}%. Net profit: ₹${profit.toLocaleString()}. ${profitMargin > 20 ? 'Excellent performance!' : profitMargin > 10 ? 'Healthy margins.' : 'Consider cost optimization.'}`,
      priority: profitMargin < 10 ? "HIGH" : "LOW",
      actionLink: "/dashboard/analytics",
      actionLabel: "View Details"
    });

    // Sort by priority
    const priorityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
    insights.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    return NextResponse.json({ insights: insights.slice(0, 5) });
  } catch (error) {
    console.error("Smart Insights error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
