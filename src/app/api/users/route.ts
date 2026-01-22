import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import * as bcrypt from "bcryptjs";
import { validatePermission } from "@/lib/api-middleware";

export async function GET() {
  try {
    const { error, user: currentUser } = await validatePermission("view:team");
    if (error) return error;

    const users = await prisma.user.findMany({
      where: {
        businessId: currentUser!.businessId as string
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        businessId: true,
        createdAt: true,
        userStores: {
            select: {
                storeId: true,
                isDefault: true,
            }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(users);
  } catch {
    return NextResponse.json({ message: "Failed to fetch users" }, { status: 500 });
  }
}

import { checkLimit } from "@/lib/limits";

export async function POST(req: Request) {
  try {
    const { error, user: currentUser } = await validatePermission("create:user");
    if (error) return error;

    // Check Plan Limits
    const limitCheck = await checkLimit(currentUser!.businessId as string, "users");
    if (!limitCheck.allowed) {
      return NextResponse.json({ 
        message: `User limit reached for ${limitCheck.plan} plan. Limit: ${limitCheck.limit}, Current: ${limitCheck.current}. Please upgrade.` 
      }, { status: 403 });
    }

    const body = await req.json();
    const { name, email, password, role, storeIds } = body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json({ message: "User with this email already exists" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role || 'CASHIER',
        businessId: currentUser.businessId as string,
        userStores: {
            create: (storeIds || []).map((id: string, index: number) => ({
                storeId: id,
                isDefault: index === 0
            }))
        }
      },
      include: {
          userStores: true
      }
    });

    // Return safe user object
    return NextResponse.json({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      businessId: newUser.businessId,
      userStores: newUser.userStores
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Failed to create user" }, { status: 500 });
  }
}
