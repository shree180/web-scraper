import { NextResponse } from "next/server";
import { listRuns } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const runs = await listRuns();
  const summary = runs.map((r) => ({
    id: r.id,
    keyword: r.keyword,
    inputUrl: r.inputUrl,
    status: r.status,
    totalRows: r.quality?.totalRows ?? 0,
    healthScore: r.quality?.healthScore ?? null,
    typeErrors: r.typeErrors,
    error: r.error ?? null,
    startedAt: r.startedAt,
    finishedAt: r.finishedAt ?? null,
  }));
  return NextResponse.json({ runs: summary });
}
