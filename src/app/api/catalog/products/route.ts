import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission } from "@/lib/api-middleware";
import { logAudit } from "@/lib/audit";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const storeId = searchParams.get("storeId");

    const { error, user } = await validatePermission("view:products");
    if (error) return error;

    const products = await prisma.product.findMany({
      where: {
        businessId: user!.businessId as string,
        storeId: storeId || undefined,
      },
      include: {
        supplier: {
            select: {
                name: true
            }
        }
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(products);
  } catch {                                            
    return NextResponse.json(
      { message: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const { error, user } = await validatePermission("create:product");
    if (error) return error;

    const body = await req.json();
    const { 
      name, 
      price, 
      costPrice,
      stock, 
      minStock,
      category, // This might be a name (from text input)
      description, 
      sku, 
      barcode,
      hsnCode,
      gstRate,
      inclusiveTax,
      image,
      supplierId,
      storeId
    } = body;

    // Smart Category Logic: Resolve category name to ID
    let categoryId = null;
    if (category && category.trim()) {
      const businessId = user.businessId as string;
      const categoryName = category.trim();
      
      // Try to find existing category or create a new one
      const cat = await prisma.category.upsert({
        where: {
          businessId_name: {
            businessId,
            name: categoryName
          }
        },
        update: {},
        create: {
          businessId,
          name: categoryName
        }
      });
      categoryId = cat.id;
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        sku,
        price: parseFloat(price),
        costPrice: costPrice ? parseFloat(costPrice) : 0,
        stock: parseInt(stock || 0),
        minStock: minStock ? parseInt(minStock) : 5,
        categoryId,
        barcode: barcode || null,
        hsnCode,
        image,
        gstRate: gstRate ? parseFloat(gstRate) : 0,
        inclusiveTax: !!inclusiveTax,
        businessId: user.businessId as string,
        supplierId: supplierId || null,
        storeId: storeId || null,
      },
    });

    await logAudit({
        businessId: user!.businessId as string,
        userId: user!.id,
        action: "PRODUCT_CREATED",
        entity: "CATALOG",
        metadata: {
            productId: product.id,
            sku: product.sku,
            name: product.name,
            initialStock: product.stock
        },
        req
    });

    return NextResponse.json(product);
  } catch (error: any) {
    console.error("Product creation error:", error);
    if (error && error.code === 'P2002') {
        const field = error.meta?.target?.[0] || 'field';
        return NextResponse.json({ message: `A product with this ${field} already exists.` }, { status: 409 });
    }
    const message = error instanceof Error ? error.message : "Failed to create product";
    return NextResponse.json({ message }, { status: 500 });
  }
}
