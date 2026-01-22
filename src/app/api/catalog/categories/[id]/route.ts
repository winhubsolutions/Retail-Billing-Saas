import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission } from "@/lib/api-middleware";
import { logAudit } from "@/lib/audit";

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
    const { name } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { message: "Category name is required" },
        { status: 400 }
      );
    }

    const category = await prisma.category.update({
      where: {
        id,
        businessId: user!.businessId as string,
      },
      data: {
        name: name.trim(),
      },
    });

    await logAudit({
        businessId: user!.businessId as string,
        userId: user!.id,
        action: "CATEGORY_UPDATED",
        entity: "CATALOG",
        metadata: {
            categoryId: category.id,
            name: category.name
        },
        req
    });

    return NextResponse.json(category);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error("Update category error:", error);
    if (error.code === 'P2002') {
      return NextResponse.json(
        { message: "A category with this name already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { message: "Failed to update category" },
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

    // Check if category has products
    const productCount = await prisma.product.count({
      where: { categoryId: id }
    });

    if (productCount > 0) {
      return NextResponse.json(
        { message: "Cannot delete category as it contains products. Reassign or delete the products first." },
        { status: 400 }
      );
    }

    const deletedCategory = await prisma.category.delete({
      where: {
        id,
        businessId: user!.businessId as string,
      }
    });

    await logAudit({
        businessId: user!.businessId as string,
        userId: user!.id,
        action: "CATEGORY_DELETED",
        entity: "CATALOG",
        metadata: {
            categoryId: id,
            name: deletedCategory.name
        },
        req
    });

    return NextResponse.json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error("Delete category error:", error);
    return NextResponse.json(
      { message: "Failed to delete category" },
      { status: 500 }
    );
  }
}
