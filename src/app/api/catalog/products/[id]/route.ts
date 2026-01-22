import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { logAudit } from "@/lib/audit";

export async function GET(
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

    const product = await prisma.product.findFirst({
      where: { 
        id: id,
        businessId: user.businessId as string
      },
    });
    if (!product) return NextResponse.json({ message: "Product not found" }, { status: 404 });
    return NextResponse.json(product);
  } catch {
    return NextResponse.json({ message: "Failed to fetch product" }, { status: 500 });
  }
}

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
    const { 
      name, 
      price, 
      costPrice,
      stock, 
      minStock,
      category, // This might be a name
      description, 
      sku, 
      barcode,
      hsnCode,
      gstRate,
      inclusiveTax,
      image,
      supplierId
    } = body;

    // Smart Category Logic
    let categoryId = undefined;
    if (category !== undefined) {
      if (category && category.trim()) {
        const businessId = user.businessId as string;
        const categoryName = category.trim();
        const cat = await prisma.category.upsert({
          where: { businessId_name: { businessId, name: categoryName } },
          update: {},
          create: { businessId, name: categoryName }
        });
        categoryId = cat.id;
      } else {
        categoryId = null; // Clear category if empty string provided
      }
    }

    const product = await prisma.product.update({
      where: { 
        id: id,
        businessId: user.businessId as string
      },
      data: {
        name,
        price: price ? parseFloat(price) : undefined,
        costPrice: costPrice ? parseFloat(costPrice) : undefined,
        stock: stock !== undefined ? parseInt(stock) : undefined,
        minStock: minStock ? parseInt(minStock) : undefined,
        categoryId,
        description,
        sku,
        barcode,
        hsnCode,
        gstRate: gstRate ? parseFloat(gstRate) : undefined,
        inclusiveTax: inclusiveTax !== undefined ? Boolean(inclusiveTax) : undefined,
        image,
        supplierId: supplierId || undefined,
      },
    });

    await logAudit({
        businessId: user.businessId as string,
        userId: user.id,
        action: "PRODUCT_UPDATED",
        entity: "CATALOG",
        metadata: {
            productId: product.id,
            sku: product.sku,
            name: product.name
        },
        req
    });

    return NextResponse.json(product);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error("Product update error:", error);
    return NextResponse.json({ message: "Failed to update product" }, { status: 500 });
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

    const deletedProduct = await prisma.product.delete({
      where: { 
        id: id,
        businessId: user.businessId as string 
      },
    });

    await logAudit({
        businessId: user.businessId as string,
        userId: user.id,
        action: "PRODUCT_DELETED",
        entity: "CATALOG",
        metadata: {
            productId: id,
            sku: deletedProduct.sku,
            name: deletedProduct.name
        },
        req
    });

    return NextResponse.json({ message: "Product deleted" });
  } catch {
    return NextResponse.json({ message: "Failed to delete product" }, { status: 500 });
  }
}
