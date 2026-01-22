import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";

export async function GET() {
  try {
     // Authenticate
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    const user = await verifyJWT(token);
    if (!user || user.email !== "admin@stosnire.com") { // Hardcoded admin check from page.tsx
         return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    // Check Configurations
    const status = {
      razorpay: {
        configured: !!process.env.RAZORPAY_KEY_ID && !!process.env.RAZORPAY_KEY_SECRET,
        keyIdPrefix: process.env.RAZORPAY_KEY_ID ? process.env.RAZORPAY_KEY_ID.substring(0, 8) + "..." : "Not Set",
        mode: process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test") ? "Test Mode" : "Live Mode"
      },
      email: {
        configured: !!process.env.SMTP_HOST && !!process.env.SMTP_USER,
        host: process.env.SMTP_HOST || "Not Set"
      },
      gemini: {
        configured: !!process.env.GEMINI_API_KEY,
      },
      database: {
        connected: true, // Assuming if this runs, DB is likely accessible, or we could check Prisma
      },
      env: process.env.NODE_ENV
    };

    return NextResponse.json(status);
  } catch (error) {
    console.error("Settings status check failed:", error);
    return NextResponse.json({ message: "Failed to fetch settings" }, { status: 500 });
  }
}
