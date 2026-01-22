import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { hasPermission, Role } from "@/lib/permissions";
import { Prisma, ExpenseStatus } from "@prisma/client";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token");

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await verifyJWT(token.value);
    if (!payload || !payload.sub) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const storeId = searchParams.get("storeId");
    const category = searchParams.get("category");
    const status = searchParams.get("status");

    const user = await prisma.user.findUnique({
      where: { id: payload.sub as string },
      select: { businessId: true, role: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!hasPermission(user.role as Role, "view:reports") && !hasPermission(user.role as Role, "view:dashboard")) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    if (!user.businessId) {
       return NextResponse.json({ error: "User is not associated with any business" }, { status: 400 });
    }

    const where: Prisma.ExpenseWhereInput = { businessId: user.businessId };
    if (storeId) where.storeId = storeId;
    if (category) where.category = category;
    if (status) where.status = status as ExpenseStatus; 

    const expenses = await prisma.expense.findMany({
      where,
      include: {
        store: {
          select: { name: true }
        }
      },
      orderBy: { date: "desc" },
    });

    return NextResponse.json(expenses);
  } catch (error) {
    console.error("Expenses fetch error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token");

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await verifyJWT(token.value);
    if (!payload || !payload.sub) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub as string },
      select: { id: true, businessId: true, role: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Role check - usually Managers and above can add expenses
    if (!hasPermission(user.role as Role, "manage:inventory")) {
       return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    const body: {
        amount: string;
        category: string;
        date: string;
        storeId?: string | null;
        isRecurring?: boolean;
        frequency?: string;
        paymentMethod?: string;
        reference?: string;
        description?: string;
        title?: string;
    } = await req.json();

    const { amount, category, date, storeId, isRecurring, frequency, paymentMethod, reference } = body;
    
    const title = body.description || body.title;
    const desc = body.reference || ""; 

    if (!title || !amount || !category || !date) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const expense = await (prisma.expense.create as any)({
      data: {
        title,
        amount: parseFloat(amount),
        category,
        date: new Date(date),
        description: desc || undefined,
        reference: reference || "",
        paymentMethod: paymentMethod || "CASH",
        isRecurring: isRecurring || false,
        frequency,
        businessId: user.businessId as string,
        storeId: storeId || undefined,
        createdBy: user.id,
        // Automatically approve for Owners/Admins
        status: (user.role === "OWNER" || user.role === "ADMIN") ? "APPROVED" : "PENDING"
      }
    });

    await logAudit({
        businessId: user.businessId as string,
        userId: user.id,
        action: "EXPENSE_CREATED",
        entity: "FINANCE",
        metadata: {
            expenseId: expense.id,
            amount: expense.amount,
            category: expense.category,
            title: expense.title
        },
        req
    });

    return NextResponse.json(expense);
  } catch (error) {
    console.error("Expense creation error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token");

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await verifyJWT(token.value);
    if (!payload || !payload.sub) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub as string },
      select: { id: true, businessId: true, role: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Only Managers and above can delete expenses
    if (!hasPermission(user.role as Role, "manage:inventory")) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const expenseId = searchParams.get("id");

    if (!expenseId) {
      return NextResponse.json({ error: "Expense ID is required" }, { status: 400 });
    }

    // Verify the expense belongs to the user's business
    const expense = await prisma.expense.findUnique({
      where: { id: expenseId },
      select: { businessId: true, title: true, amount: true }
    });

    if (!expense) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }

    if (expense.businessId !== user.businessId) {
      return NextResponse.json({ error: "Unauthorized to delete this expense" }, { status: 403 });
    }

    // Delete the expense
    await prisma.expense.delete({
      where: { id: expenseId }
    });

    await logAudit({
      businessId: user.businessId as string,
      userId: user.id,
      action: "EXPENSE_DELETED",
      entity: "FINANCE",
      metadata: {
        expenseId,
        title: expense.title,
        amount: expense.amount
      },
      req
    });

    return NextResponse.json({ success: true, message: "Expense deleted successfully" });
  } catch (error) {
    console.error("Expense deletion error:", error);
    return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 });
  }
}
