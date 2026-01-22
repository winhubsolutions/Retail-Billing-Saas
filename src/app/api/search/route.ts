import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth"; // Assuming authOptions exists or similar
import { getServerSession } from "next-auth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query || query.length < 2) {
      return NextResponse.json({ products: [], customers: [], invoices: [] });
    }

    // Search across Products, Customers, and Invoices
    const [products, customers, invoices] = await Promise.all([
      prisma.product.findMany({
        where: {
          OR: [
            { name: { contains: query } },
            { sku: { contains: query } },
          ],
        },
        take: 5,
        select: { id: true, name: true, sku: true, price: true }
      }),
      prisma.customer.findMany({
        where: {
          OR: [
            { name: { contains: query } },
            { phone: { contains: query } },
          ],
        },
        take: 5,
        select: { id: true, name: true, phone: true }
      }),
      prisma.invoice.findMany({
        where: {
          OR: [
            { invoiceNumber: { contains: query } },
          ],
        },
        take: 5,
        select: { id: true, invoiceNumber: true, totalAmount: true, createdAt: true }
      }),
    ]);

    return NextResponse.json({
      products,
      customers,
      invoices,
    });
  } catch (error) {
    console.error("Global Search Error:", error);
    return NextResponse.json({ message: "Search failed" }, { status: 500 });
  }
}
