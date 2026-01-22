import { NextRequest, NextResponse } from "next/server";

interface RateLimitConfig {
  limit: number;
  windowMs: number;
}

const trackers = new Map<string, { count: number; expiresAt: number }>();

export function rateLimit(ip: string, config: RateLimitConfig) {
  const now = Date.now();
  const record = trackers.get(ip);

  if (!record || now > record.expiresAt) {
    trackers.set(ip, {
      count: 1,
      expiresAt: now + config.windowMs,
    });
    return { success: true, remaining: config.limit - 1 };
  }

  if (record.count >= config.limit) {
    return { success: false, remaining: 0 };
  }

  record.count += 1;
  return { success: true, remaining: config.limit - record.count };
}

// Cleanup expired records every minute to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of trackers.entries()) {
    if (now > value.expiresAt) {
      trackers.delete(key);
    }
  }
}, 60 * 1000);

// Middleware helper
export async function checkRateLimit(req: NextRequest, config: RateLimitConfig = { limit: 10, windowMs: 60 * 1000 }) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  const { success } = rateLimit(ip, config);

  if (!success) {
    return NextResponse.json(
      { message: "Too many requests, please try again later." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(config.windowMs / 1000)) } }
    );
  }
  return null; // No error
}
