import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendInvoiceEmail } from "@/lib/mail";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    // 1. Fetch Invoice with relations
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        items: { include: { product: true } },
        business: true,
        customer: true,
      }
    });

    if (!invoice) {
      return NextResponse.json({ message: "Invoice not found" }, { status: 404 });
    }

    if (!invoice.customer || !invoice.customer.email) {
      return NextResponse.json({ message: "Customer does not have an email address" }, { status: 400 });
    }

    // 2. Send Email
    await sendInvoiceEmail(invoice.customer.email, invoice, invoice.business);

    return NextResponse.json({ message: "Email sent successfully" });

  } catch (error) {
    console.error("Email error:", error);
    return NextResponse.json(
      { message: "Failed to send email" },
      { status: 500 }
    );
  }
}
