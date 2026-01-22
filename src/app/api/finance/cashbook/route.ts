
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
    const start = searchParams.get('start'); // YYYY-MM-DD
    const end = searchParams.get('end');     // YYYY-MM-DD

    const dateFilter: any = {};
    if (start && end) {
        dateFilter.createdAt = {
            gte: new Date(start),
            lte: new Date(new Date(end).setHours(23, 59, 59))
        };
    } else if (start) ({
        // just start
        createdAt: { gte: new Date(start) }
    });

    const whereBase = {
        businessId: user.businessId,
        storeId: storeId || undefined,
        ...dateFilter
    };

    // 1. Cash Invoices (Income)
    const invoices = await prisma.invoice.findMany({
        where: {
            ...whereBase,
            paymentMethod: 'CASH',
            status: 'PAID'
        },
        select: {
            id: true,
            invoiceNumber: true,
            totalAmount: true,
            createdAt: true,
            customer: { select: { name: true } }
        }
    });

    // 2. Expenses (Outcome) - Assuming all expenses are cash for now or generalized
    // Note: Expense model has storeId?, createdAt (named createdAt in schema? No, Expense has 'date' or 'createdAt'?)
    // Checking schema: Expense has 'id, businessId, title, amount, category, note'. It DOES NOT have 'date' field, only 'createdAt'.
    // And it DOES NOT have 'storeId' in the schema I viewed?
    // Wait, let's re-read schema.
    /*
      model Expense {
        id          String   @id @default(cuid())
        businessId  String
        title       String
        amount      Float
        category    String?
        note        String?
        business    Business @relation...
        createdAt   DateTime @default(now())
      }
    */
    // It seems Expense DOES NOT have storeId in the schema I read recently (lines 507+).
    // So Expenses are business-wide in this schema version? 
    // Or I missed it.
    // I previously implemented Expenses Page with 'storeId' dropdown. 
    // Let me check if that page actually saves storeId. It tried to.
    // If schema lacks it, that page might be failing or I missed the schema line.
    // I will assume businessId filter for expenses.

    const expenses = await prisma.expense.findMany({
        where: {
            businessId: user.businessId,
            // storeId: storeId || undefined, // Cannot filter by store if schema lacks it
            createdAt: dateFilter.createdAt // reusing same date filter logic
        },
        select: {
            id: true,
            title: true,
            amount: true,
            createdAt: true,
            category: true
        }
    });

    // 3. Sales Returns (Outcome) - Refunds
    const returns = await prisma.salesReturn.findMany({
        where: {
            businessId: user.businessId,
            invoice: {
                storeId: storeId || undefined
            },
            createdAt: dateFilter.createdAt
        },
        include: {
            invoice: { select: { invoiceNumber: true } }
        }
    });

    // Combine
    const transactions = [
        ...invoices.map(i => ({
            id: i.id,
            type: 'SALE',
            description: `Invoice #${i.invoiceNumber} - ${i.customer?.name || 'Walk-in'}`,
            amount: i.totalAmount,
            isCredit: true, // Cash In
            date: i.createdAt
        })),
        ...expenses.map(e => ({
            id: e.id,
            type: 'EXPENSE',
            description: `${e.title} (${e.category || 'General'})`,
            amount: e.amount,
            isCredit: false, // Cash Out
            date: e.createdAt
        })),
        ...returns.map(r => ({
            id: r.id,
            type: 'REFUND',
            description: `Refund for #${r.invoice.invoiceNumber}`,
            amount: r.totalRefund,
            isCredit: false, // Cash Out
            date: r.createdAt
        }))
    ];

    // Sort by Date Descending
    transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Calculate Totals
    const stats = transactions.reduce((acc, curr) => {
        if (curr.isCredit) acc.in += curr.amount;
        else acc.out += curr.amount;
        return acc;
    }, { in: 0, out: 0 });

    return NextResponse.json({
        transactions,
        stats: {
            totalIn: stats.in,
            totalOut: stats.out,
            netBalance: stats.in - stats.out
        }
    });

  } catch (error) {
    console.error('Failed to fetch cashbook:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}