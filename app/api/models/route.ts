import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = process.env.AI_API_BASE_URL;
  const apiKey = process.env.AI_API_KEY;

  if (!baseUrl) {
    return NextResponse.json(
      { error: "AI_API_BASE_URL is not configured on the server." },
      { status: 500 }
    );
  }

  try {
    const upstream = await fetch(`${baseUrl.replace(/\/$/, "")}/models`, {
      method: "GET",
      headers: {
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      // Model list can change; never cache stale catalogs.
      cache: "no-store",
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Upstream gateway returned an error." },
        { status: upstream.status }
      );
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
    // Never leak stack traces to the client - log server-side only.
    console.error("[/api/models] upstream request failed", err);
    return NextResponse.json(
      { error: "The AI gateway did not respond." },
      { status: 504 }
    );
  }
}
