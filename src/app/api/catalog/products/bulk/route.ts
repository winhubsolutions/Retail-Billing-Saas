import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission } from "@/lib/api-middleware";

export async function POST(req: Request) {
  try {
    const { error, user } = await validatePermission("create:product");
    if (error) return error;

    const products = await req.json();

    if (!Array.isArray(products)) {
      return NextResponse.json({ message: "Payload must be an array of products" }, { status: 400 });
    }

    const createdProducts = await prisma.$transaction(async (tx) => {
      const results = [];
      for (const p of products) {
        // Resolve category name to ID
        let categoryId = null;
        const categoryName = p.category || "General";
        
        const cat = await tx.category.upsert({
          where: {
            businessId_name: {
              businessId: user.businessId as string,
              name: categoryName
            }
          },
          update: {},
          create: {
            businessId: user.businessId as string,
            name: categoryName
          }
        });
        categoryId = cat.id;

        const product = await tx.product.create({
          data: {
            name: p.name,
            price: parseFloat(p.price) || 0,
            costPrice: p.costPrice ? parseFloat(p.costPrice) : 0,
            stock: parseInt(p.stock) || 0,
            minStock: parseInt(p.minStock) || 5,
            categoryId,
            description: p.description || "",
            sku: p.sku || "",
            barcode: p.barcode || "",
            hsnCode: p.hsnCode || "",
            gstRate: parseFloat(p.gstRate) || 0,
            inclusiveTax: Boolean(p.inclusiveTax),
            businessId: user.businessId as string,
            storeId: p.storeId || null,
            supplierId: p.supplierId || null,
          }
        });
        results.push(product);
      }
      return results;
    });

    return NextResponse.json({ 
        message: `Successfully imported ${createdProducts.length} products`,
        count: createdProducts.length 
    });
  } catch (error: unknown) {
    console.error("Bulk Import Error:", error);
    const message = error instanceof Error ? error.message : "Failed to import products";
    return NextResponse.json({ message }, { status: 500 });
  }
}
