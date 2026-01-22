import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission } from "@/lib/api-middleware";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const entity = searchParams.get("entity");
    const action = searchParams.get("action");
    const userId = searchParams.get("userId");

    const { error, user } = await validatePermission("view:reports");
    if (error) return error;

    const auditLogs = await prisma.auditLog.findMany({
      where: {
        businessId: user!.businessId as string,
        entity: entity || undefined,
        action: action || undefined,
        userId: userId || undefined,
      },
      include: {
        user: {
            select: {
                name: true,
                email: true,
                role: true
            }
        }
      },
      orderBy: {
        createdAt: "desc"
      },
      take: 100 // Enterprise-grade limit for performance
    });

    return NextResponse.json(auditLogs);
  } catch (error) {
    console.error("Audit fetch failure:", error);
    return NextResponse.json({ message: "Failed to fetch forensic logs" }, { status: 500 });
  }
}
