import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateSession } from "@/lib/api-middleware";

export async function GET(req: Request) {
  try {
    const { error, user } = await validateSession();
    if (error) return error;

    const { searchParams } = new URL(req.url);
    const customerId = searchParams.get("customerId");

    if (!customerId) {
      return NextResponse.json({ message: "Customer ID is required" }, { status: 400 });
    }

    const transactions = await prisma.loyaltyTransaction.findMany({
      where: { 
        customerId,
        businessId: user!.businessId as string
      },
      orderBy: { createdAt: "desc" },
      include: { invoice: { select: { invoiceNumber: true } } }
    });

    return NextResponse.json(transactions);
  } catch (error) {
    console.error("Loyalty Transactions GET Error:", error);
    return NextResponse.json({ message: "Failed to fetch loyalty transactions" }, { status: 500 });
  }
}
