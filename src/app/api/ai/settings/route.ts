import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateSession } from "@/lib/api-middleware";
import { AIProvider } from "@prisma/client";

export async function GET(_req: NextRequest) {
  try {
    const { error, user } = await validateSession();
    if (error) return error;

    const settings = await prisma.aIConfig.findUnique({
      where: { businessId: user!.businessId as string }
    });

    return NextResponse.json(settings || { provider: AIProvider.GEMINI, isActive: true });
  } catch (error) {
    console.error("AI Settings fetch error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { error, user } = await validateSession();
    if (error) return error;

    const body = await req.json();
    const { provider, model, apiKey, baseUrl, isActive } = body;

    const businessId = user!.businessId as string;

    const settings = await prisma.aIConfig.upsert({
      where: { businessId },
      update: {
        provider,
        model,
        apiKey,
        baseUrl,
        isActive
      },
      create: {
        businessId,
        provider,
        model,
        apiKey,
        baseUrl,
        isActive
      }
    });

    return NextResponse.json(settings);
  } catch (error) {
    console.error("AI Settings update error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
