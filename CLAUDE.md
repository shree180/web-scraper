# CLAUDE.md — Pinned Collector IDs & Agent Instructions

> This file ensures coding agents reuse existing scrapers instead of rebuilding.

## Collector IDs (DO NOT REBUILD)

| Purpose | Collector ID | Status | Notes |
|---------|--------------|--------|-------|
| **Main Amazon Search Scraper** | `c_mswu2njx286ekgciez` | ✅ Production | 6 fields: title, price, product_url, rating, review_count, image_url. Works on any `amazon.com/s?k=...` URL. |
| **Demo Self-Heal Scraper** | `c_demo_heal_xxxxxx` | 🔄 To create | Static page on GitHub Pages for on-camera heal demo. Create fresh per §7 trick. |

## Bright Data CLI Commands (Reference)

```bash
# Authenticate (use --device inside coding agents)
npx -p @brightdata/cli bdata login --device

# Run main scraper
npx -p @brightdata/cli bdata scraper run c_mswu2njx286ekgciez "https://www.amazon.com/s?k=laptop" --pretty

# Heal main scraper (if needed)
npx -p @brightdata/cli bdata scraper heal c_mswu2njx286ekgciez "<plain-language description>" --auto-approve

# Approve heal
npx -p @brightdata/cli bdata scraper approve c_mswu2njx286ekgciez

# Trigger via API (dashboard uses this)
curl -X POST "https://api.brightdata.com/dca/trigger?collector=c_mswu2njx286ekgciez&queue_next=1" \
  -H "Authorization: Bearer $BRIGHTDATA_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '[{"url": "https://www.amazon.com/s?k=laptop"}]'

# Poll results
curl "https://api.brightdata.com/dca/dataset?id=j_XXXXXXXXXXXXXXXX" \
  -H "Authorization: Bearer $BRIGHTDATA_API_TOKEN"
```

## Project Context for Agents

- **Target**: Amazon.com search results (public, no login)
- **Scraper Type**: Discovery (single listing page → multiple product rows)
- **Fields**: title (string), price (object: value/currency/symbol), product_url (url), rating (number|null), review_count (number|null), image_url (url|null)
- **Dashboard**: Next.js 16 (App Router) + Tailwind v4 at `scraper-dashboard/`
- **Validation**: Python scripts in `brightdata/scripts/` — run `py validate.py <json-file>` and `py audit.py`

## Rules for Agents

1. **Never rebuild the main scraper** — use `c_mswu2njx286ekgciez`
2. **Never commit API tokens** — read from `BRIGHTDATA_API_TOKEN` env var
3. **Run lint/build before committing** — `cd scraper-dashboard && npm run lint && npm run build`
4. **Test API endpoints** — `curl localhost:3000/api/trigger` and `/api/status?id=j_...`
5. **Preserve self-healing evidence** — data in `brightdata/data/` shows heal history