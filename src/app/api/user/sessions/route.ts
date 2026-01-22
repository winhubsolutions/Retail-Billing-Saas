import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

// GET: Fetch active sessions
export async function GET(req: NextRequest) {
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
      select: {
        lastLogin: true,
      },
    });

    // For now, return current session info
    // In production, you'd track sessions in a separate table
    const sessions = [
      {
        id: "current",
        device: "Current Device",
        browser: "Chrome",
        os: "Windows",
        lastActive: user?.lastLogin || new Date(),
        isCurrent: true,
      },
    ];

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error("Sessions fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch sessions" },
      { status: 500 }
    );
  }
}
