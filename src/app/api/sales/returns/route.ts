
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user?.businessId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const storeId = searchParams.get('storeId');

    const returns = await prisma.salesReturn.findMany({
      where: {
        businessId: user.businessId,
        invoice: storeId ? { storeId } : undefined
      },
      include: {
        invoice: {
          select: {
            invoiceNumber: true,
            customer: {
              select: { name: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(returns);
  } catch (error) {
    console.error('Failed to fetch returns:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user?.businessId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { invoiceId, items, reason, totalRefund, storeId } = body;

    // items: { productId: string, quantity: number, price: number }[]

    if (!invoiceId || !items || !items.length) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Verify invoice belongs to business
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { 
        items: true,
        store: true 
      }
    });

    if (!invoice || invoice.businessId !== user.businessId) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    // Use transaction to ensure data integrity
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create SalesReturn Record
      const salesReturn = await tx.salesReturn.create({
        data: {
          businessId: user.businessId!,
          invoiceId,
          reason,
          totalRefund: parseFloat(totalRefund) || 0,
        }
      });

      // 2. Update Stock and Create Logs for each item
      for (const item of items) {
        if (item.quantity > 0) {
          // Increment stock
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } }
          });

          // Log stock movement
          await tx.stockLog.create({
            data: {
              businessId: user.businessId!,
              storeId: invoice.storeId || storeId, // Fallback to passed storeId if invoice doesn't have it (shouldn't happen)
              productId: item.productId,
              type: 'RETURN',
              quantity: item.quantity,
              note: `Return for Invoice #${invoice.invoiceNumber} - ${reason || 'Customer Return'}`
            }
          });
        }
      }

      return salesReturn;
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Failed to create return:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}