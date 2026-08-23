import { NextResponse } from "next/server";
import { triggerScrape } from "@/lib/brightdata";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const url: string | undefined =
      typeof body?.url === "string" && body.url.trim()
        ? body.url.trim()
        : undefined;

    if (!url || !/^https?:\/\//.test(url)) {
      return NextResponse.json(
        { error: "A valid https URL is required" },
        { status: 400 },
      );
    }

    if (!/amazon\.com/.test(url)) {
      return NextResponse.json(
        { error: "Only amazon.com URLs are supported by this collector" },
        { status: 400 },
      );
    }

    const result = await triggerScrape(url);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
