import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission, validateBody, rateLimit } from "@/lib/api-middleware";
import { quotationSchema } from "@/validations";

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const limitError = rateLimit(req);
    if (limitError) return limitError;

    const { error, user } = await validatePermission("view:invoices"); // Reusing sales permission
    if (error) return error;

    const quotation = await (prisma as any).quotation.findUnique({
      where: { 
        id: params.id,
        businessId: user!.businessId
      },
      include: {
        customer: true,
        items: {
          include: { product: true }
        }
      }
    });

    if (!quotation) {
      return NextResponse.json({ message: "Quotation not found" }, { status: 404 });
    }

    return NextResponse.json(quotation);
  } catch (error) {
    console.error("Failed to fetch quotation:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const limitError = rateLimit(req);
    if (limitError) return limitError;

    const { error: permError, user } = await validatePermission("edit:invoice");
    if (permError) return permError;

    const body = await req.json();
    // Partially update allowed if we want, but for now let's use the full schema if items are provided
    // Or just update status
    const { status, notes, validUntil } = body;

    const updateData: any = {};
    if (status) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes;
    if (validUntil !== undefined) updateData.validUntil = validUntil ? new Date(validUntil) : null;

    const quotation = await (prisma as any).quotation.update({
      where: { 
        id: params.id,
        businessId: user!.businessId
      },
      data: updateData
    });

    return NextResponse.json(quotation);
  } catch (error) {
    console.error("Failed to update quotation:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const limitError = rateLimit(req);
    if (limitError) return limitError;

    const { error, user } = await validatePermission("delete:invoice");
    if (error) return error;

    await (prisma as any).quotation.delete({
      where: { 
        id: params.id,
        businessId: user!.businessId
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete quotation:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
