const API_BASE = "https://api.brightdata.com";

export const DEFAULT_COLLECTOR_ID =
  process.env.BRIGHTDATA_COLLECTOR_ID ?? "c_mswu2njx286ekgciez";

function authHeaders(): HeadersInit {
  const token = process.env.BRIGHTDATA_API_TOKEN;
  if (!token) {
    throw new Error("BRIGHTDATA_API_TOKEN is not configured");
  }
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export interface TriggerResult {
  collection_id: string;
}

export async function triggerScrape(url: string): Promise<TriggerResult> {
  const res = await fetch(
    `${API_BASE}/dca/trigger?collector=${DEFAULT_COLLECTOR_ID}&queue_next=1&name=dashboard-run`,
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify([{ url }]),
      cache: "no-store",
    },
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Trigger failed (${res.status}): ${body.slice(0, 300)}`);
  }

  return res.json();
}

export type DatasetStatus =
  | { ready: false; status: string; message?: string }
  | { ready: true; rows: ProductRow[] };

export interface PriceInfo {
  value: number;
  currency?: string;
  symbol?: string;
}

export interface ProductRow {
  title: string;
  price: PriceInfo | number | null;
  product_url: string;
  rating: number | null;
  review_count: number | null;
  image_url: string | null;
  input?: { url?: string };
}

export async function fetchDataset(id: string): Promise<DatasetStatus> {
  const res = await fetch(`${API_BASE}/dca/dataset?id=${id}`, {
    headers: authHeaders(),
    cache: "no-store",
  });

  if (res.status === 202) {
    const body = await res.json().catch(() => ({}));
    return {
      ready: false,
      status: body?.status ?? "building",
      message: body?.message,
    };
  }

  if (!res.ok) {
    throw new Error(`Dataset fetch failed (${res.status})`);
  }

  const rows = await res.json();
  return { ready: true, rows };
}
