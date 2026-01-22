import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";

export async function GET(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = await verifyJWT(token);
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");

    const where: any = {};
    
    if (productId) {
      where.productId = productId;
      // Verify product belongs to user's business
      const product = await prisma.product.findFirst({
        where: { id: productId, businessId: user.businessId as string }
      });
      if (!product) {
        return NextResponse.json({ message: "Product not found" }, { status: 404 });
      }
    } else {
      // Get all logs for products in this business
      const products = await prisma.product.findMany({
        where: { businessId: user.businessId as string },
        select: { id: true }
      });
      where.productId = { in: products.map(p => p.id) };
    }

    const logs = await prisma.stockLog.findMany({
      where,
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true
          }
        }
      },
      orderBy: { createdAt: "desc" },
      take: 100
    });

    return NextResponse.json(logs);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Failed to fetch stock logs" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = await verifyJWT(token);
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { productId, type, quantity, reason } = body;

    // Verify product belongs to user's business
    const product = await prisma.product.findFirst({
      where: { id: productId, businessId: user.businessId as string }
    });

    if (!product) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    // Create log and update stock in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const log = await tx.stockLog.create({
        data: {
          productId,
          type,
          quantity: parseInt(quantity),
          reason,
          userId: user.id
        }
      });

      // Update product stock based on type
      let stockChange = 0;
      if (type === 'PURCHASE' || type === 'RETURN') {
        stockChange = parseInt(quantity);
      } else if (type === 'SALE' || type === 'DAMAGE' || type === 'ADJUSTMENT') {
        stockChange = -parseInt(quantity);
      }

      await tx.product.update({
        where: { id: productId },
        data: {
          stock: {
            increment: stockChange
          }
        }
      });

      return log;
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Failed to create stock log" }, { status: 500 });
  }
}
