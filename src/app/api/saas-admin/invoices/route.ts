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

    const invoices = await prisma.invoice.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: {
        business: {
          select: { name: true }
        }
      }
    });

    return NextResponse.json(invoices);
  } catch (error) {
    console.error("Failed to fetch global invoices:", error);
    return NextResponse.json({ message: "Internal Error" }, { status: 500 });
  }
}
