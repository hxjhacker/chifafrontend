import { NextRequest } from "next/server";
import { proxyAdminJson } from "@/lib/server/admin-backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ orderId?: string; id?: string }> },
) {
  const resolved = await params;
  const orderId = String(resolved.orderId || resolved.id || "").trim();
  return proxyAdminJson(req, `/api/admin/orders/${orderId}/refresh-tracking`);
}

