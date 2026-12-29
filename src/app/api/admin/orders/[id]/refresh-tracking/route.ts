import { NextRequest } from "next/server";
import { proxyAdminJson } from "@/lib/server/admin-backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return proxyAdminJson(req, `/api/admin/orders/${id}/refresh-tracking`);
}
