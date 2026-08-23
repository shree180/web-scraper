"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Copy, Check, Search, AlertCircle, Inbox } from "lucide-react";
import type { ProductRow } from "@/lib/brightdata";
import { computeQuality } from "@/lib/quality";

interface HistoryItem {
  id: string;
  url: string;
  keyword: string;
  startedAt: string;
  status: "building" | "ready" | "error";
  totalRows: number;
  healthScore: number | null;
}

interface RunSummary {
  id: string;
  inputUrl: string;
  keyword: string;
  startedAt: string;
  status: "building" | "ready" | "error";
  totalRows: number;
  healthScore: number | null;
}

const DEFAULT_URL = "https://www.amazon.com/s?k=laptop";
const MAX_HISTORY = 8;

function formatPrice(row: ProductRow): string {
  const p = row.price;
  if (p === null || p === undefined) return "—";
  if (typeof p === "number") return `$${p.toFixed(2)}`;
  return `${p.symbol ?? ""}${p.value.toFixed(2)}`;
}
function formatNum(n: number | null): string {
  return n == null ? "—" : n.toLocaleString();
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
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path fill="currentColor" className="opacity-90" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z" />
    </svg>
  );
}

export default function Dashboard() {
  const [url, setUrl] = useState(DEFAULT_URL);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "triggering" | "building">("idle");
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [view, setView] = useState<"cards" | "table" | "json">("cards");
  const [copied, setCopied] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const quality = rows.length ? computeQuality(rows) : null;
  const busy = phase !== "idle";

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/runs", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const items: HistoryItem[] = (data.runs ?? []).map((r: RunSummary) => ({
        id: r.id,
        url: r.inputUrl,
        keyword: r.keyword,
        startedAt: r.startedAt,
        status: r.status,
        totalRows: r.totalRows ?? 0,
        healthScore: r.healthScore ?? null,
      }));
      setHistory(items);
    } catch {
      /* ignore */
    }
  }, []);

  const loadRun = useCallback(
    async (id: string) => {
      try {
        const res = await fetch(`/api/runs/${encodeURIComponent(id)}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const run = data.run;
        if (!run) return;
        setRows(run.products ?? []);
        setJobId(null);
        setError(null);
        setPhase("idle");
        setSelectedId(id);
      } catch {
        /* ignore */
      }
    },
    [],
  );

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
          setSelectedId(jobId);
          void loadHistory();
        }
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Polling failed");
        setPhase("idle");
        void loadHistory();
      }
    };

    void tick();
    const timer = setInterval(() => void tick(), 5000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [jobId, loadHistory]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/runs", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        const items: HistoryItem[] = (data.runs ?? []).map((r: RunSummary) => ({
          id: r.id,
          url: r.inputUrl,
          keyword: r.keyword,
          startedAt: r.startedAt,
          status: r.status,
          totalRows: r.totalRows ?? 0,
          healthScore: r.healthScore ?? null,
        }));
        setHistory(items);
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const validate = (value: string): string | null => {
    if (!/^https?:\/\//.test(value)) return "Enter a full URL starting with http(s)://";
    if (!/amazon\.com/.test(value)) return "Only amazon.com search URLs are supported";
    return null;
  };

  const runScrape = useCallback(async () => {
    const v = validate(url);
    setUrlError(v);
    if (v) return;

    setError(null);
    setRows([]);
    setJobId(null);
    setCopied(false);
    setSelectedId(null);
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
        [
          {
            id,
            url,
            keyword: "",
            startedAt: new Date().toISOString(),
            status: "building" as const,
            totalRows: 0,
            healthScore: null,
          },
          ...prev,
        ].slice(0, MAX_HISTORY),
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

  const copyAll = useCallback(() => {
    if (!rows.length) return;
    void navigator.clipboard.writeText(JSON.stringify(rows, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [rows]);

  const download = useCallback(() => {
    if (!rows.length) return;
    const blob = new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `scrape-${jobId ?? "results"}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }, [rows, jobId]);

  const phaseLabel = phase === "triggering" ? "Starting…" : phase === "building" ? "Collecting…" : "Ready";

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-8">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 pb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary font-semibold text-sm text-on-primary">
            SS
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight leading-tight text-ink">Scraper Studio</h1>
            <p className="text-sm text-mute">Self-healing Amazon product collector</p>
          </div>
        </div>
        <span
          title={busy ? `Collector is ${phase}` : "Collector is idle and ready"}
          className={`badge ${busy ? "badge--accent" : "badge--success"}`}
        >
          <span className={`dot ${busy ? "dot--live" : "dot--ready"}`} />
          {phaseLabel}
        </span>
      </header>

      {/* Run form */}
      <section aria-labelledby="run-heading" className="panel p-5 sm:p-6">
        <h2 id="run-heading" className="sr-only">Run a scrape</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy) void runScrape();
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="scrape-url" className="sr-only">Amazon search URL</label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
            <input
              id="scrape-url"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (urlError) setUrlError(validate(e.target.value));
              }}
              disabled={busy}
              aria-invalid={urlError ? true : undefined}
              aria-describedby={urlError ? "url-error" : undefined}
              placeholder="https://www.amazon.com/s?k=..."
              className={`input pl-9 ${urlError ? "input--error" : ""}`}
            />
          </div>
          <button type="submit" disabled={busy} className="btn-primary min-h-11 px-6">
            {busy && <Spinner />}
            {busy ? "Running…" : "Run scrape"}
          </button>
        </form>

        {urlError && (
          <p id="url-error" role="alert" className="mt-3 flex items-center gap-2 text-sm text-danger">
            <AlertCircle className="h-4 w-4" /> {urlError}
          </p>
        )}

        {jobId && (
          <div className="mt-4 flex items-center gap-2">
            <p className="font-mono text-xs text-mute">
              Job <span className="text-accent">{jobId}</span> — polling every 5s
            </p>
            <button
              type="button"
              onClick={copyJobId}
              aria-label="Copy job ID"
              title="Copy job ID"
              className="rounded-md p-1 text-mute transition-colors hover:bg-surface-2 hover:text-ink"
            >
              {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        )}
      </section>

      {/* Stats */}
      <section aria-labelledby="stats-heading" className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <h2 id="stats-heading" className="sr-only">Metrics</h2>
        {quality ? (
          <>
            <div className="stat">
              <p className="stat-label">Products</p>
              <p className="stat-value">{quality.totalRows}</p>
            </div>
            <div className="stat">
              <p className="stat-label">Health score</p>
              <p className={`stat-value ${quality.healthScore >= 90 ? "text-primary" : quality.healthScore >= 80 ? "text-warning" : "text-danger"}`}>
                {quality.healthScore}%
              </p>
            </div>
            <div className="stat">
              <p className="stat-label">Avg price</p>
              <p className="stat-value">{quality.avgPrice !== null ? `$${quality.avgPrice.toFixed(0)}` : "—"}</p>
            </div>
            <div className="stat">
              <p className="stat-label">Avg rating</p>
              <p className="stat-value">{quality.avgRating !== null ? quality.avgRating.toFixed(1) : "—"}</p>
            </div>
          </>
        ) : (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="stat animate-pulse opacity-60" />
          ))
        )}
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_280px]">
        {/* Results */}
        <section aria-labelledby="results-heading" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
            <h2 id="results-heading" className="text-sm font-semibold tracking-tight text-mute">
              Results {rows.length > 0 && <span className="font-normal text-body">({rows.length})</span>}
            </h2>
            <div className="flex items-center gap-2">
              {rows.length > 0 && (
                <>
                  <button onClick={copyAll} className="btn-outline px-3 py-2 text-[13px]">
                    {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                  <button onClick={download} className="btn-outline px-3 py-2 text-[13px]" aria-label="Download JSON">
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
              <div className="seg" role="tablist" aria-label="Result view">
                {(["cards", "table", "json"] as const).map((v) => (
                  <button
                    key={v}
                    role="tab"
                    aria-selected={view === v}
                    onClick={() => setView(v)}
                    className={`seg-btn ${view === v ? "seg-btn--active" : ""}`}
                  >
                    {v[0].toUpperCase() + v.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Loading */}
          {busy && rows.length === 0 && (
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-lg border border-hairline bg-surface-2" />
              ))}
              <p className="pt-2 text-center text-xs text-mute">Collecting products…</p>
            </div>
          )}

          {/* Empty */}
          {!busy && rows.length === 0 && (
            <div className="empty">
              <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface-2">
                <Inbox className="h-5 w-5 text-mute" />
              </div>
              <p className="text-sm font-medium text-ink">No results yet</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-mute">
                Enter an Amazon search URL above and run a scrape. Products appear here when the collection finishes (~1–2 min).
              </p>
            </div>
          )}

          {/* Error */}
          {error && rows.length === 0 && (
            <div className="errorbox flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-medium">Something went wrong</p>
                <p className="mt-0.5 text-[13px] opacity-90">{error}</p>
                <button onClick={() => void runScrape()} className="mt-2 text-[13px] font-medium text-primary underline-offset-2 hover:underline">
                  Retry
                </button>
              </div>
            </div>
          )}

          {/* Cards */}
          {!busy && rows.length > 0 && view === "cards" && (
            <ul className="space-y-2" role="list">
              {rows.slice(0, 100).map((row) => (
                <li
                  key={row.product_url}
                  className="animate-rise flex gap-4 rounded-lg border border-hairline bg-surface-2 p-4 transition-colors hover:border-primary/50"
                >
                  <ProductImage src={row.image_url} title={row.title} />
                  <div className="min-w-0 flex-1">
                    <a href={row.product_url} target="_blank" rel="noopener noreferrer" className="line-clamp-2 text-sm font-medium leading-snug text-ink hover:text-primary">
                      {row.title}
                    </a>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span className="font-mono font-medium text-primary">{formatPrice(row)}</span>
                      {typeof row.rating === "number" && (
                        <span className="inline-flex items-center gap-1 text-mute">
                          <StarIcon className="h-4 w-4 text-warning" />
                          {row.rating}
                        </span>
                      )}
                      {typeof row.review_count === "number" && (
                        <span className="text-mute">({formatNum(row.review_count)} reviews)</span>
                      )}
                      {(row.rating === null || row.rating === undefined) && (
                        <span className="rounded-md bg-surface-3 px-1.5 py-0.5 text-xs text-mute">unrated</span>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Table */}
          {!busy && rows.length > 0 && view === "table" && (
            <div className="overflow-x-auto rounded-lg border border-hairline">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-hairline bg-surface-2 text-xs uppercase tracking-wide text-mute">
                    <th className="px-4 py-3 font-medium">Product</th>
                    <th className="px-4 py-3 font-medium">Price</th>
                    <th className="px-4 py-3 font-medium">Rating</th>
                    <th className="px-4 py-3 font-medium">Reviews</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 100).map((row) => (
                    <tr key={row.product_url} className="border-b border-hairline/60 last:border-0 hover:bg-surface-2">
                      <td className="max-w-[360px] px-4 py-3">
                        <a href={row.product_url} target="_blank" rel="noopener noreferrer" className="line-clamp-1 text-ink hover:text-primary">
                          {row.title}
                        </a>
                      </td>
                      <td className="px-4 py-3 font-mono text-primary">{formatPrice(row)}</td>
                      <td className="px-4 py-3 text-mute">{typeof row.rating === "number" ? row.rating : "—"}</td>
                      <td className="px-4 py-3 text-mute">{formatNum(row.review_count)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* JSON */}
          {!busy && rows.length > 0 && view === "json" && (
            <pre className="max-h-[640px] overflow-auto rounded-lg border border-hairline bg-surface-2 p-4 font-mono text-[12px] leading-6 text-body">
              {JSON.stringify(rows, null, 2)}
            </pre>
          )}

          {rows.length > 100 && (
            <p className="pt-4 text-center text-xs text-mute">Showing first 100 of {rows.length} products</p>
          )}
        </section>

        {/* Sidebar */}
        <aside className="space-y-8">
          {quality && (
            <section aria-labelledby="quality-heading" className="panel p-4">
              <h2 id="quality-heading" className="pb-4 text-sm font-semibold tracking-tight text-ink">Field coverage</h2>
              <ul className="space-y-3">
                {quality.fields.map((f) => (
                  <li key={f.field} title={`${f.present} of ${f.total} products have this field`}>
                    <div className="flex justify-between text-xs">
                      <span className="text-mute">{f.label}</span>
                      <span className={f.pct >= 95 ? "text-primary" : f.pct >= 80 ? "text-warning" : "text-danger"}>{f.pct}%</span>
                    </div>
                    <div className="bar mt-1">
                      <div
                        className={`bar-fill ${f.pct >= 95 ? "" : f.pct >= 80 ? "bar-fill--warn" : "bar-fill--danger"}`}
                        style={{ width: `${f.pct}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              {quality.duplicates > 0 && (
                <p className="pt-4 text-xs text-warning">{quality.duplicates} duplicate URLs detected</p>
              )}
            </section>
          )}

          <section aria-labelledby="history-heading" className="panel p-4">
            <h2 id="history-heading" className="pb-4 text-sm font-semibold tracking-tight text-ink">Recent runs</h2>
            {history.length === 0 ? (
              <p className="text-xs text-mute">No runs yet.</p>
            ) : (
              <ol className="space-y-2" role="list">
                {history.map((h) => {
                  const dotClass =
                    h.status === "ready" ? "dot--ready" : h.status === "error" ? "dot--error" : "dot--live";
                  const statusLabel =
                    h.status === "ready" ? "Completed" : h.status === "error" ? "Failed" : "In progress";
                  const isSelected = selectedId === h.id;
                  return (
                    <li key={h.id}>
                      <button
                        type="button"
                        onClick={() => void loadRun(h.id)}
                        className={`w-full rounded-lg border bg-surface-2 p-3 text-left transition-colors hover:border-primary/50 ${
                          isSelected ? "border-primary/60" : "border-hairline"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span title={statusLabel} className={`dot ${dotClass}`} />
                          <span className="truncate text-xs font-medium text-ink">{h.keyword || h.id}</span>
                          <time className="ml-auto text-xs text-mute">
                            {new Date(h.startedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </time>
                        </div>
                        <div className="flex items-center justify-between pt-1 font-mono text-xs text-mute">
                          <span className="truncate" title={h.id}>{h.id}</span>
                          <span className={h.status === "error" ? "text-danger" : "text-primary"}>
                            {h.status === "error" ? "failed" : `${h.totalRows} rows`}
                            {h.healthScore !== null && h.status === "ready" ? ` · ${h.healthScore}%` : ""}
                          </span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

function ProductImage({ src, title }: { src: string | null; title: string }) {
  if (!src) {
    return <div className="h-16 w-16 shrink-0 rounded-lg bg-surface-3" aria-hidden="true" />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" title={title} loading="lazy" width={64} height={64} className="h-16 w-16 shrink-0 rounded-lg border border-hairline object-contain" />
  );
}
