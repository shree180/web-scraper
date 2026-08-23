"use client";

import { motion } from "motion/react";
import { ExternalLink, ArrowRight, Sparkles } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative px-6 md:px-12 pt-20 pb-12">
      <div className="mx-auto max-w-7xl">
        {/* CTA Section */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16"
        >
          <div className="card-featured p-10 md:p-16">
            <div className="mx-auto max-w-3xl text-center">
              <span className="eyebrow text-primary inline-flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5" /> Ready to submit
              </span>
              <h2 className="mt-5 display-md font-display text-ink-strong">
                Built for the Into the Scrape-Verse hackathon.
              </h2>
              <p className="mt-4 text-[18px] text-body max-w-xl mx-auto">
                A complete self-healing pipeline with documented evidence. Ready for judging across all six criteria.
              </p>
              <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href="https://github.com/shree180/web-scraper"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-flex items-center gap-2"
                >
                  View Repository
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#"
                  className="btn-outline inline-flex items-center gap-2"
                >
                  <ExternalLink className="h-4 w-4" />
                  Watch Demo Video
                </a>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Links & Info */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="grid gap-10 md:grid-cols-4 border-t border-hairline pt-10"
        >
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-on-primary font-bold">SS</span>
              <div>
                <p className="font-semibold text-ink">Scraper Studio</p>
                <p className="text-[12px] text-mute">Self-healing Amazon collector</p>
              </div>
            </div>
            <p className="text-[14px] leading-6 text-body max-w-xs">
              A complete self-healing data pipeline built with Bright Data Scraper Studio for the Into the Scrape-Verse hackathon.
            </p>
            <div className="mt-5 flex items-center gap-4">
              <a href="https://github.com/shree180/web-scraper" target="_blank" rel="noopener noreferrer" className="text-mute hover:text-primary transition-colors" aria-label="GitHub">
                <ExternalLink className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="eyebrow text-mute mb-4">Resources</h4>
            <nav className="space-y-3">
              {[
                { label: "GitHub Repository", href: "https://github.com" },
                { label: "Demo Video", href: "#" },
                { label: "Sample Output (JSON)", href: "/sample-output.json" },
                { label: "Bright Data Docs", href: "https://docs.brightdata.com", external: true },
                { label: "Hackathon Rules", href: "https://www.wemakedevs.org/hackathons/scrape-verse/rules", external: true },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className="flex items-center gap-2 text-[14px] text-body hover:text-ink transition-colors"
                >
                  {item.label}
                  {item.external && <ExternalLink className="h-3 w-3" />}
                </a>
              ))}
            </nav>
          </div>

          <div>
            <h4 className="eyebrow text-mute mb-4">Collector IDs</h4>
            <nav className="space-y-3">
              <div className="rounded-md border border-hairline bg-canvas-soft p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-mute mb-1">Main Scraper</p>
                <code className="code-chip block break-all">c_mswu2njx286ekgciez</code>
              </div>
              <div className="rounded-md border border-hairline bg-canvas-soft p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-mute mb-1">Demo Heal</p>
                <code className="code-chip block break-all">c_demo_heal_xxxxxx</code>
              </div>
            </nav>
          </div>
        </motion.div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mt-10 pt-6 border-t border-hairline flex flex-col md:flex-row items-center justify-between gap-3 text-[13px] text-mute"
        >
          <p>© {currentYear} Scraper Studio. Built for Into the Scrape-Verse Hackathon.</p>
          <p>AI Assistant: Claude Code (Anthropic) — human-directed architecture & decisions.</p>
        </motion.div>
      </div>
    </footer>
  );
}
