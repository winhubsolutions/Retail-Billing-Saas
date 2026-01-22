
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

    // 1. Low Stock Alerts
    // Products where stock <= minStock
    const lowStock = await prisma.product.findMany({
      where: {
        businessId: user.businessId,
        storeId: storeId || undefined,
        stock: {
            lte: prisma.product.fields.minStock
        }
      },
      select: {
          id: true,
          name: true,
          sku: true,
          stock: true,
          minStock: true,
          supplier: {
              select: { name: true, phone: true, email: true }
          }
      },
      orderBy: { stock: 'asc' }
    });

    // 2. Out of Stock Alerts
    // Products where stock <= 0 (Explicit check, though included in low stock usually if minStock >= 0)
    // We can separate them or just rely on lowStock. 
    // Generally "Out of Stock" (0) is a critical subset of "Low Stock".
    // Let's return them as a separate critical list for UI emphasis if needed, 
    // or just mark them in the main list.
    // The UI can filter lowStock for stock <= 0.

    return NextResponse.json({
        lowStock,
        count: lowStock.length
    });

  } catch (error) {
    console.error('Failed to fetch stock alerts:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}