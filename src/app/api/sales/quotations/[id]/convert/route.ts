import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission, rateLimit } from "@/lib/api-middleware";

export async function POST(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const limitError = rateLimit(req);
    if (limitError) return limitError;

    const { error, user } = await validatePermission("create:invoice");
    if (error) return error;

    const { id } = params;

    const result = await prisma.$transaction(async (tx) => {
      // 1. Get Quotation
      const quotation = await (tx as any).quotation.findUnique({
        where: { id, businessId: user!.businessId },
        include: { items: true }
      });

      if (!quotation) throw new Error("Quotation not found");
      if (quotation.status === "CONVERTED") throw new Error("Quotation already converted to invoice");

      // 2. Map items for invoice
      const invoiceItems = quotation.items.map((item: any) => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
        gstRate: item.gstRate,
        taxAmount: item.taxAmount,
        total: item.total
      }));

      // 3. Create Invoice
      const invoice = await tx.invoice.create({
        data: {
          businessId: user!.businessId as string,
          storeId: quotation.storeId,
          customerId: quotation.customerId,
          invoiceNumber: `INV-${Date.now()}`,
          subTotal: quotation.subTotal,
          taxAmount: quotation.taxAmount,
          totalAmount: quotation.totalAmount,
          status: "UNPAID",
          paymentMethod: "CASH", // Default
          items: {
            create: invoiceItems.map((item: any) => ({
                productId: item.productId,
                quantity: item.quantity,
                price: item.price,
                gstRate: item.gstRate,
                taxAmount: item.taxAmount,
                total: item.total,
                discount: 0
            }))
          }
        }
      });

      // 4. Update Quotation Status
      await (tx as any).quotation.update({
        where: { id },
        data: { status: "CONVERTED" }
      });

      // 5. Update Stock
      for (const item of quotation.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } }
        });

        await tx.stockLog.create({
          data: {
            businessId: user!.businessId as string,
            storeId: quotation.storeId,
            productId: item.productId,
            type: "SALE",
            quantity: item.quantity,
            note: `Converted from Quotation ${quotation.quotationNumber || id}`
          }
        });
      }

      return invoice;
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Failed to convert quotation:", error);
    return NextResponse.json({ message: error.message || "Failed to convert quotation" }, { status: 500 });
  }
}
