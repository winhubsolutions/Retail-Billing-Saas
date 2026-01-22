import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { Role } from "@/lib/permissions";

// GET: Fetch payment gateway configuration
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token");

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await verifyJWT(token.value);
    if (!payload || !payload.sub) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const userId = payload.sub as string;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { businessId: true },
    });

    if (!user || !user.businessId) {
      return NextResponse.json({ error: "User or business not found" }, { status: 404 });
    }

    let paymentGateway = await prisma.paymentGateway.findUnique({
      where: { businessId: user.businessId },
    });

    // Create default config if none exists
    if (!paymentGateway) {
      paymentGateway = await prisma.paymentGateway.create({
        data: {
          businessId: user.businessId,
          razorpayEnabled: false,
          stripeEnabled: false,
          paypalEnabled: false,
          upiEnabled: true,
        },
      });
    }

    return NextResponse.json(paymentGateway);
  } catch (error) {
    console.error("Payment gateway fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch payment gateway settings" },
      { status: 500 }
    );
  }
}

// PUT: Update payment gateway configuration
export async function PUT(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token");

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await verifyJWT(token.value);
    if (!payload || !payload.sub) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const userId = payload.sub as string;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { businessId: true, role: true },
    });

    if (!user || !user.businessId) {
      return NextResponse.json({ error: "User or business not found" }, { status: 404 });
    }

    const userRole = user.role as Role;
    if (userRole !== "ADMIN" && userRole !== "OWNER" && userRole !== "SAAS_ADMIN") {
      return NextResponse.json(
        { error: "Only admins or owners can update payment gateway settings" },
        { status: 403 }
      );
    }

    const data = await req.json();

    const paymentGateway = await prisma.paymentGateway.upsert({
      where: { businessId: user.businessId },
      update: data,
      create: {
        businessId: user.businessId,
        ...data,
      },
    });

    return NextResponse.json({
      message: "Payment gateway settings updated successfully",
      paymentGateway,
    });
  } catch (error) {
    console.error("Payment gateway update error:", error);
    return NextResponse.json(
      { error: "Failed to update payment gateway settings" },
      { status: 500 }
    );
  }
}
