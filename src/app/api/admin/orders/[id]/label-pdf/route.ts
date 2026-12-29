import { NextRequest } from "next/server";
import { proxyAdminGet } from "@/lib/server/admin-backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return proxyAdminGet(req, `/api/admin/orders/${id}/label-pdf`, "application/pdf");
}
