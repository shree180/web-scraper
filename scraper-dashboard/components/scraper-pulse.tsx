"use client";

import { useEffect, useRef, useState } from "react";
import { Copy, Check } from "lucide-react";
import { useLiveScrape } from "@/components/live-scrape";
import { StatusBadge, type StatusState } from "@/components/status-badge";

export const COLLECTOR_ID = "c_mswu2njx286ekgciez";

function useCountUp(target: number, duration = 900) {
  const [val, setVal] = useState(target);
  const valRef = useRef(target);
  useEffect(() => {
    const from = valRef.current;
    const start = performance.now();
    let id = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(from + (target - from) * eased);
      setVal(next);
      valRef.current = next;
      if (t < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [target, duration]);
  return val;
}

export function ScraperPulse() {
  const { latest } = useLiveScrape();
  const isReady = latest?.status === "ready";
  const isBuilding = latest?.status === "building";

  const products = isReady ? (latest!.quality?.totalRows ?? 0) : null;
  const typeErrors = isReady ? latest!.typeErrors : null;
  const fieldsOk = isReady ? latest!.quality?.fields.filter((f) => f.pct >= 95).length : null;

  const state: StatusState =
    latest?.status === "building" ? "running" : latest?.status === "error" ? "broken" : "healthy";

  const shown = useCountUp(products ?? 0);
  const [copied, setCopied] = useState(false);

  const dotClass =
    state === "running" ? "dot--live" : state === "broken" ? "dot--error" : "dot--ready";

  return (
    <div className="card-hairline group relative overflow-hidden p-6">
      {/* header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`dot ${dotClass}`} />
          <span className="font-mono text-[11px] tracking-[0.2em] text-mute">COLLECTOR ACTIVE</span>
        </div>
        <StatusBadge state={state} size="sm" />
      </div>

      {/* collector id */}
      <div className="mt-4 flex items-center gap-2">
        <code className="code-chip">{COLLECTOR_ID}</code>
        <button
          onClick={() => {
            navigator.clipboard.writeText(COLLECTOR_ID);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
          className="rounded-sm p-1 text-mute transition-colors hover:text-ink"
          aria-label="Copy collector ID"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* primary metric */}
      <div className="mt-6">
        <p className="font-display text-[56px] font-semibold leading-none tracking-tight text-ink-strong">
          {isBuilding ? "···" : isReady ? shown : "—"}
        </p>
        <p className="mt-2 text-[13px] text-mute">
          {isReady
            ? "products extracted this run"
            : isBuilding
              ? "collecting live results…"
              : "no live run yet — runs persist in the database"}
        </p>
      </div>

      {/* sub metrics */}
      <div className="mt-6 grid grid-cols-2 overflow-hidden rounded-md border border-hairline">
        <div className="relative bg-canvas-soft p-4">
          <p className="text-[22px] font-semibold text-primary">{fieldsOk !== null ? `${fieldsOk}/6` : "—"}</p>
          <p className="text-[12px] text-mute">typed fields</p>
          <div className="pointer-events-none absolute inset-x-3 bottom-2 flex flex-wrap gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            {["title", "price", "rating", "reviews", "image", "url"].map((f) => (
              <span key={f} className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-body">
                {f}
              </span>
            ))}
          </div>
        </div>
        <div className="bg-canvas-soft p-4">
          <p className="text-[22px] font-semibold text-primary">{typeErrors !== null ? typeErrors : "—"}</p>
          <p className="text-[12px] text-mute">schema errors</p>
        </div>
      </div>

      {/* living pulse */}
      <div className="mt-6 conn conn--active">
        <span className="pulse-dot" />
      </div>
      <p className="mt-3 text-[12px] text-mute">Streaming structured rows from Bright Data</p>
    </div>
  );
}
