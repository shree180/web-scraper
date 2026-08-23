# Amazon Product Search Scraper — Self-Healing Data Pipeline

> **One-sentence pitch:** A self-healing scraper that turns any Amazon search query into structured, quality-audited product data — with a live dashboard to trigger, monitor, and explore results.

## The Problem

Amazon's search results are rich with product data but lack a reliable, structured API. Existing solutions either break when Amazon updates their markup, require maintaining fragile CSS selectors, or hit aggressive anti-bot walls. Teams needing product intelligence (price monitoring, competitive analysis, catalog building) waste cycles on scraper maintenance instead of using the data.

## Solution Overview

This project demonstrates a **complete self-healing data pipeline** built with **Bright Data Scraper Studio**:

1. **Scraper** — Custom Collector (`c_mswu2njx286ekgciez`) extracts 6 fields from any Amazon search URL: `title`, `price` (structured), `product_url`, `rating`, `review_count`, `image_url`
2. **Self-Healing** — Two documented heal cycles: (a) fixed empty results by switching from PDP-follow to in-list extraction, (b) extended schema to add rating/review_count/image_url — same Collector ID throughout
3. **Quality Assurance** — Automated validation scripts audit every run for field coverage, type consistency, duplicates, and data integrity
4. **Dashboard** — Next.js 16 + Tailwind v4 UI to trigger scrapes, monitor progress, visualize quality metrics, and browse results

---

## Quick Start

### Prerequisites
- Node.js 18+ (for dashboard)
- Python 3.8+ (for validation scripts)
- Bright Data account with API token

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd web-scrape

# Dashboard
cd scraper-dashboard
npm install
cp .env.local.example .env.local  # add your BRIGHTDATA_API_TOKEN
npm run dev  # http://localhost:3000
```

### 2. Configure Bright Data
```bash
# Add your API token to scraper-dashboard/.env.local
BRIGHTDATA_API_TOKEN=your_token_here
BRIGHTDATA_COLLECTOR_ID=c_mswu2njx286ekgciez
```

### 3. Run Validation (optional)
```bash
cd ../brightdata/scripts
py validate.py ../data/run3-result.json
py audit.py
```

---

## Bright Data Scraper Studio Usage

### Collector IDs
| Purpose | Collector ID | Description |
|---------|--------------|-------------|
| **Main scraper** | `c_mswu2njx286ekgciez` | Amazon search → 6 fields (title, price, product_url, rating, review_count, image_url) |
| **Demo heal scraper** | `c_demo_heal_xxxxxx` | Static page → demonstrates self-healing on camera |

### How Scraper Studio Was Used

1. **Create** — `bdata scraper create "https://www.amazon.com/s?k=laptop" "Extract title, price, product URL, rating, review count, image URL from each product card"` → returned Collector ID
2. **Run** — `bdata scraper run c_mswu2njx286ekgciez "https://www.amazon.com/s?k=laptop" --pretty` → baseline test
3. **Heal #1 (Core Fix)** — Initial run returned 304 rows with empty `products[]`. Healed with: *"The scraper follows each product link to detail pages but returns empty arrays. Instead, extract all fields directly from the search results listing cards — each card has title, price, rating, review count, image, and link."* → fixed extraction, 300 products
4. **Heal #2 (Schema Extension)** — Healed to add `rating`, `review_count`, `image_url` fields alongside existing `title`, `price`, `product_url` → all 6 fields populated, ~89% coverage on ratings/reviews (expected: products without reviews)
5. **Approve** — `bdata scraper approve c_mswu2njx286ekgciez --auto-save` — Collector ID unchanged
6. **Production API** — Dashboard triggers via `POST /dca/trigger` + polls `GET /dca/dataset`

### Self-Healing Evidence
| Heal | Problem | Fix Description | Result |
|------|---------|-----------------|--------|
| 1 | Empty `products[]` arrays (304 rows) | Switch from PDP-follow to in-list extraction | 300 products, core fields |
| 2 | Missing rating/review/image | Add 3 new fields to schema | 294 products, all 6 fields |

**Collector ID never changed** — downstream dashboard unaware of heals.

---

## Sample Structured Output

See [`sample-output.json`](sample-output.json) for 3 representative rows from the final audit run (294 products, all fields).

```json
[
  {
    "title": "HP Essential 2026 Laptop, Office 365, Copilot AI, 4GB RAM...",
    "price": { "value": 299.99, "currency": "USD", "symbol": "$" },
    "product_url": "https://www.amazon.com/HP-Essential-Laptop-Copilot-Processor/dp/B0GSTPGQQX/...",
    "rating": 4.2,
    "review_count": 118,
    "image_url": "https://m.media-amazon.com/images/I/810dykSnhtL._AC_UY218_.jpg",
    "input": { "url": "https://www.amazon.com/s?k=laptop" }
  },
  ...
]
```

**Field Coverage (final audit):**
- `title` / `price` / `product_url` / `image_url`: 100%
- `rating` / `review_count`: ~89% (products without reviews return `null`)

---

## Quality & Reliability

Validation scripts in `brightdata/scripts/`:
- `validate.py` — Phase 1 (core fields) & Phase 2 (extended fields) checks
- `audit.py` — Consistency across runs, edge cases, data quality
- `deep-audit.py` — Type consistency, URL format, duplicate detection, price structure

**Audit Results (3 runs):**
| Run | Target | Rows | Title | Price | URL | Image | Rating | Reviews |
|-----|--------|------|-------|-------|-----|-------|--------|---------|
| 1 | laptop | 297 | 100% | 100% | 100% | 100% | 89% | 89% |
| 2 | laptop | 292 | 100% | 100% | 100% | 100% | 89% | 89% |
| 3 | headphones | 300 | 100% | 100% | 100% | 100% | 88% | 88% |

Zero type errors, zero malformed URLs, zero duplicates.

---

## Dashboard Features

- **Run Form** — Enter any Amazon search URL, trigger scrape via Bright Data API
- **Real-time Polling** — 5s interval, status badge (building → ready)
- **Stats Cards** — Total products, health score (avg field coverage), avg price, avg rating
- **Field Coverage Bars** — Per-field % with color coding (green ≥95%, yellow ≥80%, red <80%)
- **Results Table** — Product cards with image, title (link), price (accent), rating stars, review count
- **Run History** — Last 8 runs with status indicators, copy job ID button
- **Linear-inspired Dark Theme** — Accessible contrast, reduced-motion support

---

## Project Structure

```
web-scrape/
├── brightdata/                    # Scraper Studio artifacts
│   ├── collectors/                # Collector definitions
│   ├── schemas/                   # JSON Schema (draft-07)
│   ├── config/                    # Proxy/environment configs
│   ├── scripts/                   # Validation & audit (Python)
│   └── data/                      # Raw run outputs + audit results
├── scraper-dashboard/             # Next.js 16 + Tailwind v4
│   ├── app/
│   │   ├── api/trigger/route.ts   # POST → Bright Data /dca/trigger
│   │   ├── api/status/route.ts    # GET → Bright Data /dca/dataset
│   │   ├── page.tsx               # Main dashboard (client component)
│   │   ├── layout.tsx
│   │   └── globals.css            # Design tokens + theme
│   └── lib/
│       ├── brightdata.ts          # API client
│       └── quality.ts             # Quality metrics computation
├── sample-output.json             # 3-row sample for judges
├── CLAUDE.md                      # Pinned Collector IDs for agents
├── DEMO-SCRIPT.md                 # 90-sec video script
└── README.md                      # This file
```

---

## AI Assistant Disclosure

This project was built with **Claude Code (Anthropic)** as the primary AI coding assistant. All architectural decisions, scraper field definitions, heal prompts, validation logic, dashboard components, and design system choices were directed and reviewed by the human participant. The participant can explain every technical decision, the scraper workflow, and the self-healing loop.

---

## Submission Checklist

- ✅ Custom Scraper Studio scraper (not pre-built library)
- ✅ Public data only (Amazon search, no login/paywall)
- ✅ Public repository with clear README
- ✅ Sample JSON output (`sample-output.json`)
- ✅ Self-healing demonstrated (2 heal cycles documented + on-camera demo)
- ✅ Collector ID wired into real downstream product (dashboard)
- ✅ API token in `.env.local` (gitignored), not in repo or video
- ✅ AI assistant disclosure included
- ✅ Demo video recorded (90 sec: problem → create/run → heal → dashboard)

---

## License

MIT — Built for the **Into the Scrape-Verse** hackathon (WeMakeDevs × Bright Data), August 2026.