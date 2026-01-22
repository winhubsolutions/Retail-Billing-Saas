
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user?.businessId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { sourceStoreId, destStoreId, items, notes } = body; 
    // items: { productId: string, quantity: number }[]

    if (!sourceStoreId || !destStoreId || !items || !items.length) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (sourceStoreId === destStoreId) {
       return NextResponse.json({ error: 'Cannot transfer to same store' }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
       const logs = [];

       for (const item of items) {
           // 1. Get Source Product
           const sourceProduct = await tx.product.findFirst({
               where: { id: item.productId, storeId: sourceStoreId, businessId: user.businessId }
           });

           if (!sourceProduct) {
               throw new Error(`Product not found in source store`);
           }

           if (sourceProduct.stock < item.quantity) {
               throw new Error(`Insufficient stock for ${sourceProduct.name}`);
           }

           // 2. Find Destination Product (Match by Barcode or SKU or Name)
           // Priority: Barcode > SKU > Name
           let destProduct = null;
           
           if (sourceProduct.barcode) {
               destProduct = await tx.product.findFirst({
                   where: { 
                       businessId: user.businessId, 
                       storeId: destStoreId,
                       barcode: sourceProduct.barcode
                   }
               });
           }

           if (!destProduct && sourceProduct.sku) {
                destProduct = await tx.product.findFirst({
                   where: { 
                       businessId: user.businessId, 
                       storeId: destStoreId,
                       sku: sourceProduct.sku
                   }
                });
           }

           if (!destProduct) {
                // Fallback to name
                destProduct = await tx.product.findFirst({
                   where: { 
                       businessId: user.businessId, 
                       storeId: destStoreId,
                       name: sourceProduct.name
                   }
                });
           }

           if (!destProduct) {
               throw new Error(`Product "${sourceProduct.name}" not found in destination store. Please create it first.`);
           }

           // 3. Execute Transfer
           
           // Decrement Source
           await tx.product.update({
               where: { id: sourceProduct.id },
               data: { stock: { decrement: item.quantity } }
           });

           // Increment Dest
           await tx.product.update({
               where: { id: destProduct.id },
               data: { stock: { increment: item.quantity } }
           });

           // 4. Logs
           // Log Out from Source
           logs.push(await tx.stockLog.create({
               data: {
                   businessId: user.businessId!,
                   storeId: sourceStoreId,
                   productId: sourceProduct.id,
                   type: 'OUT', // Using OUT for Transfer Out
                   quantity: item.quantity,
                   note: `Transfer to Store #${destStoreId} - ${notes || ''}`
               }
           }));

           // Log In to Dest
           logs.push(await tx.stockLog.create({
               data: {
                   businessId: user.businessId!,
                   storeId: destStoreId,
                   productId: destProduct.id,
                   type: 'IN', // Using IN for Transfer In
                   quantity: item.quantity,
                   note: `Transfer from Store #${sourceStoreId} - ${notes || ''}`
               }
           }));
       }
       return logs;
    });

    return NextResponse.json({ message: 'Transfer successful', logs: result });

  } catch (error: any) {
    console.error('Transfer failed:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}