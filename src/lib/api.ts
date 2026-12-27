import { API_URL } from "./cn";

export type OrderPayload = {
  full_name: string;
  phone: string;
  city: string;
  address?: string | null;
  product_slug: string;
  size_cm?: number | null;
  tier_qty: 1 | 2 | 3;
  cross_sell_slug?: string | null;
  event_id: string;
  fbp?: string | null;
  fbc?: string | null;
  ttclid?: string | null;
  sccid?: string | null;
  landing_url?: string | null;
  defer_purchase?: boolean;
};

export type OrderResponse = {
  order_id: string;
  status: string;
  full_name: string;
  phone_national: string;
  city: string;
  product_slug: string;
  size_cm?: number | null;
  tier_qty: number;
  cross_sell_slug: string | null;
  upsell_slug: string | null;
  subtotal: number;
  total: number;
  currency: string;
  items: { product_slug: string; role: string; quantity: number; line_total: number }[];
  upsell_offer: { price: number; candidates: string[] };
  purchase_event_id?: string;
};

async function parse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.text();
    throw new Error(body || `http_${res.status}`);
  }
  return res.json() as Promise<T>;
}

function apiPath(path: string) {
  return `${API_URL}${path}`;
}

export async function submitOrder(payload: OrderPayload) {
  const res = await fetch(apiPath("/api/orders"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parse<OrderResponse>(res);
}

export async function submitUpsell(orderId: string, productSlug: string, eventId: string) {
  const res = await fetch(apiPath(`/api/orders/${orderId}/upsell`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ product_slug: productSlug, event_id: eventId }),
  });
  return parse<OrderResponse>(res);
}

export async function fetchOrder(orderId: string) {
  const res = await fetch(apiPath(`/api/orders/${orderId}`), { cache: "no-store" });
  return parse<OrderResponse>(res);
}

export async function finalizePurchase(orderId: string) {
  try {
    await fetch(apiPath(`/api/orders/${orderId}/purchase`), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
    });
  } catch {
    /* pixel still fires */
  }
}

export async function sendTracking(body: Record<string, unknown>) {
  try {
    await fetch(apiPath("/api/tracking/events"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    });
  } catch {
    /* client pixels still fire */
  }
}

export async function sendPageView(kind: "store" | "product", productSlug?: string | null) {
  try {
    await fetch(apiPath("/api/tracking/page-views"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind,
        product_slug: productSlug || null,
        path: typeof window !== "undefined" ? window.location.pathname : "",
      }),
      keepalive: true,
    });
  } catch {
    /* observatory still loads without this hit */
  }
}
