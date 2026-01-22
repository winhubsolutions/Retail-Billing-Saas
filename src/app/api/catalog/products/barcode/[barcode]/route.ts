import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission } from "@/lib/api-middleware";

export async function GET(
  req: Request,
  props: { params: Promise<{ barcode: string }> }
) {
  try {
    const params = await props.params;
    const { barcode } = params;
    const { error, user } = await validatePermission("view:products");
    if (error) return error;

    const product = await prisma.product.findFirst({
      where: {
        businessId: user!.businessId as string,
        barcode: barcode,
      },
      include: {
        category: true,
        supplier: {
          select: {
            name: true
          }
        }
      }
    });

    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("Barcode lookup error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
