import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission } from "@/lib/api-middleware";
import { logAudit } from "@/lib/audit";

export async function GET() {
  try {
    const { error, user } = await validatePermission("view:products");
    if (error) return error;

    const categories = await prisma.category.findMany({
      where: {
        businessId: user!.businessId as string,
      },
      include: {
        _count: {
          select: { products: true }
        }
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error("Fetch categories error:", error);
    return NextResponse.json(
      { message: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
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

    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        businessId: user!.businessId as string,
      },
    });

    await logAudit({
        businessId: user!.businessId as string,
        userId: user!.id,
        action: "CATEGORY_CREATED",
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
    console.error("Create category error:", error);
    if (error.code === 'P2002') {
      return NextResponse.json(
        { message: "A category with this name already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { message: "Failed to create category" },
      { status: 500 }
    );
  }
}
