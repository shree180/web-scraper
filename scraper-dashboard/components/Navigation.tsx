"use client";

import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { Menu, X, ArrowRight, ExternalLink } from "lucide-react";

const navItems = [
  { label: "Workflow", href: "#workflow" },
  { label: "Self-Healing", href: "#healing" },
  { label: "Sample Output", href: "#output" },
  { label: "Architecture", href: "#tech" },
];

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Sticky top nav — hairline on dark */}
      <motion.nav
        className={`fixed top-0 left-0 right-0 z-50 border-b transition-colors duration-500 ${
          isScrolled ? "border-hairline bg-canvas/90 backdrop-blur-xl" : "border-transparent bg-canvas/60 backdrop-blur-sm"
        }`}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 md:px-12">
          {/* Logo */}
          <motion.a
            href="#"
            className="flex items-center gap-2.5 text-ink font-semibold text-sm"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-on-primary font-bold">SS</span>
            <span className="hidden sm:block">Scraper Studio</span>
          </motion.a>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-7">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="relative text-[14px] text-body transition-colors duration-300 hover:text-ink after:absolute after:bottom-[-6px] after:left-0 after:h-px after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <a href="/dashboard" className="btn-primary inline-flex items-center gap-2 text-[14px] px-4 py-2.5">
              Launch Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-md border border-hairline hover:bg-canvas-soft transition-colors"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-5 w-5 text-ink" /> : <Menu className="h-5 w-5 text-ink" />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile Menu Overlay */}
      <motion.div
        initial={false}
        animate={{ opacity: isOpen ? 1 : 0, pointerEvents: isOpen ? "auto" : "none" }}
        transition={{ duration: 0.3 }}
        className={isOpen ? "fixed inset-0 z-40 md:hidden" : "hidden"}
      >
        <div className="absolute inset-0 bg-canvas/95 backdrop-blur-xl" onClick={() => setIsOpen(false)} />

        <motion.div
          className="absolute right-0 top-0 h-full w-full max-w-sm border-l border-hairline bg-canvas flex flex-col"
          initial={{ x: "100%" }}
          animate={{ x: isOpen ? 0 : "100%" }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center justify-between border-b border-hairline p-5">
            <div className="flex items-center gap-2.5 text-ink font-semibold text-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-on-primary font-bold">SS</span>
              Scraper Studio
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-md border border-hairline hover:bg-canvas-soft transition-colors"
              aria-label="Close menu"
            >
              <X className="h-5 w-5 text-ink" />
            </button>
          </div>

          <nav className="flex-1 p-5 space-y-1 overflow-y-auto">
            {navItems.map((item, index) => (
              <motion.a
                key={item.label}
                href={item.href}
                onClick={() => setIsOpen(false)}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: isOpen ? 1 : 0, x: isOpen ? 0 : 20 }}
                transition={{ duration: 0.3, delay: 0.05 + index * 0.05 }}
                className="block rounded-md border border-hairline px-4 py-3 text-ink font-medium hover:border-primary hover:bg-canvas-soft transition-colors"
              >
                {item.label}
              </motion.a>
            ))}

            <a
              href="/dashboard"
              onClick={() => setIsOpen(false)}
              className="btn-primary mt-4 flex w-full items-center justify-center gap-2 text-[14px]"
            >
              Launch Dashboard
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="https://github.com/shree180/web-scraper"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="btn-outline mt-3 flex w-full items-center justify-center gap-2 text-[14px]"
            >
              <ExternalLink className="h-4 w-4" />
              View Source
            </a>
          </nav>
        </motion.div>
      </motion.div>
    </>
  );
}
