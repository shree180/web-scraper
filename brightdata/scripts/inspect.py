import json, sys

with open(sys.argv[1], encoding="utf-8") as f:
    data = json.load(f)

print(f"Total results: {len(data)}")
if data:
    print(f"Fields per result: {list(data[0].keys())}")
    non_empty = sum(1 for r in data if r.get("title"))
    print(f"Results with title: {non_empty}/{len(data)}")
    with_price = sum(1 for r in data if r.get("price"))
    print(f"Results with price: {with_price}/{len(data)}")
    print(f"\nFirst 5 results:")
    print(json.dumps(data[:5], indent=2, ensure_ascii=False))
