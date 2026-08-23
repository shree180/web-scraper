# 90-Second Demo Video Script

**Target:** Into the Scrape-Verse hackathon submission
**Format:** Screen recording + voiceover (or captions)
**Total:** ~90 seconds

---

## Shot List & Timing

| Time | Visual | Audio / Caption |
|------|--------|-----------------|
| 0–5s | **Title card**: "Amazon Product Search Scraper — Self-Healing Data Pipeline" | "Into the Scrape-Verse submission: a self-healing Amazon scraper with a live dashboard." |
| 5–15s | **Problem**: Show Amazon search page → "No API, fragile selectors, breaks on layout change" | "Amazon has rich product data but no reliable API. Custom scrapers break when markup changes." |
| 15–30s | **Scraper Studio**: Terminal → `bdata scraper create` → Collector ID appears → `bdata scraper run` → JSON output | "Bright Data Scraper Studio builds a hosted scraper from plain English. One command gives a permanent Collector ID." |
| 30–45s | **Self-Heal Moment (Core)**: Show `brightdata/data/run1-result.json` (empty products) → Terminal: `bdata scraper heal "extract from listing cards not detail pages"` → Approval envelope → Re-run → 300 products | "First run returned empty arrays. One heal command — plain English — fixed extraction. Same Collector ID, data flows." |
| 45–55s | **Self-Heal Moment (Extension)**: Terminal: `bdata scraper heal "add rating, review count, image URL"` → Approve → Re-run → All 6 fields | "Need more fields? Heal again. Schema extended in place, zero downstream changes." |
| 55–70s | **Dashboard**: Open http://localhost:3000 → Paste `https://www.amazon.com/s?k=headphones` → Hit "Run scrape" → Polling status → Results appear with stats, coverage bars, product cards | "Dashboard triggers via API, polls every 5s, shows quality metrics — health score, field coverage, price/rating distributions." |
| 70–80s | **Quality Panel**: Hover coverage bars → Show 100% on core fields, ~89% on ratings (expected) | "Automated audit validates every run: type consistency, zero duplicates, zero malformed URLs." |
| 80–90s | **Final**: GitHub repo → README → sample-output.json → "Built with Scraper Studio + self-healing" | "Production-ready pipeline. Collector ID never changes through heals. Full repo at github.com/... — thank you." |

---

## Recording Tips

1. **Mask tokens** — Blur `.env.local` and any `Authorization: Bearer` headers in terminal/dashboard
2. **Use 2x speed** for terminal commands (cut dead air)
3. **Highlight the heal envelope** — that's the judging criterion #5 money shot
4. **Keep dashboard segment tight** — 15s max, show stats + results table
5. **End on repo URL** — judges need to verify

---

## Files to Have Ready During Recording

- Terminal with `brightdata/data/run1-result.json` open (empty products)
- Terminal with heal command + approval envelope
- Dashboard at `localhost:3000` (pre-load if needed)
- GitHub repo page (for final shot)
- `sample-output.json` open in editor

---

## Key Judging Hooks to Hit Explicitly

| Criterion | Where in Video |
|-----------|----------------|
| **Self-Healing** | 30–55s (two heals, same Collector ID) |
| **Scraper Studio Central** | 15–30s (create → run → heal → API) |
| **Technical Excellence** | 70–80s (audit metrics, validation scripts) |
| **Creativity** | 5–15s (custom search, not pre-built) |
| **Impact** | 5–15s + 55–70s (dashboard = usable product) |
| **Presentation** | Entire flow narrated clearly |