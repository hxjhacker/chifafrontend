import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 15;

function backendBase() {
  return (
    process.env.INTERNAL_API_URL ||
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://chifaglow_backend:8000"
  ).replace(/\/$/, "");
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const target = `${backendBase()}/api/webhooks/ozonexpress`;
  try {
    const res = await fetch(target, {
      method: "POST",
      cache: "no-store",
      headers: {
        "content-type": req.headers.get("content-type") || "application/json",
        "x-ozon-token": req.headers.get("x-ozon-token") || "",
        "x-webhook-token": req.headers.get("x-webhook-token") || "",
      },
      body: rawBody,
    });
    const text = await res.text();
    try {
      return NextResponse.json(JSON.parse(text), { status: res.status });
    } catch {
      return NextResponse.json({ ok: res.ok, raw: text }, { status: res.status });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "webhook_proxy_failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

