import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission } from "@/lib/api-middleware";

export async function GET() {
  try {
    const { error, user } = await validatePermission("view:settings");
    if (error) return error;

    const business = await prisma.business.findUnique({
        where: { id: user!.businessId as string },
        include: {
            _count: {
                select: {
                    users: true,
                    stores: true,
                    invoices: true
                }
            }
        }
    });
    
    if (!business) {
        return NextResponse.json({ message: "Business not found" }, { status: 404 });
    }
    return NextResponse.json(business);
  } catch {
    return NextResponse.json(
      { message: "Failed to fetch business settings" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const { error, user } = await validatePermission("edit:business-settings");
    if (error) return error;

    const body = await req.json();
    const { 
        name, 
        email, 
        phone, 
        address, 
        currency, 
        logo,
        gstNumber,
        city,
        state,
        pincode 
    } = body;

    const business = await prisma.business.update({
      where: { id: user!.businessId as string },
      data: {
        name,
        email,
        phone,
        address,
        currency,
        logo,
        gstNumber,
        city,
        state,
        pincode
      },
    });

    return NextResponse.json(business);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Failed to update business settings" },
      { status: 500 }
    );
  }
}
