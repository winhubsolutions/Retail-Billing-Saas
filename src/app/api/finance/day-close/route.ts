import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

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

    const user = await prisma.user.findUnique({
      where: { id: payload.sub as string },
      select: { businessId: true },
    });

    if (!user || !user.businessId) {
      return NextResponse.json({ error: "User or business not found" }, { status: 404 });
    }


    const openSession = await prisma.dayClose.findFirst({
      where: { 
        businessId: user.businessId, 
        storeId: storeId || undefined,
        status: "OPEN" 
      },
      orderBy: { createdAt: "desc" }
    });

    let currentStats = null;
    if (openSession) {
      const sales = await prisma.invoice.groupBy({
        by: ['paymentMethod'],
        where: {
          businessId: user.businessId,
          storeId: openSession.storeId,
          createdAt: { gte: openSession.openedAt },
          status: "PAID"
        },
        _sum: {
          totalAmount: true
        },
        _count: {
          id: true
        }
      });

      const stats = {
        totalSales: 0,
        totalInvoices: 0,
        cashSales: 0,
        cardSales: 0,
        upiSales: 0,
        onlineSales: 0
      };

      sales.forEach(s => {
        const amount = s._sum?.totalAmount || 0;
        stats.totalSales += amount;
        stats.totalInvoices += s._count?.id || 0;
        if (s.paymentMethod === "CASH") stats.cashSales = amount;
        if (s.paymentMethod === "CARD") stats.cardSales = amount;
        if (s.paymentMethod === "UPI") stats.upiSales = amount;
        if ((s.paymentMethod as string) === "ONLINE") stats.onlineSales = amount;
      });

      currentStats = stats;
    }


    const history = await prisma.dayClose.findMany({
      where: { 
        businessId: user.businessId,
        storeId: storeId || undefined,
        status: "CLOSED"
      },
      orderBy: { closedAt: "desc" },
      take: 10
    });

    return NextResponse.json({ openSession, currentStats, history });
  } catch (error) {
    console.error("Day Close fetch error:", error);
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
      select: { id: true, businessId: true },
    });

    if (!user || !user.businessId) {
      return NextResponse.json({ error: "User or business not found" }, { status: 404 });
    }

    const { openingCash, storeId } = await req.json();

    if (openingCash === undefined || !storeId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }


    const existing = await prisma.dayClose.findFirst({
      where: { businessId: user.businessId, storeId, status: "OPEN" }
    });

    if (existing) {
      return NextResponse.json({ error: "A session is already open for this store" }, { status: 400 });
    }


    const session = await prisma.dayClose.create({
      data: {
        date: new Date(),
        openingCash: parseFloat(openingCash),
        openedBy: user.id,
        openedAt: new Date(),
        businessId: user.businessId,
        storeId,
        status: "OPEN"
      }
    });

    return NextResponse.json({ session });
  } catch (error) {
    console.error("Day Open error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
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
      select: { id: true },
    });

    interface DayCloseStats {
        totalSales: number;
        totalInvoices: number;
        cashSales: number;
        cardSales: number;
        upiSales: number;
        onlineSales: number;
    }

    const { id, actualCash, stats, notes } = await req.json() as { 
        id: string, 
        actualCash: string | number, 
        stats: DayCloseStats, 
        notes?: string 
    };

    if (!id || actualCash === undefined || !stats) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }


    const session = await prisma.dayClose.findUnique({ where: { id } });
    if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

    const actualCashValue = typeof actualCash === 'string' ? parseFloat(actualCash) : actualCash;
    const expectedCashValue = (session.openingCash || 0) + (stats.cashSales || 0);
    const cashVarianceValue = actualCashValue - expectedCashValue;


    const updated = await prisma.dayClose.update({
      where: { id },
      data: {
        totalSales: stats.totalSales,
        totalInvoices: stats.totalInvoices,
        cashSales: stats.cashSales,
        cardSales: stats.cardSales,
        upiSales: stats.upiSales,
        onlineSales: stats.onlineSales,
        expectedCash: expectedCashValue,
        actualCash: actualCashValue,
        cashVariance: cashVarianceValue,
        closedBy: user?.id,
        closedAt: new Date(),
        status: "CLOSED",
        notes
      }
    });

    return NextResponse.json({ session: updated });
  } catch (error) {
    console.error("Day Close error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
