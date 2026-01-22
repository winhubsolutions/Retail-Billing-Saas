import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import * as bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const currentUser = await verifyJWT(token);
    if (!currentUser || currentUser.role !== 'ADMIN') {
        return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const { name, email, password, role, storeIds } = body;

    const updateData: any = {
      name,
      email,
      role,
    };

    if (password && password.trim() !== "") {
      updateData.password = await bcrypt.hash(password, 10);
    }

    // Use a transaction to ensure atomic update of user and their store assignments
    const user = await prisma.$transaction(async (tx) => {
        // 1. Update user basic info
        const updatedUser = await tx.user.update({
            where: { 
                id: id,
                businessId: currentUser.businessId as string 
            },
            data: updateData,
        });

        // 2. Delete existing store assignments
        await tx.userStore.deleteMany({
            where: { userId: id }
        });

        // 3. Create new store assignments
        if (storeIds && storeIds.length > 0) {
            await tx.userStore.createMany({
                data: storeIds.map((sid: string, index: number) => ({
                    userId: id,
                    storeId: sid,
                    isDefault: index === 0
                }))
            });
        }

        return updatedUser;
    });

    const refreshedUser = await prisma.user.findUnique({
        where: { id: user.id },
        include: { userStores: true }
    });

    return NextResponse.json(refreshedUser);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Failed to update user" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const currentUser = await verifyJWT(token);
    if (!currentUser || currentUser.role !== 'ADMIN') {
        return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    // Prevent self-deletion
    if (currentUser.sub === id) {
        return NextResponse.json({ message: "You cannot delete yourself" }, { status: 400 });
    }

    // Ensure we only delete users from the same business
    await prisma.user.delete({
      where: { 
        id: id,
        businessId: currentUser.businessId as string 
      },
    });

    return NextResponse.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Failed to delete user" }, { status: 500 });
  }
}
