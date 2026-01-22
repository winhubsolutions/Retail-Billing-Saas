
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';
import { logAudit } from '@/lib/audit';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user?.businessId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const storeId = searchParams.get('storeId');

    const purchases = await prisma.purchaseInvoice.findMany({
      where: {
        businessId: user.businessId,
        storeId: storeId || undefined
      },
      include: {
        supplier: {
          select: { name: true, email: true, phone: true }
        },
        items: {
            select: { id: true, quantity: true, total: true, product: { select: { name: true } } }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(purchases);
  } catch (error) {
    console.error('Failed to fetch purchases:', error);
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
    const { supplierId, storeId, invoiceNumber, items } = body; 
    // items: { productId: string, quantity: number, costPrice: number, gstRate: number }[]

    if (!items || !items.length) {
        return NextResponse.json({ error: 'No items provided' }, { status: 400 });
    }

    // Calculate totals
    let subTotal = 0;
    let taxAmount = 0;
    
    // Validate and Prepare items
    const preparedItems = items.map((item: any) => {
        const lineVal = item.quantity * item.costPrice;
        const tax = (lineVal * (item.gstRate || 0)) / 100;
        
        subTotal += lineVal;
        taxAmount += tax;
        
        return {
            productId: item.productId,
            quantity: item.quantity,
            costPrice: item.costPrice,
            gstRate: item.gstRate || 0,
            taxAmount: tax,
            total: lineVal + tax
        };
    });

    const totalAmount = subTotal + taxAmount;

    // Transaction: Create Purchase Invoice, Items, and Update Stock + Logs
    const result = await prisma.$transaction(async (tx) => {
       // 1. Create Invoice
       const purchase = await tx.purchaseInvoice.create({
            data: {
               businessId: user.businessId!,
               storeId,
               supplierId,
               invoiceNumber,
               subTotal,
               taxAmount,
               totalAmount,
               balanceDue: totalAmount,
               status: 'UNPAID',
               items: {
                   create: preparedItems
               }
           },
           include: { items: true }
       });

       // 2. Update Stock & Logs
       for (const item of purchase.items) {
           await tx.product.update({
               where: { id: item.productId },
               data: {
                   stock: { increment: item.quantity },
                   costPrice: item.costPrice // Optional: Update cost price to latest? Or weighted average? Let's just update latest for now.
               }
           });

           await tx.stockLog.create({
               data: {
                   businessId: user.businessId!,
                   storeId: storeId,
                   productId: item.productId,
                   type: 'PURCHASE',
                   quantity: item.quantity,
                   note: `Purchase Invoice #${invoiceNumber}`
               }
           });
       }

       return purchase;
    });

    await logAudit({
        businessId: user.businessId!,
        userId: user.id,
        action: "PURCHASE_INVOICE_GENERATED",
        entity: "PURCHASES",
        metadata: {
            invoiceId: result.id,
            invoiceNumber: result.invoiceNumber,
            total: result.totalAmount,
            itemCount: result.items.length
        },
        req
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Failed to create purchase:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}