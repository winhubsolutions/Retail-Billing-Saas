import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = await verifyJWT(token);
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    let taxConfig = await prisma.taxConfig.findUnique({
      where: { businessId: user.businessId as string }
    });

    // Create default if doesn't exist
    if (!taxConfig) {
      taxConfig = await prisma.taxConfig.create({
        data: {
          businessId: user.businessId as string,
          gstEnabled: false,
          defaultTax: 0
        }
      });
    }

    return NextResponse.json(taxConfig);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Failed to fetch tax config" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = await verifyJWT(token);
    if (!user || (user.role !== 'ADMIN' && user.role !== 'OWNER')) {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const { gstEnabled, gstNumber, defaultTax, cgst, sgst, igst } = body;

    const taxConfig = await prisma.taxConfig.upsert({
      where: { businessId: user.businessId as string },
      update: {
        gstEnabled,
        gstNumber,
        defaultTax: parseFloat(defaultTax || 0),
        cgst: parseFloat(cgst || 0),
        sgst: parseFloat(sgst || 0),
        igst: parseFloat(igst || 0)
      },
      create: {
        businessId: user.businessId as string,
        gstEnabled,
        gstNumber,
        defaultTax: parseFloat(defaultTax || 0),
        cgst: parseFloat(cgst || 0),
        sgst: parseFloat(sgst || 0),
        igst: parseFloat(igst || 0)
      }
    });

    return NextResponse.json(taxConfig);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Failed to update tax config" }, { status: 500 });
  }
}
