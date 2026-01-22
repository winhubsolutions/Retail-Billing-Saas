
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

    const adjustments = await prisma.stockLog.findMany({
      where: {
        businessId: user.businessId,
        type: 'ADJUSTMENT',
        storeId: storeId || undefined
      },
      include: {
        product: {
          select: { name: true, sku: true }
        },
        store: {
            select: { name: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 100 
    });

    return NextResponse.json(adjustments);
  } catch (error) {
    console.error('Failed to fetch adjustments:', error);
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
    const { items, reason, storeId } = body; 
    // items: { productId: string, quantity: number, type: 'ADD' | 'SUBTRACT' | 'SET' }[]
    // However, simplest is just { productId, adjustmentQty } (where negative means subtract)

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Invalid items' }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
       const logs = [];

       for (const item of items) {
           const { productId, quantity, method } = item; // method: 'ADD' or 'SET'
           // If method is SET, we need to find diff.
           
           let adjustmentQty = parseInt(quantity);
           
           if (method === 'SET') {
               const product = await tx.product.findUnique({ where: { id: productId } });
               if (!product) continue;
               adjustmentQty = quantity - product.stock; // e.g. New=10, Old=5 -> Adj=+5. New=2, Old=5 -> Adj=-3
           }

           if (adjustmentQty === 0) continue;

           // Update Product
           await tx.product.update({
               where: { id: productId },
               data: { stock: { increment: adjustmentQty } }
           });

           // Create Log
           const log = await tx.stockLog.create({
               data: {
                   businessId: user.businessId!,
                   storeId: storeId, // Optional, depending on if we track stock per store (Schema: Product has storeId?)
                   // Schema: Product has storeId? Yes. StockLog has storeId? Yes.
                   // If product is global, we might not have storeId on product, but log should have it if performed at a store.
                   productId,
                   type: 'ADJUSTMENT',
                   quantity: adjustmentQty,
                   note: reason || 'Stock Adjustment'
               }
           });
           logs.push(log);
       }
       return logs;
    });

    return NextResponse.json({ message: 'Adjustments processed', count: result.length });
  } catch (error) {
    console.error('Failed to create adjustment:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}