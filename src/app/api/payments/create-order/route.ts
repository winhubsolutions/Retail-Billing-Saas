import { NextResponse } from "next/server";
import { razorpay } from "@/lib/razorpay";
import { verifyJWT } from "@/lib/jwt";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const { plan, amount } = await req.json(); // plan: 'pro' | 'enterprise'

    // Authenticate
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    const user = await verifyJWT(token);
    if (!user || (user.role !== 'ADMIN' && user.role !== 'OWNER')) return NextResponse.json({ message: "Admin access required" }, { status: 403 });

    const order = await razorpay.orders.create({
      amount: amount * 100, // Razorpay expects amount in paisa
      currency: "INR",
      receipt: `sub_${user.businessId}_${Date.now()}`,
      notes: {
        type: "subscription_upgrade",
        businessId: user.businessId as string,
        plan: plan.toUpperCase(),
      },
    });

    return NextResponse.json(order);
  } catch (error: unknown) {
    // Assert error as any for Razorpay error structure access (or define interface if possible, but safe here)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const err = error as any;
    console.error("Order creation failed - Details:", {
      message: err.message,
      stack: err.stack,
      response: err.error
    });
    
    // Return more specific error check
    return NextResponse.json(
      { 
        message: err.message || "Failed to create order",
        details: err.error || "No additional details"
      },
      { status: 500 }
    );
  }
}
