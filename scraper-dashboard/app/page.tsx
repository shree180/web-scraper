"use client";

import { useCallback, useEffect, useState } from "react";
import type { ProductRow } from "@/lib/brightdata";
import { computeQuality } from "@/lib/quality";

interface HistoryItem {
  id: string;
  url: string;
  startedAt: string;
  status: "running" | "done" | "error";
}

const DEFAULT_URL = "https://www.amazon.com/s?k=laptop";
const MAX_HISTORY = 8;

function formatPrice(row: ProductRow): string {
  const p = row.price;
  if (p === null || p === undefined) return "—";
  if (typeof p === "number") return `$${p.toFixed(2)}`;
  return `${p.symbol ?? ""}${p.value.toFixed(2)}`;
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <path d="M9.05 2.93c.3-.92 1.6-.92 1.9 0l1.28 3.95a1 1 0 0 0 .95.69h4.15c.97 0 1.37 1.24.59 1.81l-3.36 2.44a1 1 0 0 0-.36 1.12l1.28 3.95c.3.92-.75 1.69-1.54 1.12l-3.36-2.44a1 1 0 0 0-1.18 0l-3.36 2.44c-.78.57-1.84-.2-1.54-1.12l1.29-3.95a1 1 0 0 0-.37-1.12L2.07 9.38c-.78-.57-.38-1.81.6-1.81h4.14a1 1 0 0 0 .96-.69l1.28-3.95Z" />
    </svg>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
      <path fill="currentColor" className="opacity-90" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z" />
    </svg>
  );
}

export default function Dashboard() {
  const [url, setUrl] = useState(DEFAULT_URL);
  const [jobId, setJobId] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "triggering" | "building">("idle");
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [copied, setCopied] = useState(false);

  const quality = rows.length ? computeQuality(rows) : null;

  const updateHistory = useCallback((id: string, patch: Partial<HistoryItem>) => {
    setHistory((prev) => prev.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  }, []);

  useEffect(() => {
    if (!jobId) return;
    let cancelled = false;

    const tick = async () => {
      try {
        const res = await fetch(`/api/status?id=${encodeURIComponent(jobId)}`);
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? `Status ${res.status}`);

        if (cancelled) return;
        if (body.ready) {
          setRows(body.rows);
          setPhase("idle");
          updateHistory(jobId, { status: "done" });
        }
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Polling failed");
        setPhase("idle");
        updateHistory(jobId, { status: "error" });
      }
    };

    void tick();
    const timer = setInterval(() => void tick(), 5000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [jobId, updateHistory]);

  const runScrape = useCallback(async () => {
    setError(null);
    setRows([]);
    setJobId(null);
    setCopied(false);
    setPhase("triggering");

    try {
      const res = await fetch("/api/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? `Trigger failed (${res.status})`);

      const id: string = body.collection_id;
      setJobId(id);
      setPhase("building");
      setHistory((prev) =>
        [{ id, url, startedAt: new Date().toISOString(), status: "running" as const }, ...prev].slice(0, MAX_HISTORY),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start scrape");
      setPhase("idle");
    }
  }, [url]);

  const copyJobId = useCallback(() => {
    if (!jobId) return;
    void navigator.clipboard.writeText(jobId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [jobId]);

  const busy = phase !== "idle";

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-8">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 pb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white font-semibold text-sm">
            SS
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight leading-[1.15]">Scraper Studio</h1>
            <p className="text-sm text-ink-subtle">Self-healing Amazon product collector</p>
          </div>
        </div>
        <span
          title={busy ? `Collection is ${phase}` : "Collector is idle and ready"}
          className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-1 px-3 py-1 text-xs font-medium text-ink-muted"
        >
          <span className={`h-1.5 w-1.5 rounded-full ${busy ? "bg-warning animate-pulse" : "bg-success"}`} />
          {busy ? phase : "Ready"}
        </span>
      </header>

      {/* Run form */}
      <section aria-labelledby="run-heading" className="rounded-lg border border-hairline bg-surface-1 p-6">
        <h2 id="run-heading" className="sr-only">Run a scrape</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy) void runScrape();
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="scrape-url" className="sr-only">Amazon search URL</label>
          <input
            id="scrape-url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={busy}
            aria-invalid={error ? true : undefined}
            placeholder="https://www.amazon.com/s?k=..."
            className={`min-h-11 flex-1 rounded-lg border bg-canvas px-4 text-sm text-ink placeholder:text-ink-subtle/70 disabled:opacity-50 ${
              error ? "border-danger" : "border-hairline-strong"
            }`}
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-6 text-sm font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-accent"
          >
            {busy && <Spinner />}
            {busy ? "Running…" : "Run scrape"}
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-4 rounded-lg border border-danger/40 bg-danger/10 px-4 py-2.5 text-sm text-danger">
            {error}
          </p>
        )}
        {jobId && (
          <div role="status" className="relative mt-4 flex items-center gap-2">
            <p className="font-mono text-xs text-ink-subtle">
              Job <span className="text-accent-hover">{jobId}</span> — polling every 5s
            </p>
            <button
              type="button"
              onClick={copyJobId}
              aria-label="Copy job ID"
              title="Copy job ID"
              className="rounded-md p-1 text-ink-subtle transition-colors hover:bg-surface-3 hover:text-ink"
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4" aria-hidden="true">
                <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
                <path d="M10.5 5.5v-2A1.5 1.5 0 0 0 9 2H4a1.5 1.5 0 0 0-1.5 1.5V9A1.5 1.5 0 0 0 4 10.5h1.5" />
              </svg>
            </button>
            {copied && (
              <span className="animate-rise rounded-md bg-surface-3 px-2 py-0.5 text-xs text-success" role="status">
                Copied
              </span>
            )}
          </div>
        )}
      </section>

      {/* Stats */}
      <section aria-labelledby="stats-heading" className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <h2 id="stats-heading" className="sr-only">Metrics</h2>
        {quality ? (
          <>
            <StatCard label="Products" value={String(quality.totalRows)} title="Total products extracted this run" />
            <StatCard
              label="Health score"
              value={`${quality.healthScore}%`}
              tone={quality.healthScore >= 90 ? "success" : "warning"}
              title="Average field coverage across all six fields"
            />
            <StatCard label="Avg price" value={quality.avgPrice !== null ? `$${quality.avgPrice.toFixed(2)}` : "—"} title="Mean price across products with a price" />
            <StatCard label="Avg rating" value={quality.avgRating !== null ? quality.avgRating.toFixed(1) : "—"} title="Mean rating across rated products only" />
          </>
        ) : (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[88px]" />)
        )}
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_280px]">
        {/* Results */}
        <section aria-labelledby="results-heading" className="min-w-0">
          <h2 id="results-heading" className="pb-4 text-sm font-semibold tracking-tight leading-[1.15] text-ink-muted">
            Results {rows.length > 0 && <span className="font-normal text-ink-subtle">({rows.length})</span>}
          </h2>
          {busy && rows.length === 0 ? (
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16" />)}
            </div>
          ) : rows.length === 0 ? (
            <EmptyState />
          ) : (
            <ul className="space-y-2" role="list">
              {rows.slice(0, 100).map((row) => (
                <li key={row.product_url} className="animate-rise flex gap-4 rounded-lg border border-hairline bg-surface-1 p-4 transition-colors hover:bg-surface-2">
                  <ProductImage src={row.image_url} alt="" title={row.title} />
                  <div className="min-w-0 flex-1">
                    <a href={row.product_url} target="_blank" rel="noopener noreferrer" className="line-clamp-2 text-sm font-medium leading-[1.45] text-ink hover:text-accent-hover">
                      {row.title}
                    </a>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      {/* Price: accent color drives the eye to the critical data point */}
                      <span className="font-mono font-medium text-accent-hover">{formatPrice(row)}</span>
                      {typeof row.rating === "number" && (
                        <span className="inline-flex items-center gap-1 text-ink-muted">
                          <StarIcon className="h-4 w-4 text-warning" />
                          {row.rating}
                        </span>
                      )}
                      {typeof row.review_count === "number" && (
                        <span className="text-ink-subtle">({row.review_count.toLocaleString()} reviews)</span>
                      )}
                      {(row.rating === null || row.rating === undefined) && (
                        <span title="This product has no ratings yet on Amazon" className="rounded-md bg-surface-3 px-1.5 py-0.5 text-xs text-ink-subtle">
                          unrated
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {rows.length > 100 && (
            <p className="pt-4 text-center text-xs text-ink-subtle">Showing first 100 of {rows.length} products</p>
          )}
        </section>

        {/* Sidebar */}
        <aside className="space-y-8">
          {quality && (
            <section aria-labelledby="quality-heading" className="rounded-lg border border-hairline bg-surface-1 p-4">
              <h2 id="quality-heading" className="pb-4 text-sm font-semibold tracking-tight leading-[1.15]">Field coverage</h2>
              <ul className="space-y-3">
                {quality.fields.map((f) => (
                  <li key={f.field} title={`${f.present} of ${f.total} products have this field`}>
                    <div className="flex justify-between text-xs">
                      <span className="text-ink-muted">{f.label}</span>
                      <span className={f.pct >= 95 ? "text-success" : f.pct >= 80 ? "text-warning" : "text-danger"}>{f.pct}%</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-3" role="progressbar" aria-valuenow={f.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${f.label} coverage`}>
                      <div className={`h-full rounded-full ${f.pct >= 95 ? "bg-success" : f.pct >= 80 ? "bg-warning" : "bg-danger"}`} style={{ width: `${f.pct}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
              {quality.duplicates > 0 && (
                <p className="pt-4 text-xs text-warning">{quality.duplicates} duplicate URLs detected</p>
              )}
            </section>
          )}

          <section aria-labelledby="history-heading" className="rounded-lg border border-hairline bg-surface-1 p-4">
            <h2 id="history-heading" className="pb-4 text-sm font-semibold tracking-tight leading-[1.15]">Recent runs</h2>
            {history.length === 0 ? (
              <p className="text-xs text-ink-subtle">No runs yet.</p>
            ) : (
              <ol className="space-y-2" role="list">
                {history.map((h) => (
                  <li key={h.id} className="rounded-lg border border-hairline bg-canvas p-3">
                    <div className="flex items-center gap-2">
                      <span
                        title={h.status === "done" ? "Completed" : h.status === "error" ? "Failed" : "In progress"}
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${h.status === "done" ? "bg-success" : h.status === "error" ? "bg-danger" : "bg-warning animate-pulse"}`}
                      />
                      <time className="ml-auto text-xs text-ink-subtle">
                        {new Date(h.startedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      </time>
                    </div>
                    <p className="truncate pt-1 font-mono text-xs text-ink-muted" title={h.id}>{h.id}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

function StatCard({ label, value, tone, title }: { label: string; value: string; tone?: "success" | "warning"; title?: string }) {
  return (
    <div title={title} className="rounded-lg border border-hairline bg-surface-1 p-4">
      <p className="text-xs text-ink-subtle">{label}</p>
      <p className={`pt-1 text-2xl font-semibold tracking-tight leading-[1.15] ${tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : "text-ink"}`}>
        {value}
      </p>
    </div>
  );
}

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg border border-hairline bg-surface-2 ${className ?? ""}`} aria-hidden="true" />;
}

function ProductImage({ src, alt, title }: { src: string | null; alt: string; title: string }) {
  if (!src) {
    return <div className="h-16 w-16 shrink-0 rounded-lg bg-surface-3" aria-hidden="true" />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} title={title} loading="lazy" width={64} height={64} className="h-16 w-16 shrink-0 rounded-lg object-contain" />;
}

function EmptyState() {
  return (
    <div className="rounded-lg border border-dashed border-hairline-strong bg-surface-1/50 px-6 py-16 text-center">
      <p className="text-sm font-medium text-ink-muted">No results yet</p>
      <p className="mx-auto max-w-sm pt-2 text-sm text-ink-subtle">
        Enter an Amazon search URL above and hit Run scrape. Products appear here when the collection finishes (~1–2 min).
      </p>
    </div>
  );
}
