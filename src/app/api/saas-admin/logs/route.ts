import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    const user = await verifyJWT(token);
    if (!user || user.email !== "admin@stosnire.com") {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    // Fetch users sorted by updatedAt (proxy for activity)
    const logs = await prisma.user.findMany({
      orderBy: { updatedAt: 'desc' },
      take: 20,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        updatedAt: true,
        business: {
            select: { name: true }
        }
      }
    });

    // Map to a generic "Audit Log" format
    const formattedLogs = logs.map(u => ({
        id: u.id,
        action: "USER_ACTIVITY",
        description: `${u.role} active in ${u.business.name}`,
        user: u.name,
        timestamp: u.updatedAt
    }));

    return NextResponse.json(formattedLogs);
  } catch (error) {
    console.error("Failed to fetch global logs:", error);
    return NextResponse.json({ message: "Internal Error" }, { status: 500 });
  }
}
