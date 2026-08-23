"use client";

import { motion } from "motion/react";
import { Loader2, Search } from "lucide-react";
import { useLiveScrape } from "@/components/live-scrape";
import { HealingSimulator } from "@/components/healing-simulator";
import { COLLECTOR_ID } from "@/components/scraper-pulse";

function coreCoveragePct(run: { quality: import("@/lib/quality").QualityReport | null }): number {
  if (!run.quality) return 0;
  const core = ["title", "price", "product_url"].map(
    (k) => run.quality!.fields.find((f) => f.field === k)?.pct ?? 0,
  );
  return Math.round(core.reduce((a, b) => a + b, 0) / core.length);
}

export function SelfHealing() {
  const { runs, isRunning, runScrape, latest } = useLiveScrape();

  return (
    <section id="healing" className="relative px-6 md:px-12 py-20 md:py-28">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-12"
        >
          <span className="eyebrow text-primary">Self-healing</span>
          <h2 className="mt-4 display-md font-display text-ink-strong">
            Watch the scraper heal itself.
          </h2>
          <p className="mt-4 text-[18px] text-body max-w-2xl">
            A real failure. A real repair. The same Collector ID. Hit simulate to see the pipeline break,
            detect the change, and recover — with zero downtime.
          </p>
          <p className="mt-3 font-mono text-[13px] text-mute">{COLLECTOR_ID}</p>
        </motion.div>

        <HealingSimulator
          healthyProducts={
            latest?.status === "ready" ? (latest.quality?.totalRows ?? null) : null
          }
        />

        {/* Live audit runs */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h3 className="h3 text-ink">Live consistency audit</h3>
            <button
              onClick={() => runScrape("headphones")}
              disabled={isRunning}
              className="btn-outline inline-flex items-center gap-2 text-[13px] disabled:opacity-60"
            >
              {isRunning ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
              Run another audit
            </button>
          </div>

          {runs.length === 0 ? (
            <div className="empty">
              <p className="text-body">No audit runs yet — a live scrape starts automatically on load.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {runs.map((run) => (
                <motion.article
                  key={run.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="card-hairline p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[13px] text-body">search: {run.keyword}</span>
                    <span
                      className={`pill-tag ${
                        run.status === "ready"
                          ? "text-primary border-primary/40"
                          : run.status === "error"
                            ? "text-danger border-danger/40"
                            : "text-mute border-hairline"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          run.status === "ready" ? "bg-primary" : run.status === "building" ? "bg-warning animate-pulse" : "bg-danger"
                        }`}
                      />
                      {run.status}
                    </span>
                  </div>

                  {run.status === "building" ? (
                    <p className="mt-6 flex items-center gap-2 text-[14px] text-mute">
                      <Loader2 className="h-4 w-4 animate-spin" /> Scraping in progress…
                    </p>
                  ) : run.status === "error" ? (
                    <p className="mt-6 text-[14px] text-danger">{run.error ?? "Run failed"}</p>
                  ) : (
                    <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                      <div>
                        <p className="text-[26px] font-semibold text-ink-strong">{run.quality?.totalRows ?? 0}</p>
                        <p className="text-[11px] text-mute mt-1">Products</p>
                      </div>
                      <div>
                        <p className="text-[26px] font-semibold text-primary">{coreCoveragePct(run)}%</p>
                        <p className="text-[11px] text-mute mt-1">Core / Full</p>
                      </div>
                      <div>
                        <p className="text-[26px] font-semibold text-ink-strong">{run.typeErrors}</p>
                        <p className="text-[11px] text-mute mt-1">Type errors</p>
                      </div>
                    </div>
                  )}
                </motion.article>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
