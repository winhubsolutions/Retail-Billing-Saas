import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = await verifyJWT(token);
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { name, email, phone, address } = body;

    const supplier = await prisma.supplier.update({
      where: { 
        id: id,
        businessId: user.businessId as string
      },
      data: {
        name,
        email,
        phone,
        address,
      },
    });

    return NextResponse.json(supplier);
  } catch {
    return NextResponse.json({ message: "Failed to update supplier" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = await verifyJWT(token);
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    // Check if supplier has products before deleting
    const productCount = await prisma.product.count({
        where: { supplierId: id }
    });

    if (productCount > 0) {
        return NextResponse.json({ 
            message: "Cannot delete supplier with active products. Reassign or delete products first." 
        }, { status: 400 });
    }

    await prisma.supplier.delete({
      where: { 
        id: id,
        businessId: user.businessId as string 
      },
    });
    return NextResponse.json({ message: "Supplier deleted" });
  } catch {
    return NextResponse.json({ message: "Failed to delete supplier" }, { status: 500 });
  }
}
