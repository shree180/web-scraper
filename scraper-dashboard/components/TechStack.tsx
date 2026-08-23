"use client";

import { motion } from "motion/react";
import {
  HardDrive,
  Database,
  Code,
  Terminal,
  Cloud,
  Shield,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const techStack = [
  {
    category: "Scraper Engine",
    items: [
      { name: "Bright Data Scraper Studio", desc: "AI-powered scraper generation & self-healing", icon: Sparkles },
      { name: "Collector ID: c_mswu2njx286ekgciez", desc: "Permanent endpoint, survives heals", icon: Shield },
      { name: "Discovery Scraper Type", desc: "Single listing page → multiple product rows", icon: Database },
    ],
  },
  {
    category: "API & Integration",
    items: [
      { name: "POST /dca/trigger", desc: "Start scrape job, returns collection_id", icon: HardDrive },
      { name: "GET /dca/dataset", desc: "Poll for results (202 building → 200 ready)", icon: Cloud },
      { name: "Bearer Token Auth", desc: "Secure API token from environment", icon: Shield },
    ],
  },
  {
    category: "Dashboard & Quality",
    items: [
      { name: "Next.js 16 + React 19", desc: "App Router, Server Components, Turbopack", icon: Code },
      { name: "Tailwind CSS v4", desc: "Modern utility-first styling, dark mode", icon: Code },
      { name: "Motion (Framer Motion)", desc: "Fluid animations, scroll reveals, micro-interactions", icon: Sparkles },
      { name: "Python Validation Suite", desc: "validate.py, audit.py, deep-audit.py", icon: Terminal },
    ],
  },
];

const architectureSteps = [
  { step: "1", label: "Define", desc: "Plain English → AI generates scraper", icon: Code },
  { step: "2", label: "Collect", desc: "Scraper runs on Bright Data cloud", icon: HardDrive },
  { step: "3", label: "Validate", desc: "Automated quality checks on every run", icon: Shield },
  { step: "4", label: "Heal", desc: "Describe breakage → AI repairs in place", icon: Sparkles },
  { step: "5", label: "Consume", desc: "Dashboard / DB / RAG / Bot via API", icon: Database },
];

export function TechStack() {
  return (
    <section id="tech" className="relative px-6 md:px-12 py-20 md:py-28">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-14"
        >
          <span className="eyebrow text-primary">Architecture & stack</span>
          <h2 className="mt-4 display-md font-display text-ink-strong">
            Production-grade pipeline.
          </h2>
          <p className="mt-4 text-[18px] text-body max-w-2xl">
            From AI-generated scraper to live dashboard — every layer engineered for reliability.
          </p>
        </motion.div>

        {/* Architecture Flow */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16"
        >
          <div className="grid gap-3 md:grid-cols-5">
            {architectureSteps.map((step, index) => (
              <motion.article
                key={step.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.15 + index * 0.07, ease: [0.16, 1, 0.3, 1] }}
                className="relative card-hairline p-5 text-center"
              >
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-md border border-hairline text-primary">
                  <step.icon className="h-5 w-5" />
                </div>
                <p className="font-mono text-[12px] text-mute mb-1">Step {step.step}</p>
                <h3 className="text-[16px] font-semibold text-ink">{step.label}</h3>
                <p className="mt-1 text-[13px] text-body">{step.desc}</p>

                {index < architectureSteps.length - 1 && (
                  <ArrowRight className="hidden md:block absolute -right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-hairline-soft" />
                )}
              </motion.article>
            ))}
          </div>
        </motion.div>

        {/* Tech Stack Categories */}
        <div className="grid gap-5 lg:grid-cols-3">
          {techStack.map((category, catIndex) => (
            <motion.article
              key={category.category}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: 0.3 + catIndex * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="card-hairline p-6"
            >
              <p className="eyebrow text-primary mb-4">{category.category}</p>
              <div className="space-y-2.5">
                {category.items.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-start gap-3 rounded-md border border-hairline p-3 transition-colors hover:border-primary"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-hairline text-primary">
                      <item.icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[14px] font-medium text-ink break-words">{item.name}</h4>
                      <p className="text-[13px] text-body mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
