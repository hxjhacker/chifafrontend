import { NextRequest } from "next/server";
import { proxyAdminJson } from "@/lib/server/admin-backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const raw = await req.text();
  return proxyAdminJson(req, "/api/admin/orders/validate-cities", raw);
}
