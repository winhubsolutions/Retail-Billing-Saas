import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { prisma } from "./prisma";
import { AIProvider } from "@prisma/client";

export interface AIResponse {
  content: string;
  toolCalls?: { name: string; args: Record<string, unknown> }[];
}

export interface ExpenseArgs {
  amount: number;
  title: string;
  category?: string;
  description?: string;
}

// Local interface for AIConfig since Prisma client generation can be inconsistent across environments
export interface AIConfig {
  id: string;
  businessId: string;
  provider: string; // Using string to avoid sync issues with AIProvider enum
  model: string | null;
  apiKey: string | null;
  baseUrl: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class AIService {
  private static async getSettings(businessId: string): Promise<AIConfig | null> {
    return await prisma.aIConfig.findUnique({
      where: { businessId },
    }) as AIConfig | null;
  }

  // ✅ Clean base URL so user cannot break it in UI
  private static cleanBaseUrl(url: string) {
    return (url || "")
      .trim()
      .replace(/\/$/, "") // remove ending /
      .replace(/\/models$/, ""); // remove ending /models if user pasted it
  }

  private static safeJsonParse(str: string) {
    try {
      return JSON.parse(str || "{}");
    } catch {
      return { raw: str };
    }
  }

  static async generateResponse(
    businessId: string,
    messages: { role: string; content: string }[],
    context: unknown,
    systemPrompt: string
  ): Promise<AIResponse> {
    const settings = await this.getSettings(businessId);
    const provider = settings?.provider ? String(settings.provider) : "GEMINI";

    // ✅ Default to Gemini if no settings found or Gemini is selected
    if (provider === "GEMINI") {
      return await this.generateGeminiResponse(messages, systemPrompt);
    }

    // ✅ Groq + OpenAI (OpenAI compatible)
    if (provider === "GROQ" || provider === "OPENAI") {
      if (!settings) throw new Error("AI Settings missing for OpenAI-compatible provider");
      return await this.generateOpenAICompatibleResponse(
        settings,
        messages,
        systemPrompt
      );
    }

    // ✅ Ollama
    if (provider === "OLLAMA") {
      if (!settings) throw new Error("AI Settings missing for Ollama");
      return await this.generateOllamaResponse(settings, messages, systemPrompt);
    }

    throw new Error(`Unsupported AI Provider: ${provider}`);
  }

  // ==========================
  // ✅ GEMINI
  // ==========================
  private static async generateGeminiResponse(
    messages: { role: string; content: string }[],
    systemPrompt: string
  ): Promise<AIResponse> {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === "your-gemini-api-key") {
      throw new Error("Gemini API key not configured");
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const lastMessage = messages[messages.length - 1]?.content || "";

    const tools = [
      {
        functionDeclarations: [
          {
            name: "add_expense",
            description:
              "CRITICAL: ONLY call this function when the user EXPLICITLY wants to RECORD A REAL BUSINESS EXPENSE with a specific monetary amount. Examples of VALID usage: 'add expense 500 for rent', 'record 100 rupees for tea'. NEVER use this for: dummy/test data creation, deletion requests, queries about expenses, analysis, or any scenario where the user is NOT actively recording a real expense transaction. If in doubt, DO NOT call this function.",
            parameters: {
              type: SchemaType.OBJECT,
              properties: {
                amount: {
                  type: SchemaType.NUMBER,
                  description: "The amount of the expense",
                },
                title: {
                  type: SchemaType.STRING,
                  description:
                    "A brief title or category of the expense (e.g., 'Tea', 'Rent', 'Electricity')",
                },
                category: {
                  type: SchemaType.STRING,
                  description:
                    "Category of expense. Defaults to 'General' if not specified.",
                },
                description: {
                  type: SchemaType.STRING,
                  description: "Additional details about the expense",
                },
              },
              required: ["amount", "title"],
            },
          },
          {
            name: "check_stock",
            description:
              "Queries the current inventory for a specific product. Use this when the user asks 'how much tea is left?' or 'check stock for coffee'.",
            parameters: {
              type: SchemaType.OBJECT,
              properties: {
                product_name: {
                  type: SchemaType.STRING,
                  description: "The name of the product to check",
                },
              },
              required: ["product_name"],
            },
          },
        ],
      },
    ];

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      // @ts-expect-error - Gemini tool types are complex but valid here
      tools: tools,
      systemInstruction: systemPrompt,
    });

    const chat = model.startChat({
      history: messages.slice(0, -1).map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      })),
    });

    const result = await chat.sendMessage(lastMessage);
    const response = result.response;
    const calls = response.functionCalls();

    if (calls && calls.length > 0) {
      return {
        content: "",
        toolCalls: calls.map((c) => ({ name: c.name, args: c.args as Record<string, unknown> })),
      };
    }

    return { content: response.text() };
  }

  // ==========================
  // ✅ OPENAI / GROQ Compatible
  // ==========================
  private static async generateOpenAICompatibleResponse(
    settings: AIConfig,
    messages: { role: string; content: string }[],
    systemPrompt: string
  ): Promise<AIResponse> {
    const provider = settings.provider;

    let baseUrl = this.cleanBaseUrl(settings.baseUrl || "");
    let apiKey = (settings.apiKey || "").trim();

    if (provider === AIProvider.GROQ) {
      baseUrl = this.cleanBaseUrl(baseUrl || "https://api.groq.com/openai/v1");
      apiKey = apiKey || (process.env.GROQ_API_KEY || "").trim();
    } else if (provider === AIProvider.OPENAI) {
      baseUrl = this.cleanBaseUrl(baseUrl || "https://api.openai.com/v1");
      apiKey = apiKey || (process.env.OPENAI_API_KEY || "").trim();
    }

    if (!baseUrl) throw new Error(`${provider} Base URL not configured`);
    if (!apiKey) throw new Error(`${provider} API key not configured`);

    const model =
      (settings.model || "").trim() ||
      (provider === AIProvider.GROQ
        ? "llama-3.3-70b-versatile"
        : "gpt-4o-mini");

    const url = `${baseUrl}/chat/completions`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "add_expense",
              description: "Creates a new expense record in the business ledger.",
              parameters: {
                type: "object",
                properties: {
                  amount: {
                    type: "number",
                    description: "The amount of the expense",
                  },
                  title: {
                    type: "string",
                    description: "A brief title of the expense",
                  },
                  category: { type: "string", description: "Category of expense" },
                  description: {
                    type: "string",
                    description: "Additional details",
                  },
                },
                required: ["amount", "title"],
              },
            },
          },
          {
            type: "function",
            function: {
              name: "check_stock",
              description: "Queries the current inventory for a specific product.",
              parameters: {
                type: "object",
                properties: {
                  product_name: {
                    type: "string",
                    description: "The name of the product to check",
                  },
                },
                required: ["product_name"],
              },
            },
          },
        ],
        tool_choice: "auto",
        temperature: 0.4,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(
        `${provider} API error: ${response.status} ${response.statusText} :: ${err}`
      );
    }

    const data = await response.json();
    const choice = data?.choices?.[0];

    if (!choice?.message) {
      return { content: "No response from AI." };
    }

    // ✅ Tool Calls
    if (choice.message.tool_calls && choice.message.tool_calls.length > 0) {
      return {
        content: choice.message.content || "",
        toolCalls: choice.message.tool_calls.map((tc: { function?: { name?: string, arguments?: string } }) => ({
          name: tc.function?.name || "unknown",
          args: this.safeJsonParse(tc.function?.arguments || "{}"),
        })),
      };
    }

    // ✅ Normal Message
    return { content: choice.message.content || "" };
  }

  // ==========================
  // ✅ OLLAMA
  // ==========================
  private static async generateOllamaResponse(
    settings: AIConfig,
    messages: { role: string; content: string }[],
    systemPrompt: string
  ): Promise<AIResponse> {
    const baseUrl = this.cleanBaseUrl(settings.baseUrl || "http://localhost:11434");
    const model = (settings.model || "llama3.1:8b").trim();

    try {
      const response = await fetch(`${baseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages: [
            { 
              role: "system", 
              content: systemPrompt + "\n\nCRITICAL: If you need to use a tool, output ONLY the tool call. Do not explain your reasoning or provide conversational text if a tool is being invoked." 
            },
            ...messages.map((m: { role: string; content: string }) => ({ role: m.role, content: m.content })),
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "add_expense",
                description: "Creates a new expense record in the business ledger.",
                parameters: {
                  type: "object",
                  properties: {
                    amount: {
                      type: "number",
                      description: "The amount of the expense",
                    },
                    title: {
                      type: "string",
                      description: "A brief title of the expense",
                    },
                    category: { type: "string", description: "Category of expense" },
                    description: {
                      type: "string",
                      description: "Additional details",
                    },
                  },
                  required: ["amount", "title"],
                },
              },
            },
            {
              type: "function",
              function: {
                name: "check_stock",
                description: "Queries the current inventory for a specific product.",
                parameters: {
                  type: "object",
                  properties: {
                    product_name: {
                      type: "string",
                      description: "The name of the product to check",
                    },
                  },
                  required: ["product_name"],
                },
              },
            },
          ],
          stream: false,
          // Ollama supports tools in 0.3.0+
          options: {
            temperature: 0.1, // Lower temperature for more reliable tool calls
          }
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ollama Node Error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const content = data?.message?.content || "";
      
      // Basic check for tool calls if the model supports them (Ollama 0.3+)
      if (data?.message?.tool_calls && data.message.tool_calls.length > 0) {
        return {
          content: content,
          toolCalls: data.message.tool_calls.map((tc: { function: { name: string; arguments: string | Record<string, unknown> } }) => ({
            name: tc.function?.name,
            args: typeof tc.function?.arguments === 'string' 
              ? this.safeJsonParse(tc.function.arguments) 
              : (tc.function.arguments as Record<string, unknown>),
          })),
        };
      }

      // Fallback: If Ollama just returns text but we expect an action
      // models like llama3.1 sometimes get the tool call format wrong
      return { content };
    } catch (err: unknown) {
      const error = err as Error;
      console.error("Ollama Service Error:", error);
      throw new Error(`Ollama link failure: ${error.message}. Ensure terminal node is active at ${baseUrl}`);
    }
  }

}
