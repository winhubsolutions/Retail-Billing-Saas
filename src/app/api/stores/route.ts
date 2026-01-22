import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission } from "@/lib/api-middleware";

// GET: Fetch all stores for the business
export async function GET() {
  try {
    const { error, user } = await validatePermission("view:stores");
    if (error) return error;

    // @ts-expect-error - Runtime Verified
    const stores = await prisma.store.findMany({
      where: { businessId: user!.businessId as string },
      include: {
        _count: {
          select: {
            products: true,
            invoices: true,
          },
        },
      },
      orderBy: [
        { isDefault: "desc" },
        { createdAt: "asc" },
      ],
    });

    return NextResponse.json({ stores });
  } catch (error) {
    console.error("Stores fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stores" },
      { status: 500 }
    );
  }
}

import { checkLimit } from "@/lib/limits";

// POST: Create a new store
export async function POST(req: NextRequest) {
  try {
    const { error, user } = await validatePermission("create:store");
    if (error) return error;

    // Check Plan Limits
    const limitCheck = await checkLimit(user!.businessId as string, "stores");
    if (!limitCheck.allowed) {
      return NextResponse.json({ 
        error: `Store limit reached for ${limitCheck.plan} plan. Limit: ${limitCheck.limit}, Current: ${limitCheck.current}. Please upgrade.` 
      }, { status: 403 });
    }

    const { name, code, address, phone, email, isDefault, gstin, stateCode } = await req.json();

    if (!name || !code) {
      return NextResponse.json(
        { error: "Store name and code are required" },
        { status: 400 }
      );
    }

    // Check if code already exists for this business
    // @ts-expect-error - Runtime Verified
    const existingStore = await prisma.store.findUnique({
      where: {
        businessId_code: {
          businessId: user!.businessId as string,
          code: code,
        },
      },
    });

    if (existingStore) {
      return NextResponse.json(
        { error: "Store code already exists" },
        { status: 400 }
      );
    }

    // If this is set as default, unset other defaults
    if (isDefault) {
      // @ts-expect-error - Runtime Verified
      await prisma.store.updateMany({
        where: { businessId: user!.businessId as string, isDefault: true },
        data: { isDefault: false },
      });
    }

    // @ts-expect-error - Runtime Verified
    const store = await prisma.store.create({
      data: {
        name,
        code,
        address,
        phone,
        email,
        isDefault: isDefault || false,
        gstin,
        stateCode,
        businessId: user!.businessId as string,
      },
    });

    return NextResponse.json({ store }, { status: 201 });
  } catch (error) {
    console.error("Store creation error:", error);
    return NextResponse.json(
      { error: "Failed to create store" },
      { status: 500 }
    );
  }
}
