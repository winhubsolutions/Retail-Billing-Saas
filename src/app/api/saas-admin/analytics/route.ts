import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

const SUPER_ADMIN_EMAIL = "admin@stosnire.com";

async function checkSuperAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token");
  if (!token) return false;
  
  const payload = await verifyJWT(token.value);
  if (!payload) return false;

  // In a real app, check a specific SUPER_ADMIN role or db flag
  return payload.email === SUPER_ADMIN_EMAIL;
}

export async function GET(req: NextRequest) {
  if (!(await checkSuperAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    // 1. Total Revenue (Sum of all PAID invoices across all businesses)
    // Note: In a real SaaS, this would be your Stripe/Razorpay revenue, not the businesses' sales.
    // For this context, let's assume "Revenue reports" means SaaS Revenue from Subscriptions.
    // Since we don't have a table for SaaS payments yet, we'll mock SaaS revenue based on Plan types.
    
    const businesses = await (prisma as any).business.findMany({
      include: {
        subscription: true,
        _count: {
          select: { users: true, stores: true, invoices: true }
        }
      }
    });

    const totalBusinesses = businesses.length;
    const totalUsers = await prisma.user.count();
    
    // Estimate SaaS MRR based on plans
    const allPlans = await (prisma as any).planTier.findMany();
    const planMap = new Map(allPlans.map((p: any) => [p.id, p]));
    
    let mrr = 0;
    const planCounts: Record<string, number> = {};
    
    // Initialize plan counts with 0 for all existing plans + FREE
    planCounts["FREE"] = 0;
    allPlans.forEach((p: any) => {
        planCounts[p.id] = 0;
    });
    
    businesses.forEach((b: any) => {
      const planId = b.subscription?.plan || "FREE";
      const planData = planMap.get(planId);
      
      if (planData) {
          const monthlyPrice = (planData as any).period === 'yearly' ? (planData as any).price / 12 : (planData as any).price;
          mrr += monthlyPrice;
      }
      
      planCounts[planId] = (planCounts[planId] || 0) + 1;
    });

    const activeSubscriptions = Object.entries(planCounts)
        .filter(([id]) => id !== "FREE")
        .reduce((sum, [, count]) => sum + count, 0);

    // Recent Activity (New Businesses)
    const recentBusinesses = await prisma.business.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        subscription: { select: { plan: true } }
      }
    });

    return NextResponse.json({
      overview: {
        totalBusinesses,
        totalUsers,
        mrr: Math.round(mrr),
        activeSubscriptions
      },
      planDistribution: planCounts,
      recentBusinesses
    });

  } catch (error) {
    console.error("SaaS Analytics Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
