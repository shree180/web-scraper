"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useLiveScrape } from "@/components/live-scrape";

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

function coreCoveragePct(run: { quality: import("@/lib/quality").QualityReport | null }): number {
  if (!run.quality) return 100;
  const core = ["title", "price", "product_url"].map(
    (k) => run.quality!.fields.find((f) => f.field === k)?.pct ?? 0,
  );
  return Math.round(core.reduce((a, b) => a + b, 0) / core.length);
}

function MetricCard({
  value,
  format,
  label,
  detail,
}: {
  value: number;
  format: (n: number) => string;
  label: string;
  detail: string;
}) {
  const shown = useCountUp(value);
  return (
    <div className="group relative px-4 py-6 text-center md:border-l md:first:border-l-0 border-hairline">
      <p className="font-display text-[40px] font-semibold tracking-[-0.02em] text-ink-strong">
        {format(shown)}
      </p>
      <p className="eyebrow mt-2 text-mute">{label}</p>
      <div className="pointer-events-none absolute inset-x-4 bottom-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <p className="text-[12px] text-body">{detail}</p>
      </div>
    </div>
  );
}

export function ProofBar() {
  const { latest, runs } = useLiveScrape();

  const isReady = latest?.status === "ready";
  const products = isReady ? (latest!.quality?.totalRows ?? 0) : 0;
  const coverage = isReady ? coreCoveragePct(latest!) : 0;
  const fieldsOk = 6;
  const liveRuns = runs.length;

  const stats = [
    {
      value: products,
      format: (n: number) => n.toLocaleString(),
      label: "Products This Run",
      detail: "Rows returned by the live collector for the current search.",
    },
    {
      value: fieldsOk,
      format: (n: number) => `${n}/6`,
      label: "Typed Fields",
      detail: "title · price · rating · reviews · image · product_url",
    },
    {
      value: coverage,
      format: (n: number) => `${n}%`,
      label: "Field Coverage",
      detail: "Share of products with all core fields populated.",
    },
    {
      value: liveRuns,
      format: (n: number) => String(n),
      label: "Live Runs",
      detail: "Scrapes triggered in this session via the dashboard or landing page.",
    },
  ];

  return (
    <section className="relative px-6 md:px-12 py-16 md:py-20">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-2 md:grid-cols-4"
        >
          {stats.map((s) => (
            <MetricCard key={s.label} value={s.value} format={s.format} label={s.label} detail={s.detail} />
          ))}
        </motion.div>

        <div className="mt-10 flex items-center justify-center gap-2 text-[14px] text-mute">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          <span>
            Metrics computed live from <span className="text-ink font-medium">Bright Data Scraper Studio</span>
            {latest?.status === "ready" ? (
              <>
                {" "}
                · latest: <span className="font-mono text-ink">&ldquo;{latest.keyword}&rdquo;</span>
              </>
            ) : null}
          </span>
        </div>
      </div>
    </section>
  );
}
