import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = await verifyJWT(token);
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const [customer, totalSpent, invoices] = await Promise.all([
      prisma.customer.findFirst({
        where: { 
            id: id,
            businessId: user.businessId as string
        },
        include: {
          _count: {
            select: { invoices: true }
          }
        }
      }),
      prisma.invoice.aggregate({
        where: { customerId: id },
        _sum: { totalAmount: true }
      }),
      prisma.invoice.findMany({
        where: { customerId: id },
        orderBy: { createdAt: 'desc' },
        take: 10
      })
    ]);

    if (!customer) return NextResponse.json({ message: "Customer not found" }, { status: 404 });

    return NextResponse.json({
      ...customer,
      totalSpent: totalSpent._sum.totalAmount || 0,
      recentInvoices: invoices
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Failed to fetch customer" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = await verifyJWT(token);
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { name, email, phone } = body;

    const customer = await prisma.customer.update({
      where: { 
        id: id,
        businessId: user.businessId as string 
      },
      data: {
        name,
        email,
        phone,
      },
    });

    return NextResponse.json(customer);
  } catch {
    return NextResponse.json({ message: "Failed to update customer" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = await verifyJWT(token);
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    // Check if customer has invoices
    const invoiceCount = await prisma.invoice.count({
        where: { customerId: id }
    });

    if (invoiceCount > 0) {
        return NextResponse.json({ message: "Cannot delete customer with existing invoices" }, { status: 400 });
    }

    await prisma.customer.delete({
      where: { 
        id: id,
        businessId: user.businessId as string
      },
    });
    return NextResponse.json({ message: "Customer deleted" });
  } catch {
    return NextResponse.json({ message: "Failed to delete customer" }, { status: 500 });
  }
}
