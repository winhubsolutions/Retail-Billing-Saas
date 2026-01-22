import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateSession } from "@/lib/api-middleware";

export async function GET() {
  try {
    const { error, user } = await validateSession();
    if (error) return error;

    const businessId = user!.businessId as string;

    const config = await prisma.loyaltyConfig.findUnique({
      where: { businessId }
    });

    if (!config) {
      // Create default config if not exists
      const newConfig = await prisma.loyaltyConfig.create({
        data: {
          businessId,
          pointsPerRupee: 10,   // ₹10 = 1 point
          rupeePerPoint: 0.1,    // 1 point = ₹0.1
          minRedeemPts: 100,
          maxRedeemType: "PERCENTAGE",
          maxRedeemVal: 50
        }
      });
      return NextResponse.json(newConfig);
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error("Loyalty Config GET Error:", error);
    return NextResponse.json({ message: "Failed to fetch loyalty configuration" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { error, user } = await validateSession();
    if (error) return error;

    const businessId = user!.businessId as string;
    const body = await req.json();

    const config = await prisma.loyaltyConfig.upsert({
      where: { businessId },
      update: {
        pointsPerRupee: parseFloat(body.pointsPerRupee),
        rupeePerPoint: parseFloat(body.rupeePerPoint),
        minRedeemPts: parseInt(body.minRedeemPts),
        maxRedeemType: body.maxRedeemType,
        maxRedeemVal: parseFloat(body.maxRedeemVal)
      },
      create: {
        businessId,
        pointsPerRupee: parseFloat(body.pointsPerRupee),
        rupeePerPoint: parseFloat(body.rupeePerPoint),
        minRedeemPts: parseInt(body.minRedeemPts),
        maxRedeemType: body.maxRedeemType,
        maxRedeemVal: parseFloat(body.maxRedeemVal)
      }
    });

    return NextResponse.json(config);
  } catch (error) {
    console.error("Loyalty Config POST Error:", error);
    return NextResponse.json({ message: "Failed to update loyalty configuration" }, { status: 500 });
  }
}
