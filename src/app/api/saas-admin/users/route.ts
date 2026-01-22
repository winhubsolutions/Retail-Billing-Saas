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

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      business: {
        select: { name: true }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: 100 // Limit for performance
  });

  return NextResponse.json(users);
}
