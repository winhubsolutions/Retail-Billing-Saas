import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission, validateBody, rateLimit } from "@/lib/api-middleware";
import { storeSchema } from "@/lib/validations";

// GET: Fetch single store
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const limitError = rateLimit(req);
    if (limitError) return limitError;

    const { error, user } = await validatePermission("view:stores");
    if (error) return error;

    const store = await prisma.store.findFirst({
      where: {
        id: id,
        businessId: user!.businessId as string,
      },
      include: {
        _count: {
          select: {
            products: true,
            customers: true,
            invoices: true,
            stockLogs: true,
          },
        },
      },
    });

    if (!store) {
      return NextResponse.json({ message: "Store not found" }, { status: 404 });
    }

    return NextResponse.json(store);
  } catch (error) {
    console.error("Store fetch error:", error);
    return NextResponse.json(
      { message: "Failed to fetch store" },
      { status: 500 }
    );
  }
}

// PUT: Update store
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const limitError = rateLimit(req);
    if (limitError) return limitError;

    const { error: permError, user } = await validatePermission("edit:store");
    if (permError) return permError;

    const { error: valError, data } = await validateBody(req, storeSchema);
    if (valError) return valError;

    const { name, code, address, phone, email, isDefault, gstin, stateCode } = data!;

    // Verify store belongs to user's business
    const existingStore = await prisma.store.findFirst({
      where: {
        id: id,
        businessId: user!.businessId as string,
      },
    });

    if (!existingStore) {
      return NextResponse.json({ message: "Store not found" }, { status: 404 });
    }

    // If setting as default, unset other defaults
    if (isDefault && !existingStore.isDefault) {
      await prisma.store.updateMany({
        where: { businessId: user!.businessId as string, isDefault: true },
        data: { isDefault: false },
      });
    }

    const store = await prisma.store.update({
      where: { id: id },
      data: {
        name,
        code,
        address,
        phone,
        email,
        isDefault,
        gstin,
        stateCode
      },
    });

    return NextResponse.json(store);
  } catch (error) {
    console.error("Store update error:", error);
    return NextResponse.json(
      { message: "Failed to update store" },
      { status: 500 }
    );
  }
}

// DELETE: Delete store
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const limitError = rateLimit(req);
    if (limitError) return limitError;

    const { error, user } = await validatePermission("delete:store");
    if (error) return error;

    // Verify store belongs to user's business
    const store = await prisma.store.findFirst({
      where: {
        id: id,
        businessId: user!.businessId as string,
      },
    });

    if (!store) {
      return NextResponse.json({ message: "Store not found" }, { status: 404 });
    }

    // Prevent deleting default store if it's the only one
    if (store.isDefault) {
      const storeCount = await prisma.store.count({
        where: { businessId: user!.businessId as string },
      });

      if (storeCount === 1) {
        return NextResponse.json(
          { message: "Cannot delete the only store" },
          { status: 400 }
        );
      }
    }

    await prisma.store.delete({
      where: { id: id },
    });

    return NextResponse.json({ message: "Store deleted successfully" });
  } catch (error) {
    console.error("Store deletion error:", error);
    return NextResponse.json(
      { message: "Failed to delete store" },
      { status: 500 }
    );
  }
}
