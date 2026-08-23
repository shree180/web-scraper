import { NextResponse } from "next/server";
import { fetchDataset } from "@/lib/brightdata";
import { getRun, updateRun } from "@/lib/db";
import { computeQuality, countTypeErrors } from "@/lib/quality";
import type { RunRecord } from "@/lib/run-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_WAIT_MS = 150_000;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id || !/^j_/.test(id)) {
    return NextResponse.json({ error: "A collection id (j_...) is required" }, { status: 400 });
  }

  try {
    const run = await getRun(id);
    if (!run) {
      return NextResponse.json({ error: "Unknown run id" }, { status: 404 });
    }

    // Already finished — return the stored result directly.
    if (run.status === "ready" || run.status === "error") {
      return NextResponse.json({ ready: true, run });
    }

    // Still building — poll Bright Data, persist, and return progress.
    const started = new Date(run.startedAt).getTime();
    if (Date.now() - started > MAX_WAIT_MS) {
      const timedOut = await updateRun(id, {
        status: "error",
        error: "Timed out waiting for results",
        finishedAt: new Date().toISOString(),
      });
      return NextResponse.json({ ready: true, run: timedOut });
    }

    const status = await fetchDataset(id);

    if (status.ready === false && status.status === "error") {
      const updated = await updateRun(id, {
        status: "error",
        error: status.message ?? "Scrape failed",
        finishedAt: new Date().toISOString(),
      });
      return NextResponse.json({ ready: true, run: updated });
    }

    if (status.ready === false) {
      return NextResponse.json({
        ready: false,
        id,
        keyword: run.keyword,
        status: "building",
      });
    }

    const products = status.rows;
    const quality = computeQuality(products);
    const typeErrors = countTypeErrors(products);
    // Store a bounded sample of products to keep the database small;
    // the full quality report (computed from all rows) is retained.
    const storedProducts = products.slice(0, 120);
    const updated = await updateRun(id, {
      status: "ready",
      products: storedProducts,
      quality,
      typeErrors,
      finishedAt: new Date().toISOString(),
    });
    return NextResponse.json({ ready: true, run: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    // Persist the failure so the UI can show it and history stays accurate.
    await updateRun(id, {
      status: "error",
      error: message,
      finishedAt: new Date().toISOString(),
    }).catch(() => {});
    const updated = await getRun(id);
    const fallback: RunRecord = {
      id,
      keyword: "",
      inputUrl: "",
      status: "error",
      products: [],
      quality: null,
      typeErrors: 0,
      error: message,
      startedAt: new Date().toISOString(),
    };
    return NextResponse.json({ ready: true, run: updated ?? fallback });
  }
}
