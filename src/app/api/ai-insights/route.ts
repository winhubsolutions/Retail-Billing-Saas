import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateSession } from "@/lib/api-middleware";
import { AIService } from "@/lib/ai-service";

export async function GET() {
  try {
    const { error, user } = await validateSession();
    if (error) return error;

    const businessId = user!.businessId as string;

    // 1. Gather comprehensive data for AI analysis
    const products = await prisma.product.findMany({
      where: { businessId },
      select: { id: true, name: true, stock: true, minStock: true, price: true }
    });

    const lowStockItems = products.filter(p => p.stock <= (p.minStock || 5));

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const salesHistory = await prisma.invoiceItem.groupBy({
      by: ['productId'],
      where: {
        invoice: {
          businessId,
          createdAt: { gte: thirtyDaysAgo },
          status: "PAID"
        }
      },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 10
    });

    const totalRevenue = await prisma.invoice.aggregate({
      where: { businessId, status: "PAID" },
      _sum: { totalAmount: true }
    });

    const totalExpenses = await prisma.expense.aggregate({
      where: { businessId, status: "APPROVED" },
      _sum: { amount: true }
    });

    // 2. Prepare context for the AI
    const dataContext = {
      lowStock: lowStockItems.map(i => ({ name: i.name, stock: i.stock, min: i.minStock })),
      topSales: await Promise.all(salesHistory.map(async s => {
        const p = await prisma.product.findUnique({ where: { id: s.productId }, select: { name: true } });
        return { name: p?.name, units: s._sum.quantity };
      })),
      financials: {
        revenue: totalRevenue._sum.totalAmount || 0,
        expenses: totalExpenses._sum.amount || 0
      }
    };

    const systemPrompt = `You are a Senior Business Consultant AI.
    Analyze the following business data and provide exactly 3-4 ultra-strategic insights.
    
    Data: ${JSON.stringify(dataContext, null, 2)}
    
    Format your response AS A JSON ARRAY of objects with:
    {
      "type": "REORDER_SUGGESTION" | "FAST_MOVING_ITEM" | "PROFIT_SUMMARY" | "STRATEGIC_ADVICE",
      "title": "Short catchy title",
      "description": "Professional, data-driven explanation",
      "priority": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
      "data": {} // Any relevant supporting data
    }
    
    Be forensic and analytical. Use terms like "capital efficiency", "inventory velocity", "margin optimization".`;

    // 3. Request AI Insights
    let insights = [];
    try {
        const aiResponse = await AIService.generateResponse(businessId, [{ role: 'user', content: 'Generate my strategic insights enclave.' }], dataContext, systemPrompt);
        // Extract JSON from response (sometimes models wrap in markdown)
        const jsonStr = aiResponse.content.replace(/```json|```/g, '').trim();
        insights = JSON.parse(jsonStr);
    } catch (err) {
        console.error("AI Insights Generation Error:", err);
        // Fallback to basic logic if AI fails or not configured
        insights = [
            {
                type: "PROFIT_SUMMARY",
                title: "EQUILIBRIUM ANALYSIS",
                description: `Matrix Financials: Revenue at ₹${dataContext.financials.revenue.toLocaleString()} vs Recognized Expenses of ₹${dataContext.financials.expenses.toLocaleString()}. Operational net is stable.`,
                priority: "MEDIUM"
            },
            ...lowStockItems.slice(0, 2).map(i => ({
                type: "REORDER_SUGGESTION",
                title: `SKU ATTRITION: ${i.name}`,
                description: `Forensic scan detects stock depletion (${i.stock}/${i.minStock || 5}). Procure immediately to prevent commercial attrition.`,
                priority: "CRITICAL"
            })),
            {
                type: "STRATEGIC_ADVICE",
                title: "NODE OPTIMIZATION",
                description: "Terminal throughput suggests higher capital efficiency is possible via SKU rationalization in the current cycle.",
                priority: "LOW"
            }
        ];
    }

    return NextResponse.json({ insights });
  } catch (error) {
    console.error("AI Insights error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
