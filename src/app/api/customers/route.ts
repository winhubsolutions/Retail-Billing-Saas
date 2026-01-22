import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission } from "@/lib/api-middleware";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const storeId = searchParams.get("storeId");

    const { error, user } = await validatePermission("view:customers");
    if (error) return error;

    const customers = await prisma.customer.findMany({
      where: {
        businessId: user!.businessId as string,
        storeId: storeId || undefined
      },
      include: {
        _count: {
          select: { invoices: true }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return NextResponse.json(customers);
  } catch {
    return NextResponse.json({ message: "Failed to fetch customers" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { error, user } = await validatePermission("create:customer");
    if (error) return error;

    const body = await req.json();
    const { name, email, phone, storeId } = body;

    const customer = await prisma.customer.create({
      data: {
        name,
        email,
        phone,
        businessId: user.businessId as string,
        storeId: storeId || null
      }
    });

    return NextResponse.json(customer);
  } catch (error: any) {
    console.error("Customer creation error:", error);
    if (error.code === 'P2002') {
        return NextResponse.json({ message: "A customer with this phone number already exists." }, { status: 400 });
    }
    return NextResponse.json({ message: "Failed to create customer" }, { status: 500 });
  }
}
