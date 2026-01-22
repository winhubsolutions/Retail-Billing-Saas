import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/permissions";

export async function GET(_req: NextRequest) {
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
      select: { businessId: true, role: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!hasPermission(user.role, "view:products")) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    // Get products for the business to choose from for labels
    const products = await prisma.product.findMany({
      where: { businessId: user.businessId },
      select: {
        id: true,
        name: true,
        price: true,
        sku: true,
        barcode: true,
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Labels fetch error:", error);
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

    // Checking if they can create product labels (even if it's just printing, we might want to log it)
    // We added a placeholder permission or we can use manage:inventory
    if (!hasPermission(user.role, "manage:inventory")) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    const { productId, labelType, size, quantity } = await req.json();

    if (!productId || !labelType || !size || !quantity) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const label = await prisma.productLabel.create({
      data: {
        productId,
        labelType,
        size,
        quantity,
        printedBy: user.id,
        businessId: user.businessId,
      },
    });

    return NextResponse.json({ label });
  } catch (error) {
    console.error("Label logging error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
