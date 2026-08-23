"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Globe, Bot, Database } from "lucide-react";
import { StatusBadge, type StatusState } from "@/components/status-badge";
import { COLLECTOR_ID } from "@/components/scraper-pulse";

const STEPS: { label: string; status: StatusState; dur: number }[] = [
  { label: "HEALTHY", status: "healthy", dur: 600 },
  { label: "SITE CHANGED DETECTED", status: "review", dur: 650 },
  { label: "SCRAPER BROKEN", status: "broken", dur: 950 },
  { label: "AI ANALYZING", status: "healing", dur: 950 },
  { label: "HEAL PROPOSED", status: "review", dur: 550 },
  { label: "HEAL APPROVED", status: "healing", dur: 450 },
  { label: "HEALTHY", status: "healthy", dur: 700 },
];

type Conn = "active" | "broken" | "analyzing";

function Node({
  icon: Icon,
  label,
  sub,
  dim,
  analyzing,
}: {
  icon: typeof Globe;
  label: string;
  sub: string;
  dim?: boolean;
  analyzing?: boolean;
}) {
  return (
    <div
      className={`relative flex flex-col items-center gap-2 rounded-md border p-3 transition-all duration-300 ${
        dim ? "border-hairline opacity-40" : "border-hairline-active bg-surface-2"
      }`}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-md bg-canvas text-primary">
        <Icon className="h-4 w-4" />
      </span>
      <div className="text-center">
        <p className="text-[12px] font-semibold text-ink">{label}</p>
        <p className="font-mono text-[10px] text-mute">{sub}</p>
      </div>
      {analyzing && <span className="scan-line" />}
    </div>
  );
}

function Connector({ state }: { state: Conn }) {
  return (
    <div className={`conn ${state === "broken" ? "conn--broken" : "conn--active"} flex-1 min-w-[28px]`}>
      {state !== "broken" && <span className="pulse-dot" />}
    </div>
  );
}

export function HealingSimulator({ healthyProducts = null }: { healthyProducts?: number | null }) {
  const [idx, setIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const start = () => {
    clearTimers();
    setIdx(0);
    setRunning(true);
    let acc = 0;
    for (let i = 1; i < STEPS.length; i++) {
      acc += STEPS[i - 1].dur;
      const t = setTimeout(() => setIdx(i), acc);
      timers.current.push(t);
    }
    const end = setTimeout(() => setRunning(false), acc + STEPS[STEPS.length - 1].dur);
    timers.current.push(end);
  };

  useEffect(() => () => clearTimers(), []);

  const step = STEPS[idx];
  const isBroken = step.status === "broken";
  const isAnalyzing = step.status === "healing";
  const isHealthy = step.status === "healthy";

  const connState: Conn = isBroken ? "broken" : isAnalyzing ? "analyzing" : "active";
  const selectorStage: "before" | "detected" | "after" = isBroken
    ? "before"
    : isHealthy
      ? "after"
      : "detected";

  const products = isBroken ? 0 : healthyProducts;
  const coverage = isBroken ? 0 : 100;
  const errors = isBroken ? 6 : 0;

  return (
    <div className="card-featured overflow-hidden">
      {/* toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-5 py-4">
        <div className="flex items-center gap-3">
          <StatusBadge state={step.status} />
          <span className="font-mono text-[12px] text-mute">{step.label}</span>
        </div>
        <div className="flex items-center gap-2">
          {running ? (
            <span className="inline-flex items-center gap-2 rounded-md border border-hairline bg-canvas px-3 py-2 text-[13px] text-mute">
              <span className="dot dot--healing" /> Simulating…
            </span>
          ) : (
            <button onClick={start} className="btn-primary px-4 py-2 text-[13px]">
              <Play className="h-3.5 w-3.5" /> Simulate Site Change
            </button>
          )}
          {idx > 0 && !running && (
            <button onClick={start} className="btn-outline px-3 py-2 text-[13px]" aria-label="Replay">
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-[1.1fr_1fr]">
        {/* connection diagram */}
        <div className="flex items-center gap-2 rounded-md border border-hairline bg-canvas-soft p-4">
          <Node icon={Globe} label="Amazon" sub="target site" dim={isBroken} />
          <Connector state={connState} />
          <Node icon={Bot} label="Scraper" sub={COLLECTOR_ID.slice(0, 10) + "…"} analyzing={isAnalyzing} />
          <Connector state={connState} />
          <Node icon={Database} label="Data" sub="warehouse" dim={isBroken} />
        </div>

        {/* right column */}
        <div className="space-y-4">
          {/* metrics */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { v: products, l: "Products", c: isBroken ? "var(--color-danger)" : "var(--color-primary)" },
              { v: `${coverage}%`, l: "Coverage", c: isBroken ? "var(--color-danger)" : "var(--color-primary)" },
              { v: errors, l: "Errors", c: isBroken ? "var(--color-danger)" : "var(--color-primary)" },
            ].map((m) => (
              <div key={m.l} className="rounded-md border border-hairline bg-canvas-soft p-3 text-center">
                <p className="font-display text-[22px] font-semibold leading-none" style={{ color: m.c }}>
                  {m.v === null || m.v === undefined ? "—" : m.v}
                </p>
                <p className="mt-1 text-[11px] text-mute">{m.l}</p>
              </div>
            ))}
          </div>

          {/* selector before/after */}
          <div className="space-y-2">
            <SelectorRow
              stage="before"
              active={selectorStage === "before"}
              tone="danger"
              title="BEFORE"
              body=".product-price"
              result="NOT FOUND"
            />
            <SelectorRow
              stage="detected"
              active={selectorStage === "detected"}
              tone="info"
              title="AI DETECTED"
              body=".price-container"
              result="98.7% MATCH"
            />
            <SelectorRow
              stage="after"
              active={selectorStage === "after"}
              tone="success"
              title="AFTER"
              body=".price-container"
              result="✓ EXTRACTING"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function SelectorRow({
  active,
  tone,
  title,
  body,
  result,
}: {
  stage: string;
  active: boolean;
  tone: "danger" | "info" | "success";
  title: string;
  body: string;
  result: string;
}) {
  const color =
    tone === "danger" ? "var(--color-danger)" : tone === "info" ? "var(--color-info)" : "var(--color-primary)";
  return (
    <div
      className="flex items-center justify-between rounded-md border px-3 py-2 font-mono text-[12px] transition-all duration-300"
      style={{
        borderColor: active ? color : "var(--color-hairline)",
        background: active ? "color-mix(in srgb, var(--color-canvas-soft) 90%, transparent)" : "transparent",
        opacity: active ? 1 : 0.5,
      }}
    >
      <div className="flex items-center gap-2">
        <span className="font-semibold" style={{ color }}>
          {title}
        </span>
        <span className="text-body">{body}</span>
      </div>
      <span style={{ color }}>{result}</span>
    </div>
  );
}
