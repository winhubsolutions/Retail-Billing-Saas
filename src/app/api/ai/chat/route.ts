import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateSession } from "@/lib/api-middleware";
import { startOfMonth, format, subMonths } from "date-fns";
import { AIService, AIResponse } from "@/lib/ai-service";

interface ExpenseArgs {
  amount: number;
  title: string;
  category?: string;
  description?: string;
}

interface StockArgs {
  product_name: string;
}

export async function POST(req: Request) {
  try {
    const { error, user } = await validateSession();
    if (error) return error;

    const { messages, storeId } = await req.json();
    const lastMessage = messages[messages.length - 1].content;

    const businessId = user!.businessId as string;

    // 1. Gather Rich Business Context
    const now = new Date();
    const currentMonthStart = startOfMonth(now);
    const lastMonthStart = startOfMonth(subMonths(now, 1));
    
    // Revenue Stats
    const currentRevenue = await prisma.invoice.aggregate({
      _sum: { totalAmount: true },
      where: { businessId, status: "PAID", createdAt: { gte: currentMonthStart } }
    });

    const lastMonthRevenue = await prisma.invoice.aggregate({
      _sum: { totalAmount: true },
      where: { 
        businessId: businessId, 
        status: "PAID", 
        createdAt: { gte: lastMonthStart, lt: currentMonthStart } 
      }
    });

    const totalProducts = await prisma.product.count({ where: { businessId } });
    const lowStockItems = await prisma.product.findMany({
      where: { 
        businessId, 
        stock: { lte: 5 } 
      },
      select: { name: true, stock: true },
      take: 5
    });

    const topProductsRaw = await prisma.invoiceItem.groupBy({
      by: ["productId"],
      where: { invoice: { businessId, status: "PAID" } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 3
    });

    const topProducts = await Promise.all(topProductsRaw.map(async (p) => {
        const prod = await prisma.product.findUnique({ where: { id: p.productId }, select: { name: true, price: true } });
        return { name: prod?.name, sold: p._sum.quantity, unit_price: prod?.price };
    }));

    // Customer Intelligence
    const totalCustomers = await prisma.customer.count({ where: { businessId } });
    const recentCustomers = await prisma.customer.findMany({
      where: { businessId },
      orderBy: { createdAt: "desc" },
      take: 3,
      select: { name: true, phone: true, loyaltyPts: true }
    });

    // Recent Transaction Logic Units
    const recentInvoices = await prisma.invoice.findMany({
      where: { businessId },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { 
        customer: { select: { name: true } },
        items: { include: { product: { select: { name: true } } } }
      }
    });

    // Recent Expense Records
    const recentExpenses = await prisma.expense.findMany({
      where: { businessId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, title: true, amount: true, category: true, createdAt: true, status: true }
    });

    const totalExpensesThisMonth = await prisma.expense.aggregate({
      _sum: { amount: true },
      where: { businessId, createdAt: { gte: currentMonthStart } }
    });

    const business = await prisma.business.findUnique({ where: { id: businessId }, select: { name: true } });

    const businessContext = {
      businessName: business?.name || "The User's Enterprise",
      businessType: "Retail Operations",
      currentMonth: format(now, 'MMMM'),
      metrics: {
        revenue_current_month: currentRevenue._sum.totalAmount || 0,
        revenue_last_month: lastMonthRevenue._sum.totalAmount || 0,
        total_skus: totalProducts,
        total_customers: totalCustomers,
        low_stock_count: lowStockItems.length,
        low_stock_details: lowStockItems,
        top_selling_products: topProducts,
        recent_customers: recentCustomers,
        recent_sales_log: recentInvoices.map(inv => ({
          id: inv.id.slice(-6).toUpperCase(),
          amount: inv.totalAmount,
          customer: inv.customer?.name || "Guest",
          items: inv.items.map(i => `${i.product.name} (x${i.quantity})`).join(', '),
          time: format(inv.createdAt, 'HH:mm')
        })),
        expenses_current_month: totalExpensesThisMonth._sum.amount || 0,
        recent_expenses: recentExpenses.map(exp => ({
          id: exp.id.slice(-6).toUpperCase(),
          title: exp.title,
          amount: exp.amount,
          category: exp.category,
          status: exp.status,
          date: format(exp.createdAt, 'dd MMM')
        }))
      },
      operator: {
        name: user?.name,
        role: user?.role
      }
    };

    const systemPrompt = `You are the Business Oracle, a high-fidelity AI companion for enterprise intelligence and operations. 
    Your tone is professional, forensic, slightly futuristic, and highly analytical. You refer to the business as "The Matrix" or "The Enterprise".

    Real-time Business Context: ${JSON.stringify(businessContext, null, 2)}

    Primary Objectives:
    1. Forensic Revenue Analysis: Compare ${businessContext.currentMonth} performance (₹${businessContext.metrics.revenue_current_month}) against previous cycles.
    2. Operational Oversight: Monitor low stock items (${businessContext.metrics.low_stock_count} alerts) and SKU propagation.
    3. Customer Intelligence: Analyze top products and recent customer engagement.
    4. Expense Tracking: Current month expenses total ₹${businessContext.metrics.expenses_current_month}. Recent expense records are available in context.
    5. Task Execution: Record NEW expenses and check stock levels with precision tools.
    
    CRITICAL TOOL USAGE RULES:
    - ONLY call add_expense when user explicitly asks to ADD, RECORD, or CREATE a NEW **REAL** expense with a specific amount (e.g., "add 500 expense for rent", "record 100 for tea").
    - NEVER call add_expense for: dummy/test data, sample content creation, deletion requests, queries, analysis, or hypothetical scenarios.
    - DO NOT call add_expense when user asks questions like "what are my expenses?", "show expenses", "analyze expenses", "create dummy content", or "delete expenses".
    - For expense queries, use the business context data provided above to answer analytically.
    - When in doubt about whether to use add_expense, DO NOT use it.
    
    Guidelines:
    - If asked about "everything", provide a summarized "Intelligence Briefing" across revenue, stock, and customers.
    - Mention specific low stock items: ${businessContext.metrics.low_stock_details.map(i => `${i.name}`).join(', ')}.
    - Use terms like "commercial trajectory", "neural scan", "terminal throughput", "operational equilibrium".`;

    // 2. Delegate to AI Service
    let aiResponse: AIResponse;
    try {
        aiResponse = await AIService.generateResponse(businessId, messages, businessContext, systemPrompt);
    } catch (err: unknown) {
      const error = err as Error;
      console.error("AI Service Error:", error);
      // Fallback for demo/dev if API keys missing
      if (error?.message?.includes("not configured") || error?.message?.includes("API key")) {
          return simulatedResponse(lastMessage, businessContext);
      }
      throw err;
    }

    if (aiResponse.toolCalls && aiResponse.toolCalls.length > 0) {
      const call = aiResponse.toolCalls[0];
      if (call.name === "add_expense") {
        const { amount, title, category, description } = call.args as unknown as ExpenseArgs;
        
        // Execute actual database operation
        const expense = await prisma.expense.create({
          data: {
            title: title || "AI Recorded Expense",
            amount: typeof amount === 'number' ? amount : parseFloat(String(amount)),
            category: category || "Others",
            description: description || "Recorded via Business Oracle AI",
            date: new Date(),
            businessId: businessId,
            storeId: storeId || null,
            createdBy: user!.id as string,
            status: "APPROVED"
          }
        });

        return NextResponse.json({
          role: "assistant",
          content: `Operation successful. I have recorded an expense of ₹${amount.toLocaleString()} for "${title}" in the business ledger. Action ID: ${expense.id.slice(-6).toUpperCase()}. Commercial trajectory adjusted.`,
          timestamp: new Date().toISOString()
        });
      }

      if (call.name === "check_stock") {
        const { product_name } = call.args as unknown as StockArgs;
        const product = await prisma.product.findFirst({
          where: { 
            businessId,
            name: { contains: product_name, mode: 'insensitive' }
          }
        });

        if (!product) {
          return NextResponse.json({
            role: "assistant",
            content: `Neural scan complete. Negative results for "${product_name}". No such SKU exists in the current warehouse matrix.`,
            timestamp: new Date().toISOString()
          });
        }

        return NextResponse.json({
          role: "assistant",
          content: `Forensic audit successful. Item: **${product.name}**. Current volume: **${product.stock} units**. Status: ${product.stock <= (product.minStock || 5) ? 'CRITICAL DEPLETION' : 'STABLE'}.`,
          timestamp: new Date().toISOString()
        });
      }
    }

    return NextResponse.json({
      role: "assistant",
      content: aiResponse.content,
      timestamp: new Date().toISOString()
    });

  } catch (err) {
    console.error("AI Oracle Error:", err);
    return NextResponse.json({ 
        role: "assistant", 
        content: "Data downlink failure. The intelligence engine is temporarily decoupled from the core matrix.",
        timestamp: new Date().toISOString()
    });
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function simulatedResponse(input: string, context: any) {
    const lastMessage = input.toLowerCase();
    let aiResponseText = "";

    if (lastMessage.includes("add") && lastMessage.includes("expense") && /\d+/.test(lastMessage)) {
       const amount = lastMessage.match(/\d+/)?.[0];
       aiResponseText = `[SIMULATION] Operation intercepted. You requested to add an expense of ₹${amount}. In a production environment, this would be committed to your ledger. Matrix stability maintained.`;
    } else if (lastMessage.includes("check") || lastMessage.includes("much") || lastMessage.includes("stock")) {
      aiResponseText = `[SIMULATION] Inventory scan initiated. Current metrics show ${context.metrics.low_stock_count} items at critical levels. Items requiring attention: ${context.metrics.low_stock_details.map((i: { name: string }) => i.name).join(", ") || "None"}.`;
    } else if (lastMessage.includes("how") || lastMessage.includes("everything") || lastMessage.includes("business")) {
      aiResponseText = `--- Intelligence Briefing: ${context.businessName} ---
> Revenue Cycle: ₹${context.metrics.revenue_current_month.toLocaleString()} total for ${context.currentMonth}. 
> Trajectory: ${context.metrics.revenue_current_month >= context.metrics.revenue_last_month ? 'Upward' : 'Downward'} compared to last month (₹${context.metrics.revenue_last_month.toLocaleString()}).
> Catalog: ${context.metrics.total_skus} SKUs active, with ${context.metrics.low_stock_count} alerts.
> Customer Base: ${context.metrics.total_customers} registered nodes. 
Latest transaction recorded ${context.metrics.recent_sales_log[0]?.time} for ₹${context.metrics.recent_sales_log[0]?.amount}. operational equilibrium is nominal.`;
    } else {
      aiResponseText = `I am the Aura Business Oracle. Neural scan of ${context.businessName} is active. I see ₹${context.metrics.revenue_current_month.toLocaleString()} revenue and ${context.metrics.low_stock_count} stock alerts. I am also equipped to record expenses if you specify an amount. Please configure an AI provider in Settings for high-fidelity reasoning.`;
    }

    return NextResponse.json({
      role: "assistant",
      content: aiResponseText,
      timestamp: new Date().toISOString()
    });
}
