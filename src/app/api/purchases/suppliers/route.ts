import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission } from "@/lib/api-middleware";
import { logAudit } from "@/lib/audit";

export async function GET() {
  try {
    const { error, user } = await validatePermission("view:suppliers");
    if (error) return error;

    const suppliers = await prisma.supplier.findMany({
      where: {
        businessId: user!.businessId as string
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(suppliers);
  } catch {
    return NextResponse.json(
      { message: "Failed to fetch suppliers" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const { error, user } = await validatePermission("create:supplier");
    if (error) return error;

    const body = await req.json();
    const { name, email, phone, address } = body;

    const supplier = await prisma.supplier.create({
      data: {
        name,
        email,
        phone,
        address,
        businessId: user.businessId as string,
      },
    });

    await logAudit({
        businessId: user.businessId as string,
        userId: user.id,
        action: "SUPPLIER_CREATED",
        entity: "PURCHASES",
        metadata: {
            supplierId: supplier.id,
            name: supplier.name,
            email: supplier.email
        },
        req
    });

    return NextResponse.json(supplier);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Failed to create supplier" }, { status: 500 });
  }
}
