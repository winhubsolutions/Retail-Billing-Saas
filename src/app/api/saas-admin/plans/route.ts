import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/plans";

// Authenticate helper
async function authenticateAdmin() {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return null;
    const user = await verifyJWT(token);
    if (!user || user.email !== "admin@stosnire.com") return null;
    return user;
}

export async function GET() {
    try {
        // GET plans should be public for landing page
        // But seed/management logic can still use admin check if needed for modifications
        // For now, allow public read.

        let plans = await (prisma as any).planTier.findMany({
            orderBy: { price: 'asc' }
        });

        // Seed if empty
        if (plans.length === 0) {
            for (const p of PLANS) {
                await (prisma as any).planTier.create({
                    data: {
                        id: p.id,
                        name: p.name,
                        price: p.price,
                        period: p.period,
                        description: p.description,
                        features: p.features,
                        limits: p.limits,
                        color: p.color,
                        popular: p.popular
                    }
                });
            }
            plans = await (prisma as any).planTier.findMany({
                orderBy: { price: 'asc' }
            });
        }

        return NextResponse.json(plans);
    } catch (error: any) {
        console.error("Fetch plans error:", error);
        return NextResponse.json({ message: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        if (!await authenticateAdmin()) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const data = await req.json();
        
        // Validation
        if (!data.id || !data.name || data.price === undefined) {
            return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
        }

        const plan = await (prisma as any).planTier.create({
            data: {
                id: data.id,
                name: data.name,
                price: parseFloat(data.price),
                period: data.period || "monthly",
                description: data.description,
                features: data.features || [],
                limits: data.limits || {},
                color: data.color || "bg-blue-600",
                popular: !!data.popular
            }
        });

        return NextResponse.json(plan);
    } catch (error: any) {
        console.error("Create plan error:", error);
        return NextResponse.json({ message: error.message }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    try {
        if (!await authenticateAdmin()) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const data = await req.json();
        const { id, ...updateData } = data;

        if (!id) return NextResponse.json({ message: "ID is required" }, { status: 400 });

        const plan = await (prisma as any).planTier.update({
            where: { id },
            data: {
                ...updateData,
                price: updateData.price !== undefined ? parseFloat(updateData.price) : undefined,
                popular: updateData.popular !== undefined ? !!updateData.popular : undefined
            }
        });

        return NextResponse.json(plan);
    } catch (error: any) {
        console.error("Update plan error:", error);
        return NextResponse.json({ message: error.message }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        if (!await authenticateAdmin()) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (!id) return NextResponse.json({ message: "ID is required" }, { status: 400 });

        await (prisma as any).planTier.delete({
            where: { id }
        });

        return NextResponse.json({ message: "Plan deleted successfully" });
    } catch (error: any) {
        console.error("Delete plan error:", error);
        return NextResponse.json({ message: error.message }, { status: 500 });
    }
}
