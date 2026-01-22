import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission } from "@/lib/api-middleware";

export async function PATCH(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const { id } = params;
    const { error, user } = await validatePermission("create:product");
    if (error) return error;

    const body = await req.json();
    const { name, email, phone, address } = body;

    const supplier = await prisma.supplier.update({
      where: {
        id,
        businessId: user!.businessId as string,
      },
      data: {
        name: name?.trim(),
        email: email || null,
        phone: phone || null,
        address: address || null,
      },
    });

    return NextResponse.json(supplier);
  } catch (error) {
    console.error("Update supplier error:", error);
    return NextResponse.json(
      { message: "Failed to update supplier" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const { id } = params;
    const { error, user } = await validatePermission("create:product");
    if (error) return error;

    // Check if supplier has associated products or purchases
    const [productCount, purchaseCount] = await Promise.all([
      prisma.product.count({ where: { supplierId: id } }),
      prisma.purchaseInvoice.count({ where: { supplierId: id } })
    ]);

    if (productCount > 0 || purchaseCount > 0) {
      return NextResponse.json(
        { message: "Cannot delete supplier with active commercial ties (products or purchases). Audit the assets first." },
        { status: 400 }
      );
    }

    await prisma.supplier.delete({
      where: {
        id,
        businessId: user!.businessId as string,
      }
    });

    return NextResponse.json({ message: "Supplier profile terminated" });
  } catch (error) {
    console.error("Delete supplier error:", error);
    return NextResponse.json(
      { message: "Failed to delete supplier" },
      { status: 500 }
    );
  }
}
