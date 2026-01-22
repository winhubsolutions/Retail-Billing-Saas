import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission, validateBody, rateLimit } from "@/lib/api-middleware";
import { quotationSchema } from "@/validations";

export async function GET(req: NextRequest) {
  try {
    const limitError = rateLimit(req);
    if (limitError) return limitError;

    const { error, user } = await validatePermission("view:invoices"); // Assuming same permission or similar
    if (error) return error;

    const { searchParams } = new URL(req.url);
    const storeId = searchParams.get("storeId");

    const quotations = await prisma.quotation.findMany({
      where: {
        businessId: user!.businessId as string,
        ...(storeId ? { storeId } : {}),
      },
      include: {
        customer: true,
        items: {
          include: {
            product: true
          }
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(quotations);
  } catch (error) {
    console.error("Failed to fetch quotations:", error);
    return NextResponse.json({ message: "Failed to fetch quotations" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const limitError = rateLimit(req);
    if (limitError) return limitError;

    const { error: permError, user } = await validatePermission("create:invoice");
    if (permError) return permError;

    const { error: valError, data } = await validateBody(req, quotationSchema);
    if (valError) return valError;

    const { 
        customerId, 
        items, 
        storeId,
        validUntil,
        status
    } = data!;

    let grandTotal = 0;
    let grandTax = 0;

    const quotationItemsData = items.map((item) => {
      const rate = item.gstRate || 0;
      let lineTax = 0;
      let lineBasePrice = 0;
      let lineTotal = 0;

      if (item.inclusiveTax) {
        lineTotal = item.price * item.quantity;
        lineBasePrice = item.price / (1 + rate / 100);
        lineTax = lineTotal - (lineBasePrice * item.quantity);
      } else {
        lineBasePrice = item.price;
        lineTax = (item.price * item.quantity * rate) / 100;
        lineTotal = (item.price * item.quantity) + lineTax;
      }

      grandTax += lineTax;
      grandTotal += lineTotal;

      return {
        productId: item.id,
        quantity: item.quantity,
        price: item.price,
        gstRate: rate,
        taxAmount: lineTax,
        total: lineTotal,
        discount: 0
      };
    });

    const quotation = await prisma.quotation.create({
      data: {
        quotationNumber: `QTN-${Date.now()}`,
        subTotal: grandTotal - grandTax,
        taxAmount: grandTax,
        discount: 0,
        totalAmount: grandTotal,
        status: status || "DRAFT",
        businessId: user!.businessId as string,
        storeId: storeId || null,
        customerId: customerId || null,
        validUntil: validUntil ? new Date(validUntil) : null,
        items: {
          create: quotationItemsData,
        },
      },
      include: {
        items: {
          include: {
            product: true
          }
        },
        customer: true,
      },
    });

    return NextResponse.json(quotation);

  } catch (error: any) {
    console.error("Quotation creation failed:", error);
    return NextResponse.json({ 
      message: error.message || "Failed to create quotation",
    }, { status: 500 });
  }
}
