import { NextRequest } from "next/server";
import { proxyAdminGet } from "@/lib/server/admin-backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return proxyAdminGet(req, "/api/admin/cities", "application/json", 12000);
}
