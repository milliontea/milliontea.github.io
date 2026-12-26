import json, math, sys
from PIL import Image, ImageDraw, ImageFont
d = json.load(open('harita/ham.json')); LON, LAT = 28.9700, 41.0172; KX, KY = 111320 * math.cos(math.radians(LAT)), 111132
def xy(p): return ((p[0] - LON) * KX, (p[1] - LAT) * KY)
x0, y0, x1, y1 = map(float, sys.argv[1:5]); k = 1500 / max(x1 - x0, y1 - y0); im = Image.new('RGB', (int((x1 - x0) * k), int((y1 - y0) * k)), '#efe9dc'); D = ImageDraw.Draw(im); f = ImageFont.load_default(15)
P = lambda p: ((p[0] - x0) * k, (y1 - p[1]) * k)
for b in d['bina']:
    for g in ([b['g']['coordinates']] if b['g']['type'] == 'Polygon' else b['g']['coordinates']):
        D.polygon([P(xy(p)) for p in g[0]], fill='#c9a58a', outline='#6b4a38')
        for h in g[1:]: D.polygon([P(xy(p)) for p in h], fill='#efe9dc', outline='#6b4a38')
for r in d['yol']:
    if r['g']['type'] != 'LineString' or r['subtype'] != 'road': continue
    q = [P(xy(p)) for p in r['g']['coordinates']]; D.line(q, fill={'steps': '#c33', 'footway': '#7a7'}.get(r['class'], '#36c'), width=2); n = (r['names'] or {}).get('primary')
    if n: D.text(q[len(q) // 2], n, fill='#003', font=f)
for b in d['bina']:
    n = (b['names'] or {}).get('primary')
    if n: g = b['g']['coordinates']; g = g[0] if b['g']['type'] == 'Polygon' else g[0][0]; D.text(P(xy(g[0])), n, fill='#a00', font=f)
for i in range(int(x0 // 20 * 20), int(x1), 20): D.text((P((i, 0))[0], 0), str(i), fill='#000', font=f)
for i in range(int(y0 // 20 * 20), int(y1), 20): D.text((0, P((0, i))[1]), str(i), fill='#000', font=f)
im.save('/tmp/claude-0/s/642977501067/scratchpad/harita.png')
