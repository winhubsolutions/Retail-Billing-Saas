import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePermission, validateBody, rateLimit } from "@/lib/api-middleware";
import { invoiceSchema } from "@/validations";
import { logAudit } from "@/lib/audit";
import { checkLimit } from "@/lib/limits";

export async function GET(req: NextRequest) {
  try {
    const limitError = rateLimit(req);
    if (limitError) return limitError;

    const { error, user } = await validatePermission("view:invoices");
    if (error) return error;

    const invoices = await prisma.invoice.findMany({
      where: {
        businessId: user!.businessId as string
      },
      include: {
        customer: true,
        items: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(invoices);
  } catch (error) {
    console.error("Failed to fetch invoices:", error);
    return NextResponse.json({ message: "Failed to fetch invoices" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const limitError = rateLimit(req);
    if (limitError) return limitError;

    const { error: permError, user } = await validatePermission("create:invoice");
    if (permError) return permError;

    const { error: valError, data } = await validateBody(req, invoiceSchema);
    if (valError) return valError;

    // Check Plan Limits
    const limitCheck = await checkLimit(user!.businessId as string, "invoices");
    if (!limitCheck.allowed) {
      return NextResponse.json({ 
        message: `Invoice limit reached for ${limitCheck.plan} plan. Limit: ${limitCheck.limit}, Current Month: ${limitCheck.current}. Please upgrade.` 
      }, { status: 403 });
    }

    const { 
        customerId, 
        items, 
        paymentMethod, 
        storeId,
        redeemPoints = 0
    } = data!;

    let grandTotal = 0;
    let grandTax = 0;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const invoiceItemsData = items.map((item: any) => {
      const rate = item.gstRate || 0;
      let lineTax = 0;
      let lineBasePrice = 0;
      let lineTotal = 0;

      if (item.inclusiveTax) {
        lineTotal = item.price * item.quantity;
        lineBasePrice = item.price / (1 + rate / 100);
        lineTax = lineTotal - (lineBasePrice * item.quantity);
      } else {
        lineBasePrice = item.price;
        lineTax = (item.price * item.quantity * rate) / 100;
        lineTotal = (item.price * item.quantity) + lineTax;
      }

      grandTax += lineTax;
      grandTotal += lineTotal;

      return {
        productId: item.id,
        quantity: item.quantity,
        price: item.price,
        hsnCode: item.hsnCode,
        gstRate: rate,
        taxAmount: lineTax,
        inclusiveTax: item.inclusiveTax
      };
    });

    // --- LOYALTY REDEMPTION LOGIC ---
    let loyaltyDiscount = 0;
    let usedPoints = 0;
    const businessId = user!.businessId as string;

    if (customerId && redeemPoints > 0) {
      const config = await prisma.loyaltyConfig.findUnique({ where: { businessId } });
      const customer = await prisma.customer.findUnique({ where: { id: customerId } });

      if (config && customer && customer.loyaltyPts >= redeemPoints && redeemPoints >= config.minRedeemPts) {
        let redemptionValue = redeemPoints * config.rupeePerPoint;
        
        // Apply caps
        if (config.maxRedeemType === "PERCENTAGE") {
          const maxVal = (grandTotal * config.maxRedeemVal) / 100;
          redemptionValue = Math.min(redemptionValue, maxVal);
        } else {
          redemptionValue = Math.min(redemptionValue, config.maxRedeemVal);
        }

        loyaltyDiscount = redemptionValue;
        usedPoints = Math.ceil(redemptionValue / config.rupeePerPoint);
      }
    }

    const finalTotal = grandTotal - loyaltyDiscount;

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: `INV-${Date.now()}`,
        subTotal: grandTotal - grandTax,
        taxAmount: grandTax,
        discount: loyaltyDiscount,
        totalAmount: finalTotal,
        status: data.status || "PAID",
        paymentMethod: (paymentMethod as string).toUpperCase() as any,
        businessId: businessId,
        storeId: storeId || null,
        customerId: customerId || null,
        items: {
          create: invoiceItemsData.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            gstRate: item.gstRate,
            taxAmount: item.taxAmount,
            total: (item.price * item.quantity) + (item.inclusiveTax ? 0 : item.taxAmount),
            discount: 0
          })),
        },
      },
      include: {
        items: {
          include: {
            product: true
          }
        },
        customer: true,
      },
    });

    // --- LOYALTY ACCRUAL & TRANSACTION UPDATES ---
    if (customerId) {
        const config = await prisma.loyaltyConfig.findUnique({ where: { businessId } });
        if (config) {
            // Points Earned on this transaction
            const pointsEarned = Math.floor(finalTotal / config.pointsPerRupee);

            // 1. Log Redemption if applicable
            if (usedPoints > 0) {
                await prisma.loyaltyTransaction.create({
                    data: {
                        businessId,
                        customerId,
                        invoiceId: invoice.id,
                        type: "REDEEMED",
                        points: usedPoints,
                        amount: loyaltyDiscount
                    }
                });
            }

            // 2. Log Earning
            if (pointsEarned > 0) {
                await prisma.loyaltyTransaction.create({
                    data: {
                        businessId,
                        customerId,
                        invoiceId: invoice.id,
                        type: "EARNED",
                        points: pointsEarned,
                        amount: finalTotal
                    }
                });
            }

            // 3. Update Customer Balance & Tier
            const netPoints = pointsEarned - usedPoints;
            const updatedCustomer = await prisma.customer.update({
                where: { id: customerId },
                data: {
                    loyaltyPts: { increment: netPoints }
                }
            });

            // Update Tier Logic (Simple Example)
            let newTier = "BRONZE";
            if (updatedCustomer.loyaltyPts > 5000) newTier = "PLATINUM";
            else if (updatedCustomer.loyaltyPts > 2000) newTier = "GOLD";
            else if (updatedCustomer.loyaltyPts > 500) newTier = "SILVER";

            if (newTier !== updatedCustomer.rewardTier) {
                await prisma.customer.update({
                    where: { id: customerId },
                    data: { rewardTier: newTier }
                });
            }
        }
    }

    // Update stock levels and move logs
    for (const item of items) {
      await prisma.product.update({
        where: { id: item.id },
        data: { stock: { decrement: item.quantity } }
      });
      await prisma.stockLog.create({
        data: {
            productId: item.id,
            quantity: item.quantity,
            type: "SALE",
            note: `Invoice ${invoice.invoiceNumber}`,
            storeId: storeId || null,
            businessId: businessId
        }
      });
    }

    // Capture Forensic Audit
    await logAudit({
        businessId: businessId,
        userId: user!.id,
        action: "INVOICE_GENERATED",
        entity: "POS",
        metadata: {
            invoiceNumber: invoice.invoiceNumber,
            total: invoice.totalAmount,
            tax: invoice.taxAmount,
            itemIdCount: items.length,
            loyaltyUsed: usedPoints
        },
        req
    });

    return NextResponse.json(invoice);

  } catch (error: any) {
    console.error("Invoice creation failed:", error);
    return NextResponse.json({ 
      message: error.message || "Failed to create invoice",
      details: error.code
    }, { status: 500 });
  }
}
