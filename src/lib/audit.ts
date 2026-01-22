import { prisma } from "./prisma";

export async function logAudit({
  businessId,
  userId,
  action,
  entity,
  metadata,
  req
}: {
  businessId: string;
  userId: string;
  action: string;
  entity: string;
  metadata?: Record<string, unknown>;
  req?: Request;
}) {
  try {
    const ipAddress = req?.headers.get("x-forwarded-for") || req?.headers.get("x-real-ip") || null;
    const userAgent = req?.headers.get("user-agent") || null;

    // Schema uses metadata and entity, the helper was slightly off
    await prisma.auditLog.create({
      data: {
        businessId,
        userId,
        action,
        entity,
        metadata: {
            ...(metadata || {}),
            ip: ipAddress,
            ua: userAgent
        }
      }
    });
  } catch (error) {
    console.error("Audit log failure:", error);
    // We don't throw here to avoid breaking the main transaction, 
    // but in a mission-critical app, you might want more robust logging.
  }
}
