import { prisma } from "@/lib/prisma";
// Utilities for enforcing plan limits
import { PLANS } from "@/lib/plans";

export type ResourceType = "users" | "stores" | "invoices";

export async function checkLimit(businessId: string, resource: ResourceType): Promise<{ allowed: boolean; limit: number; current: number; plan: string }> {
  const business = await prisma.business.findUnique({
    where: { id: businessId },
    select: {
      subscription: { select: { plan: true } },
      _count: {
        select: {
          users: true,
          stores: true,
          invoices: true
        }
      }
    }
  });

  const planId = (business?.subscription?.plan as string) || "FREE";
  
  // Fetch dynamic plan config from DB
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let planConfig = await (prisma as any).planTier.findUnique({
    where: { id: planId }
  });

  // Fallback to static config if DB entry missing
  if (!planConfig) {
      planConfig = PLANS.find(p => p.id === planId) || PLANS[0];
  }
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const limits = (planConfig.limits as any) || (PLANS[0].limits);
  const limit = limits[resource];
  
  let currentCount = 0;

  if (resource === 'invoices') {
    // Invoices are limited PER MONTH
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0,0,0,0);
    
    currentCount = await prisma.invoice.count({
      where: {
        businessId,
        createdAt: { gte: startOfMonth }
      }
    });
  } else {
    // Users and Stores are HARD limits on total active records
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    currentCount = (business as any)?._count?.[resource] || 0;
  }

  // -1 means unlimited
  const allowed = limit === -1 || currentCount < limit;

  return {
    allowed,
    limit,
    current: currentCount,
    plan: planId
  };
}
