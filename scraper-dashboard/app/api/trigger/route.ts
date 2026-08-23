import { NextResponse } from "next/server";
import { triggerScrape } from "@/lib/brightdata";
import { createRun } from "@/lib/db";
import type { RunRecord } from "@/lib/run-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function keywordFromUrl(url: string): string {
  try {
    const u = new URL(url);
    const k = u.searchParams.get("k") ?? u.searchParams.get("keyword");
    if (k) return k.trim();
    const seg = u.pathname.split("/").filter(Boolean);
    return seg[seg.length - 1] || "search";
  } catch {
    return "search";
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const url: string | undefined =
      typeof body?.url === "string" && body.url.trim() ? body.url.trim() : undefined;

    if (!url || !/^https?:\/\//.test(url)) {
      return NextResponse.json({ error: "A valid https URL is required" }, { status: 400 });
    }
    if (!/amazon\.com/.test(url)) {
      return NextResponse.json(
        { error: "Only amazon.com URLs are supported by this collector" },
        { status: 400 },
      );
    }

    const result = await triggerScrape(url);
    const id = result.collection_id;

    const record: RunRecord = {
      id,
      keyword: keywordFromUrl(url),
      inputUrl: url,
      status: "building",
      products: [],
      quality: null,
      typeErrors: 0,
      startedAt: new Date().toISOString(),
    };
    await createRun(record);

    return NextResponse.json({ id, keyword: record.keyword, collection_id: id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    const status = message.includes("not configured") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
