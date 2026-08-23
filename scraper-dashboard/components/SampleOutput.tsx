"use client";

import { motion } from "motion/react";
import { Copy, Code, ExternalLink, ChevronDown, Search, Loader2, RefreshCw, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { useLiveScrape } from "@/components/live-scrape";

function SkeletonCard() {
  return (
    <div className="card-hairline overflow-hidden">
      <div className="aspect-video animate-pulse border-b border-hairline bg-bg-secondary" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-3/4 animate-pulse rounded bg-bg-secondary" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-bg-secondary" />
        <div className="h-8 w-full animate-pulse rounded-md border border-hairline" />
      </div>
    </div>
  );
}

export function SampleOutput() {
  const { latest, isRunning, runScrape } = useLiveScrape();
  const [keyword, setKeyword] = useState(latest?.keyword ?? "laptop");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const products = latest?.status === "ready" ? latest.products : [];
  const visible = products.slice(0, 6);

  const copyJson = (index: number) => {
    navigator.clipboard.writeText(JSON.stringify(products[index], null, 2));
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const downloadLive = () => {
    const blob = new Blob([JSON.stringify(products, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sample-output-${latest?.keyword ?? "live"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="output" className="relative px-6 md:px-12 py-20 md:py-28">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-10"
        >
          <span className="eyebrow text-primary inline-flex items-center gap-2">
            <Code className="h-3.5 w-3.5" /> Live structured output
          </span>
          <h2 className="mt-4 display-md font-display text-ink-strong">
            Real Amazon data, fetched on demand.
          </h2>
          <p className="mt-4 text-[18px] text-body max-w-2xl">
            Every card below is pulled live from the collector <code className="code-chip">c_mswu2njx286ekgciez</code> the moment you run a scrape. No fixtures, no mock data.
          </p>
        </motion.div>

        {/* Live control bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="card-hairline mb-10 flex flex-col gap-4 p-5 md:flex-row md:items-center"
        >
          <div className="flex flex-1 items-center gap-2 rounded-md border border-hairline bg-canvas-soft px-3">
            <Search className="h-4 w-4 text-mute" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !isRunning && runScrape(keyword)}
              placeholder="Search Amazon (e.g. laptop, headphones)"
              className="min-h-11 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-mute"
              aria-label="Amazon search keyword"
            />
          </div>
          <button
            onClick={() => runScrape(keyword)}
            disabled={isRunning}
            className="btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isRunning ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            {isRunning ? "Scraping…" : "Run live scrape"}
          </button>
          <span className="pill-tag shrink-0 border-hairline text-mute">
            <span className={`h-1.5 w-1.5 rounded-full ${latest?.status === "ready" ? "bg-primary" : latest?.status === "building" ? "bg-primary animate-pulse" : "bg-mute"}`} />
            {latest?.status === "ready" ? "Live" : latest?.status === "building" ? "Building" : latest?.status === "error" ? "Error" : "Idle"}
          </span>
        </motion.div>

        {/* Status / error */}
        {latest?.status === "error" && (
          <div className="mb-8 flex items-start gap-3 rounded-md border border-danger/50 bg-canvas-soft p-4 text-body">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
            <div>
              <p className="font-medium text-ink">Live run failed</p>
              <p className="text-[14px] text-mute">{latest.error}</p>
            </div>
          </div>
        )}

        {latest?.status === "ready" && (
          <p className="mb-6 text-[14px] text-mute">
            Returned <span className="font-mono text-ink">{products.length}</span> products for{" "}
            <span className="font-medium text-ink">&ldquo;{latest.keyword}&rdquo;</span> ·{" "}
            <button onClick={downloadLive} className="text-primary underline-offset-2 hover:underline">
              download live JSON
            </button>
          </p>
        )}

        {/* Product grid */}
        <div className="grid gap-5 lg:grid-cols-3">
          {latest?.status === "building" &&
            Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}

          {latest?.status === "ready" &&
            visible.map((product, index) => {
              const price =
                product.price && typeof product.price === "object"
                  ? product.price
                  : product.price != null
                    ? { value: product.price, currency: "USD", symbol: "$" }
                    : null;
              return (
                <motion.article
                  key={product.product_url || index}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.6, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="card-hairline overflow-hidden"
                >
                  <div className="relative aspect-video overflow-hidden border-b border-hairline">
                    {product.image_url ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={product.image_url} alt={product.title} className="h-full w-full object-cover" loading="lazy" />
                        <div className="absolute inset-0 bg-gradient-to-t from-canvas/90 via-transparent to-transparent" />
                      </>
                    ) : (
                      <div className="flex h-full items-center justify-center bg-canvas-soft text-mute text-[13px]">
                        No image
                      </div>
                    )}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-ink">
                        <span className="text-amber-400">★</span>
                        <span className="font-medium text-[14px]">{product.rating ?? "—"}</span>
                        <span className="text-mute text-[13px]">
                          ({product.review_count != null ? product.review_count.toLocaleString() : "0"})
                        </span>
                      </div>
                      {price && (
                        <span className="font-mono font-semibold text-primary text-[15px]">
                          {price.symbol}
                          {price.value.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="text-[15px] font-medium text-ink line-clamp-2 min-h-[2.5rem]">{product.title}</h3>

                    <div className="mt-3 flex items-center gap-2">
                      <Code className="h-3 w-3 text-mute" />
                      <span className="code-chip">c_mswu2njx286ekgciez</span>
                    </div>

                    <div className="mt-4 border-t border-hairline pt-4">
                      <button
                        onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
                        className="flex w-full items-center justify-between rounded-md border border-hairline px-3 py-2.5 text-[14px] font-medium text-body transition-colors hover:border-primary hover:text-ink"
                      >
                        <span className="flex items-center gap-2">
                          <Code className="h-4 w-4 text-primary" />
                          View raw JSON
                        </span>
                        <motion.div animate={{ rotate: expandedIndex === index ? 180 : 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
                          <ChevronDown className="h-4 w-4" />
                        </motion.div>
                      </button>

                      <motion.div
                        initial={false}
                        animate={{ height: expandedIndex === index ? "auto" : 0, opacity: expandedIndex === index ? 1 : 0 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden mt-3"
                      >
                        <div className="relative rounded-md border border-hairline bg-canvas-soft overflow-hidden">
                          <div className="flex items-center justify-between border-b border-hairline px-3 py-2">
                            <span className="font-mono text-[11px] text-mute">application/json</span>
                            <button
                              onClick={(e) => { e.stopPropagation(); copyJson(index); }}
                              className={`flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-[12px] font-medium transition-colors ${copiedIndex === index ? "text-primary" : "text-mute hover:text-ink"}`}
                            >
                              <Copy className="h-3 w-3" />
                              {copiedIndex === index ? "Copied" : "Copy"}
                            </button>
                          </div>
                          <pre className="p-4 max-h-96 overflow-auto font-mono text-[12px] leading-6 text-body">
                            {JSON.stringify(product, null, 2)}
                          </pre>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </motion.article>
              );
            })}

          {!latest && (
            <div className="lg:col-span-3 card-hairline p-10 text-center">
              <p className="text-body">Enter a keyword above and run a live scrape to see real Amazon product data.</p>
            </div>
          )}
        </div>

        {latest?.status === "ready" && products.length > visible.length && (
          <p className="mt-6 text-center text-[14px] text-mute">
            Showing {visible.length} of {products.length} products · full dataset available via the API & download.
          </p>
        )}

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 text-center"
        >
          <a href="https://docs.brightdata.com" target="_blank" rel="noopener noreferrer" className="btn-outline inline-flex items-center gap-2 text-[14px]">
            <ExternalLink className="h-4 w-4" />
            Read the API docs
          </a>
        </motion.div>
      </div>
    </section>
  );
}
