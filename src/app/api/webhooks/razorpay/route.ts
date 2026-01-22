import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import { addYears } from "date-fns";

export async function POST(req: Request) {
  try {
    const text = await req.text();
    const signature = req.headers.get("x-razorpay-signature");

    if (!signature) {
      return NextResponse.json({ message: "No signature" }, { status: 400 });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(text)
      .digest("hex");

    if (signature !== expectedSignature) {
        return NextResponse.json({ message: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(text);

    if (event.event === "payment.captured") {
        const payment = event.payload.payment.entity;
        const notes = payment.notes;
        
        // Handle Subscription Upgrade
        if (notes?.type === "subscription_upgrade") {
            const businessId = notes.businessId;
            const newPlan = notes.plan; // 'PRO' or 'ENTERPRISE'
            
            if (businessId && newPlan) {
                await prisma.subscription.upsert({
                    where: { businessId },
                    create: {
                        businessId,
                        plan: newPlan,
                        startDate: new Date(),
                        endDate: addYears(new Date(), 1),
                        razorpayId: payment.id,
                        status: 'active'
                    },
                    update: {
                        plan: newPlan,
                        endDate: addYears(new Date(), 1), // Extend by 1 year
                        razorpayId: payment.id,
                        status: 'active'
                    }
                });
            }
        }
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ message: "Error processing webhook" }, { status: 500 });
  }
}
