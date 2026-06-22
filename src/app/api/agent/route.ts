import { aiAgent } from "@/lib/agent";
import { createAgentUIStreamResponse } from "ai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      {
        error:
          "OPENAI_API_KEY is not configured. Add it to your environment variables.",
      },
      { status: 500 },
    );
  }

  try {
    const body = (await request.json()) as { messages?: unknown };
    const messages = Array.isArray(body?.messages) ? body.messages : [];

    return createAgentUIStreamResponse({
      agent: aiAgent,
      uiMessages: messages,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
