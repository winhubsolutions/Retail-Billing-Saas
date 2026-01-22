import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token");

  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const payload = await verifyJWT(token.value);
    
    if (!payload || !payload.sub) {
        return NextResponse.json({ message: "Invalid token" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
        where: { id: payload.sub as string },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            businessId: true,
            business: {
                select: {
                    subscription: {
                        select: {
                            plan: true
                        }
                    }
                }
            }
        }
    });

    const formattedUser = user ? {
        ...user,
        plan: (user as any).business?.subscription?.plan || "FREE"
    } : null;

    if (!user) {
        return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(formattedUser);
    
  } catch (error) {
    console.error("Auth check failed", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
