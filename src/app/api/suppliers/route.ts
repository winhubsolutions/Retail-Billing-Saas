import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission } from "@/lib/api-middleware";

export async function GET() {
  try {
    const { error, user } = await validatePermission("view:products");
    if (error) return error;

    const suppliers = await prisma.supplier.findMany({
      where: {
        businessId: user!.businessId as string,
      },
      include: {
        _count: {
          select: { products: true, purchases: true }
        }
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(suppliers);
  } catch (error) {
    console.error("Fetch suppliers error:", error);
    return NextResponse.json(
      { message: "Failed to fetch suppliers" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const { error, user } = await validatePermission("create:product");
    if (error) return error;

    const body = await req.json();
    const { name, email, phone, address } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { message: "Supplier name is required" },
        { status: 400 }
      );
    }

    const supplier = await prisma.supplier.create({
      data: {
        name: name.trim(),
        email: email || null,
        phone: phone || null,
        address: address || null,
        businessId: user!.businessId as string,
      },
    });

    return NextResponse.json(supplier);
  } catch (error) {
    console.error("Create supplier error:", error);
    return NextResponse.json(
      { message: "Failed to create supplier" },
      { status: 500 }
    );
  }
}
