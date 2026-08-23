# Guaranteed Self-Heal Demo — Step by Step

> **The organizer's #1 tip:** Your real target won't redesign during the hackathon. Host a static page you control, break a selector, heal on camera. Turns "hardest criterion" into "easiest."

---

## 1. Host the Demo Page (GitHub Pages — 2 min)

```bash
# In your repo root
git checkout -b gh-pages
cp demo-page/index.html index.html
git add index.html
git commit -m "Demo page for self-heal"
git push origin gh-pages
# Enable GitHub Pages in repo Settings → Pages → Deploy from branch: gh-pages
# Your URL: https://<your-username>.github.io/<repo-name>/
```

**Or locally with a tunnel:**
```bash
cd demo-page
npx serve -p 8080  # http://localhost:8080
# In another terminal: npx ngrok http 8080  → gives https://xxx.ngrok-free.app
```

---

## 2. Create the Demo Scraper

```bash
# Use your real API token
export BRIGHTDATA_API_TOKEN=your_token_here

# Create scraper against your hosted demo page
npx -p @brightdata/cli bdata scraper create \
  "https://<your-username>.github.io/<repo-name>/" \
  "Extract from each product card: title (product-title), price (product-price), rating stars, review count, image URL, and product link (product-link href)"
```

**Save the Collector ID** — e.g., `c_demo_heal_abc123`

---

## 3. Baseline Run (Confirm It Works)

```bash
npx -p @brightdata/cli bdata scraper run c_demo_heal_abc123 \
  "https://<your-username>.github.io/<repo-name>/" --pretty
```

**Expected:** 5 products, all 6 fields populated.

---

## 4. Break It (Simulate Site Redesign)

Edit `demo-page/index.html` (or your hosted version):
```html
<!-- Change line 67 and all occurrences: -->
<h2 class="product-title"> → <h2 class="product-name">
```

Commit & push (if GitHub Pages) or just refresh local server.

---

## 5. Heal It (On Camera — The Money Shot)

```bash
npx -p @brightdata/cli bdata scraper heal c_demo_heal_abc123 \
  "The product title class was renamed from 'product-title' to 'product-name'. Update the selector." \
  --url "https://<your-username>.github.io/<repo-name>/"
```

**Output:** Status `awaiting_approval` + `preview_result` showing the fix.

---

## 6. Approve & Verify

```bash
# Approve the fix
npx -p @brightdata/cli bdata scraper approve c_demo_heal_abc123

# Re-run to confirm data flows again
npx -p @brightdata/cli bdata scraper run c_demo_heal_abc123 \
  "https://<your-username>.github.io/<repo-name>/" --pretty
```

**Expected:** 5 products, all fields — **same Collector ID**.

---

## 7. Record the Demo Segment (30–55s in DEMO-SCRIPT.md)

| Beat | What to Show |
|------|--------------|
| **Baseline** | Terminal: run command → JSON with 5 products |
| **Break** | Editor: change `product-title` → `product-name` → save |
| **Heal** | Terminal: heal command → approval envelope appears |
| **Approve** | Terminal: approve command |
| **Verify** | Terminal: re-run → JSON with 5 products again |
| **Narrate** | "Same Collector ID. Downstream never knew." |

---

## Demo Collector ID (Pin After Creation)

Add to `CLAUDE.md`:
```markdown
| **Demo Self-Heal Scraper** | `c_demo_heal_abc123` | ✅ Demo | Static page for on-camera heal. |
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "Scraper creation stuck" | Wait 5–25 min — it's working |
| Heal returns no preview | Ensure `--url` matches exactly; re-run baseline first |
| GitHub Pages 404 | Check Pages settings: branch = `gh-pages`, folder = `/ (root)` |
| Token errors | Verify `BRIGHTDATA_API_TOKEN` exported in shell |

---

## Why This Works for Judges

1. **Undeniable** — You control the page, you broke it, you healed it
2. **Real** — Actual Bright Data heal API, not staged
3. **Fast** — 20 min end-to-end
4. **Hits criterion #5 directly** — "Reliability & self-healing" = easiest 1/6 of score