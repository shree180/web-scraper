"use client";

import { motion } from "motion/react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { ScraperPulse } from "@/components/scraper-pulse";

export function Hero() {
  return (
    <section className="relative px-6 md:px-12 pt-36 pb-24 md:pt-44 md:pb-32">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.62fr_1fr]">
        {/* Left — copy */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="eyebrow inline-flex items-center gap-2 text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Self-healing Amazon scraper
          </span>

          <h1 className="mt-6 display-xl font-display text-ink-strong">
            Structured Amazon data,
            <br />
            <span className="text-primary">healed in real time.</span>
          </h1>

          <p className="mt-6 max-w-xl text-[18px] leading-8 text-body">
            A production-grade collector that extracts typed product fields and repairs itself when
            layouts shift — no brittle selectors, no downtime. Powered by Bright Data Scraper Studio.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <motion.a
              href="/dashboard"
              whileTap={{ scale: 0.98 }}
              className="btn-primary inline-flex items-center gap-2 text-[15px]"
            >
              Launch Dashboard
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </motion.a>
            <motion.a
              href="https://github.com/shree180/web-scraper"
              target="_blank"
              rel="noopener noreferrer"
              whileTap={{ scale: 0.98 }}
              className="btn-outline inline-flex items-center gap-2 text-[15px]"
            >
              <ExternalLink className="h-4 w-4" />
              View Source
            </motion.a>
          </div>
        </motion.div>

        {/* Right — ScraperPulse (live collector) */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          <ScraperPulse />
        </motion.div>
      </div>
    </section>
  );
}
