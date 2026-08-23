import json

with open(r'brightdata\data\audit-run1.json', encoding='utf-8') as f:
    data = json.load(f)

# Price structure
price_types = set()
for row in data:
    p = row.get('price')
    if isinstance(p, dict):
        price_types.add('dict:' + str(sorted(p.keys())))
    else:
        price_types.add(type(p).__name__)
print('Price structure types:', price_types)

# Whitespace
ws = sum(1 for r in data if isinstance(r.get('title'), str) and r['title'] != r['title'].strip())
print(f'Titles with whitespace issues: {ws}')

# URL formats
url_fmts = set()
for r in data:
    u = r.get('product_url', '')
    if '/dp/' in u: url_fmts.add('has /dp/')
    elif '/gp/' in u: url_fmts.add('has /gp/')
    else: url_fmts.add('other')
print(f'product_url formats: {url_fmts}')

# Image sources
img_fmts = set()
for r in data:
    i = r.get('image_url', '')
    if 'm.media-amazon.com' in i: img_fmts.add('media-amazon')
    else: img_fmts.add('other: ' + i[:50])
print(f'image_url sources: {img_fmts}')

# Rating decimals
ratings = [r['rating'] for r in data if isinstance(r.get('rating'), (int, float))]
decimals = set()
for rat in ratings:
    s = str(rat)
    decimals.add(len(s.split('.')[1]) if '.' in s else 0)
print(f'Rating decimal places: {decimals}')

# Null rating rows
print(f'\nSample null-rating rows:')
for r in [r for r in data if r.get('rating') is None][:3]:
    print(f'  title: {r["title"][:70]}...')
    print(f'  price: {r["price"]}')
    print(f'  rating: {r.get("rating")} review_count: {r.get("review_count")}')
    print()

# Sponsored detection
sponsored = sum(1 for r in data if 'SPONSORED' in r.get('title', '').upper() or 'sponsored' in r.get('title', '').lower())
print(f'Titles containing "sponsored": {sponsored}')

# Check all price dicts have same keys
price_keys = set()
for r in data:
    p = r.get('price')
    if isinstance(p, dict):
        price_keys.add(tuple(sorted(p.keys())))
print(f'Price dict key sets: {price_keys}')
