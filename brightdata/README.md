# Amazon Product Scraper — Bright Data Scraper Studio

## Setup

1. **Install CLI** (no global install needed):
   ```bash
   npx -p @brightdata/cli bdata --version
   ```

2. **Configure credentials** in `config/proxy.json`:
   - Set `BRIGHTDATA_CUSTOMER_ID` and `BRIGHTDATA_API_TOKEN` as env vars
   - Or edit `config/proxy.json` directly with your values

3. **Create the SERP API zone** in Bright Data dashboard:
   - Zone name: `amazon-search`
   - Type: SERP API (residential)
   - Country: US

## Usage

### Run collector
```bash
npx -p @brightdata/cli bdata collect collectors/amazon-product-search.collector.json --param search_term="laptop"
```

### Validate output
```bash
# Phase 1 (core fields: asin, title, price)
python scripts/validate.py data/amazon-products-laptop-*.jsonl --phase 1

# Phase 2 (all fields)
python scripts/validate.py data/amazon-products-laptop-*.jsonl --phase 2
```

### Extend to Phase 2
Once Phase 1 validates at 95%+ pass rate:
1. Edit `amazon-product-search.collector.json`
2. Change `"currentPhase": "phase1"` → `"currentPhase": "phase2"`
3. Re-run and re-validate

## Output Format (JSONL)

```json
{
  "asin": "B09V3KXJPB",
  "title": "Apple MacBook Air 15-inch...",
  "price": 1299.00,
  "rating": 4.7,
  "reviewCount": 1234,
  "imageUrl": "https://m.media-amazon.com/images/I/...",
  "productUrl": "https://www.amazon.com/dp/B09V3KXJPB",
  "scrapedAt": "2026-08-16T22:30:00Z",
  "searchTerm": "laptop",
  "pageNumber": 1,
  "isSponsored": false
}
```

## Field Reference

| Field | Type | Required | Phase |
|-------|------|----------|-------|
| asin | string | yes | 1 |
| title | string | yes | 1 |
| price | number/null | no | 1 |
| productUrl | string | yes | 1 |
| rating | number/null | no | 2 |
| reviewCount | integer/null | no | 2 |
| imageUrl | string | no | 2 |

## Self-Heal Configuration

The collector includes automatic self-heal with fallback selectors:
- Triggers when null rate exceeds 10% or selectors fail to match
- Tries fallback selectors defined in `collector.json`
- Max 3 attempts before alerting

## Directory Structure

```
brightdata/
├── collectors/
│   └── amazon-product-search.collector.json   # Main collector config
├── schemas/
│   └── amazon-product.schema.json             # Output JSON schema
├── config/
│   └── proxy.json                             # Proxy & rate limit config
├── scripts/
│   └── validate.py                            # Post-run validation
├── data/                                      # Output files (gitignored)
└── README.md
```
