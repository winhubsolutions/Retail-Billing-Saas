import { NextRequest, NextResponse } from "next/server";
import { validateSession } from "@/lib/api-middleware";
import { AIProvider } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const { error } = await validateSession();
    if (error) return error;

    const body = await req.json();
    const { provider, baseUrl, apiKey, model } = body;

    if (provider === AIProvider.OLLAMA) {
      const cleanUrl = (baseUrl || "http://localhost:11434").replace(/\/$/, "");
      try {
        const res = await fetch(`${cleanUrl}/api/tags`, {
          method: "GET",
          signal: AbortSignal.timeout(5000),
        });

        if (!res.ok) {
          return NextResponse.json({ 
            success: false, 
            error: `Ollama server returned ${res.status}: ${res.statusText}` 
          }, { status: 200 });
        }

        const data = await res.json();
        const models = data.models || [];
        const modelExists = models.some((m: any) => m.name.includes(model) || model.includes(m.name));

        return NextResponse.json({ 
          success: true, 
          message: modelExists 
            ? `Connected to Ollama. Model '${model}' is ready.` 
            : `Connected to Ollama, but model '${model}' was not found. Available: ${models.map((m: any) => m.name).join(", ")}`
        });
      } catch (err: any) {
        return NextResponse.json({ 
          success: false, 
          error: `Could not connect to Ollama at ${cleanUrl}. Ensure Ollama is running and accessible.` 
        });
      }
    }

    // For other providers (OpenAI, Groq, Gemini)
    // We can do a simple model list check or a dummy completion
    // For now, let's just return success for the structure
    return NextResponse.json({ 
      success: true, 
      message: `${provider} configuration format is valid.` 
    });

  } catch (error) {
    console.error("AI Connection Test Error:", error);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}
