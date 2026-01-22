import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission, validateBody, rateLimit } from "@/lib/api-middleware";
import { z } from "zod";

const paymentSchema = z.object({
  purchaseId: z.string(),
  amount: z.number().positive(),
  paymentMethod: z.string(),
  reference: z.string().optional(),
  note: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const limitError = rateLimit(req);
    if (limitError) return limitError;

    const { error, user } = await validatePermission("view:purchases");
    if (error) return error;

    const { searchParams } = new URL(req.url);
    const purchaseId = searchParams.get("purchaseId");

    const payments = await prisma.purchasePayment.findMany({
      where: {
        businessId: user!.businessId as string,
        ...(purchaseId ? { purchaseId } : {}),
      },
      include: {
        purchase: {
          select: { invoiceNumber: true, totalAmount: true }
        }
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(payments);
  } catch (error) {
    console.error("Failed to fetch purchase payments:", error);
    return NextResponse.json({ message: "Failed to fetch payments" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const limitError = rateLimit(req);
    if (limitError) return limitError;

    const { error: permError, user } = await validatePermission("create:purchase");
    if (permError) return permError;

    const { error: valError, data } = await validateBody(req, paymentSchema);
    if (valError) return valError;

    const { purchaseId, amount, paymentMethod, reference, note } = data!;

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Payment
      const payment = await tx.purchasePayment.create({
        data: {
          businessId: user!.businessId as string,
          purchaseId,
          amount,
          paymentMethod,
          reference,
          note,
        },
      });

      // 2. Update Purchase Balance
      const purchase = await tx.purchaseInvoice.update({
        where: { id: purchaseId },
        data: {
          balanceDue: { decrement: amount },
        },
      });

      // 3. Update Status
      const newStatus = purchase.balanceDue <= 0 ? "PAID" : "PARTIAL";
      await tx.purchaseInvoice.update({
        where: { id: purchaseId },
        data: { status: newStatus },
      });

      return payment;
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Payment registration failed:", error);
    return NextResponse.json({ message: "Failed to register payment" }, { status: 500 });
  }
}