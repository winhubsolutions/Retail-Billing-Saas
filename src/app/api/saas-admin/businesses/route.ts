import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

const SUPER_ADMIN_EMAIL = "admin@stosnire.com";

async function checkSuperAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token");
  if (!token) return false;
  
  const payload = await verifyJWT(token.value);
  if (!payload) return false;
  return payload.email === SUPER_ADMIN_EMAIL;
}

export async function GET(req: NextRequest) {
  if (!(await checkSuperAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const businesses = await prisma.business.findMany({
    include: {
      subscription: true,
      _count: {
        select: { users: true, stores: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return NextResponse.json(businesses);
}

export async function PUT(req: NextRequest) {
  if (!(await checkSuperAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const { businessId, plan, status } = await req.json();

    // Upsert subscription since it might not exist (optional One-to-One)
    const subscription = await prisma.subscription.upsert({
      where: { businessId },
      create: {
        businessId,
        plan: plan || "FREE",
        status: status || "active",
      },
      update: {
        plan: plan,
        status: status
      }
    });

    return NextResponse.json({ success: true, subscription });
  } catch (error) {
    console.error("Update Business Error:", error);
    return NextResponse.json({ error: "Failed to update business" }, { status: 500 });
  }
}
