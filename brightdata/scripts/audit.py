import json, sys, re
from urllib.parse import urlparse

def load_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)

def is_valid_url(url):
    try:
        result = urlparse(str(url))
        return all([result.scheme, result.netloc])
    except:
        return False

def is_trimmed(s):
    return s == s.strip() if isinstance(s, str) else True

def audit_run(path, label):
    data = load_json(path)
    n = len(data)
    fields = ["title", "price", "product_url", "rating", "review_count", "image_url"]

    print(f"\n{'='*65}")
    print(f"  {label} — {n} rows")
    print(f"{'='*65}")

    stats = {}
    issues = []

    for field in fields:
        present = 0
        null = 0
        wrong_type = 0
        bad_url = 0
        untrimmed = 0

        for i, row in enumerate(data):
            val = row.get(field)

            if val is None or val == "" or val == {}:
                null += 1
                continue

            present += 1

            # Type checks
            if field == "title":
                if not isinstance(val, str):
                    wrong_type += 1
                    issues.append(f"  Row {i}: title is {type(val).__name__}, expected str")
                elif not is_trimmed(val):
                    untrimmed += 1

            elif field == "price":
                if isinstance(val, dict):
                    v = val.get("value")
                    if not isinstance(v, (int, float)):
                        wrong_type += 1
                        issues.append(f"  Row {i}: price.value is {type(v).__name__}, expected number")
                elif not isinstance(val, (int, float)):
                    wrong_type += 1
                    issues.append(f"  Row {i}: price is {type(val).__name__}, expected dict or number")

            elif field == "rating":
                if not isinstance(val, (int, float)):
                    wrong_type += 1
                    issues.append(f"  Row {i}: rating is {type(val).__name__}, expected number")
                elif not (0 <= val <= 5):
                    issues.append(f"  Row {i}: rating {val} out of range [0-5]")

            elif field == "review_count":
                if not isinstance(val, (int, float)):
                    wrong_type += 1
                    issues.append(f"  Row {i}: review_count is {type(val).__name__}, expected number")

            elif field in ("product_url", "image_url"):
                if not is_valid_url(val):
                    bad_url += 1
                    issues.append(f"  Row {i}: {field} invalid URL: {val[:80]}")

        stats[field] = {
            "present": present,
            "null": null,
            "wrong_type": wrong_type,
            "bad_url": bad_url,
            "untrimmed": untrimmed,
            "coverage": f"{present}/{n}" if n else "0/0",
            "pct": f"{present*100/n:.0f}%" if n else "0%"
        }

    print(f"\n  Field Coverage:")
    print(f"  {'Field':<16} {'Present':<12} {'Null':<8} {'Type Err':<10} {'URL Err':<10} {'Untrim'}")
    print(f"  {'-'*62}")
    for field in fields:
        s = stats[field]
        print(f"  {field:<16} {s['coverage']:<12} {s['null']:<8} {s['wrong_type']:<10} {s['bad_url']:<10} {s['untrimmed']}")

    # Check for duplicates
    asins = set()
    dupes = 0
    for row in data:
        url = row.get("product_url", "")
        if url in asins:
            dupes += 1
        asins.add(url)

    print(f"\n  Duplicate product URLs: {dupes}")
    print(f"  Unique products: {len(asins)}")

    # Price stats
    prices = []
    for row in data:
        p = row.get("price")
        if isinstance(p, dict) and isinstance(p.get("value"), (int, float)):
            prices.append(p["value"])
        elif isinstance(p, (int, float)):
            prices.append(p)

    if prices:
        print(f"\n  Price range: ${min(prices):.2f} — ${max(prices):.2f}")
        print(f"  Avg price: ${sum(prices)/len(prices):.2f}")

    # Rating stats
    ratings = [row["rating"] for row in data if isinstance(row.get("rating"), (int, float))]
    if ratings:
        print(f"  Rating range: {min(ratings)} — {max(ratings)}")
        print(f"  Avg rating: {sum(ratings)/len(ratings):.2f}")

    if issues:
        print(f"\n  Issues found ({len(issues)}):")
        for issue in issues[:15]:
            print(f"    {issue}")
        if len(issues) > 15:
            print(f"    ... and {len(issues)-15} more")
    else:
        print(f"\n  No data quality issues found.")

    return stats, issues, n


if __name__ == "__main__":
    runs = [
        ("brightdata\\data\\audit-run1.json", "Run 1 — laptop (consistency)"),
        ("brightdata\\data\\audit-run2.json", "Run 2 — laptop (consistency)"),
        ("brightdata\\data\\audit-run3-headphones.json", "Run 3 — headphones (edge case)"),
    ]

    all_stats = []
    for path, label in runs:
        try:
            stats, issues, n = audit_run(path, label)
            all_stats.append((label, stats, issues, n))
        except Exception as e:
            print(f"\n  ERROR loading {path}: {e}")

    # Cross-run comparison
    if len(all_stats) >= 2:
        print(f"\n{'='*65}")
        print(f"  CROSS-RUN CONSISTENCY (runs 1 vs 2 — same URL)")
        print(f"{'='*65}")
        s1, s2 = all_stats[0][1], all_stats[1][1]
        for field in ["title", "price", "product_url", "rating", "review_count", "image_url"]:
            c1 = s1[field]["null"]
            c2 = s2[field]["null"]
            match = "OK" if c1 == c2 else "MISMATCH"
            print(f"  {field:<16} run1_null={c1:<5} run2_null={c2:<5} {match}")

        print(f"\n  Row counts: run1={all_stats[0][3]} run2={all_stats[1][3]}")

    print()
