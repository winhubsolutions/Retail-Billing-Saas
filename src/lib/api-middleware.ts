import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { hasPermission, Permission, Role } from "@/lib/permissions";
import { z } from "zod";

// Simple in-memory rate limiter
const ipRequestCounts = new Map<string, { count: number; lastRequest: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 60; // 60 requests per minute

export function rateLimit(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  const now = Date.now();
  const userData = ipRequestCounts.get(ip) || { count: 0, lastRequest: now };

  if (now - userData.lastRequest > RATE_LIMIT_WINDOW) {
    userData.count = 1;
    userData.lastRequest = now;
  } else {
    userData.count++;
  }

  ipRequestCounts.set(ip, userData);

  if (userData.count > MAX_REQUESTS_PER_WINDOW) {
    return NextResponse.json(
      { message: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  return null;
}

export async function validateSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  
  if (!token) {
    return { error: NextResponse.json({ message: "Unauthorized" }, { status: 401 }), user: null };
  }

  const user = await verifyJWT(token);
  if (!user) {
    return { error: NextResponse.json({ message: "Unauthorized" }, { status: 401 }), user: null };
  }

  return { error: null, user };
}

export async function validatePermission(permission: Permission) {
  const { error, user } = await validateSession();
  if (error) return { error, user: null };

  if (!hasPermission(user.role as Role, permission)) {
    return { 
      error: NextResponse.json({ message: `Access denied. Required permission: ${permission}` }, { status: 403 }), 
      user: null 
    };
  }

  return { error: null, user };
}

export async function validateBody<T>(req: Request, schema: z.Schema<T>) {
  try {
    const body = await req.json();
    const result = schema.safeParse(body);
    if (!result.success) {
      return { 
        error: NextResponse.json({ message: "Validation failed", errors: result.error.issues }, { status: 400 }), 
        data: null 
      };
    }
    return { error: null, data: result.data };
  } catch {
    return { 
      error: NextResponse.json({ message: "Invalid request body" }, { status: 400 }), 
      data: null 
    };
  }
}
