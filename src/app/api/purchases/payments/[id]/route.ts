import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission, rateLimit } from "@/lib/api-middleware";

export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const limitError = rateLimit(req);
    if (limitError) return limitError;

    const { error, user } = await validatePermission("create:purchase");
    if (error) return error;

    const { id } = params;

    const result = await prisma.$transaction(async (tx) => {
      // 1. Get payment details
      const payment = await (tx as any).purchasePayment.findUnique({
        where: { id },
        include: { purchase: true }
      });

      if (!payment) {
        throw new Error("Payment record not found");
      }

      if (payment.businessId !== user!.businessId) {
        throw new Error("Unauthorized access to payment record");
      }

      // 2. Reverse balance on invoice
      const updatedPurchase = await tx.purchaseInvoice.update({
        where: { id: payment.purchaseId },
        data: {
          balanceDue: { increment: payment.amount },
        },
      });

      // 3. Update Status
      const newStatus = updatedPurchase.balanceDue >= updatedPurchase.totalAmount ? "UNPAID" : "PARTIAL";
      await tx.purchaseInvoice.update({
        where: { id: payment.purchaseId },
        data: { status: newStatus },
      });

      // 4. Delete Payment
      await (tx as any).purchasePayment.delete({
        where: { id },
      });

      return { success: true };
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Failed to delete purchase payment:", error);
    return NextResponse.json({ message: error.message || "Failed to delete payment" }, { status: 500 });
  }
}
