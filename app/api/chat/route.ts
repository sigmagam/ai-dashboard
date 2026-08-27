import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const baseUrl = process.env.AI_API_BASE_URL;
  const apiKey = process.env.AI_API_KEY;

  if (!baseUrl) {
    return NextResponse.json(
      { error: "AI_API_BASE_URL is not configured on the server." },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { model, messages, stream } = (body ?? {}) as {
    model?: string;
    messages?: unknown;
    stream?: boolean;
  };

  if (!model || !Array.isArray(messages)) {
    return NextResponse.json(
      { error: "Request must include 'model' and 'messages'." },
      { status: 400 }
    );
  }

  try {
    const upstream = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify({ model, messages, stream: !!stream }),
      // Streaming responses must not be cached or buffered by the platform.
      cache: "no-store",
    });

    if (!upstream.ok) {
      const text = await upstream.text().catch(() => "");
      console.error("[/api/chat] upstream error", upstream.status, text);
      return NextResponse.json(
        { error: "Upstream gateway returned an error." },
        { status: upstream.status }
      );
    }

    if (stream && upstream.body) {
      // Pass the SSE stream straight through to the client untouched.
      return new NextResponse(upstream.body, {
        status: 200,
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        },
      });
    }

    const data = await upstream.json().catch(() => null);
    if (!data) {
      return NextResponse.json(
        { error: "Upstream gateway returned invalid JSON." },
        { status: 502 }
      );
    }
    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    console.error("[/api/chat] upstream request failed", err);
    return NextResponse.json(
      { error: "The AI gateway did not respond." },
      { status: 504 }
    );
  }
}
