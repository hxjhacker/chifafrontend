import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/server/admin-backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return proxyAdminRequest(req, `/api/admin/orders/${encodeURIComponent(id)}/resolve-city`, "POST");
}
