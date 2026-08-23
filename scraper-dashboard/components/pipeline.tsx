"use client";

import { motion } from "motion/react";
import { Code, Zap, Shield, Database } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Code,
    title: "Create",
    desc: "Describe the data you need. Bright Data builds a hosted scraper and returns a permanent Collector ID.",
  },
  {
    number: "02",
    icon: Zap,
    title: "Run",
    desc: "Trigger via CLI or API. Get structured JSON in minutes with automated field validation.",
  },
  {
    number: "03",
    icon: Shield,
    title: "Self-Heal",
    desc: "When the target site changes, AI repairs extraction logic in place — same Collector ID, zero downtime.",
  },
  {
    number: "04",
    icon: Database,
    title: "Production",
    desc: "Wire the Collector into any downstream: dashboard, database, RAG pipeline, or scheduled cron.",
  },
];

export function Pipeline() {
  return (
    <section id="workflow" className="relative px-6 md:px-12 py-20 md:py-28">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-14"
        >
          <span className="eyebrow text-primary">How it works</span>
          <h2 className="mt-4 display-md font-display text-ink-strong">
            One pipeline, from prompt to production.
          </h2>
          <p className="mt-4 text-[18px] text-body max-w-2xl">
            Four stages, zero downtime. The Collector ID survives every heal — your integrations never change.
          </p>
        </motion.div>

        <div className="grid gap-4 md:grid-cols-4">
          {steps.map((step, index) => (
            <motion.article
              key={step.number}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className={`card-hairline group relative p-6 ${
                index < steps.length - 1 ? "md:[&_.arrow]:block" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[13px] text-primary">{step.number}</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-md border border-hairline text-mute transition-colors duration-300 group-hover:border-primary group-hover:text-primary">
                  <step.icon className="h-4 w-4" />
                </span>
              </div>
              <h3 className="mt-5 text-[20px] font-semibold tracking-[-0.01em] text-ink">{step.title}</h3>
              <p className="mt-3 text-[14px] leading-6 text-body">{step.desc}</p>

              {index < steps.length - 1 && (
                <div className="mt-5 conn conn--active hidden md:block">
                  <span className="pulse-dot" />
                </div>
              )}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
