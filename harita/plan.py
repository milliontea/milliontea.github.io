# Gerçek sokak planından oyun planı: sokak alanı, cepheler (dükkân gözleri), yürünür alan  -> plan.json
import json, math, os, random
from shapely.geometry import LineString, Polygon, Point, shape
from shapely.ops import unary_union
from shapely.affinity import scale as sc
H = os.path.dirname(os.path.abspath(__file__)); d = json.load(open(H + '/ham.json')); LON, LAT = 28.9700, 41.0172; KX, KY = 111320 * math.cos(math.radians(LAT)), 111132; K = .75; CX, CY = -78, -38
xy = lambda p: (((p[0] - LON) * KX - CX) * K, ((p[1] - LAT) * KY - CY) * K); m = lambda x, y: ((x - CX) * K, (y - CY) * K)
# düğümler harita verisindeki kavşaklar (metre): A Mısır Çarşısı, E Rüstem Paşa
N = {'A': m(26, -66), 'B': m(-38, -23), 'C': m(-51, -15), 'D': m(-87, 10), 'E': m(-117, 30), 'F': m(-128, -53), 'G': m(-88, -99), 'H': m(-53, -44), 'K': m(-28, 14)}
ST = [('Hasırcılar Caddesi', 'ABCDE', 3.5), ('Balkapanı Sokağı', 'DF', 2.9), ('Tahtakale Caddesi', 'FG', 3.3), ('Cömerttürk Sokağı', 'GHB', 2.9), ('Kalçın Sokağı', 'CK', 2.9)]
S = unary_union([LineString([N[c] for c in p]).buffer(w, cap_style=2, join_style=2) for _, p, w in ST]); S = S.buffer(.6, join_style=2).buffer(-.6, join_style=2)
S = unary_union([S, Point(N['C']).buffer(5.6, 2), Point(N['F']).buffer(4.6, 2), Point(N['G']).buffer(4.6, 2), Point(N['D']).buffer(4.8, 2)]).simplify(.5)
B = []
for b in d['bina']:
    g = b['g']; P = Polygon([xy(p) for p in (g['coordinates'][0] if g['type'] == 'Polygon' else g['coordinates'][0][0])]).buffer(0)
    if P.distance(S) < 60: B.append((P, (b['names'] or {}).get('primary'), b['id']))
bays = []; rings = [S.exterior] + list(S.interiors)
for ri, r in enumerate(rings):
    pts = list(r.coords); ccw = r.is_ccw
    if not ccw: pts = pts[::-1]
    # dış halka saat yönü tersinde: sokak solda. İç halkada (ada) sokak sağda kalır, ters çevir
    if ri: pts = pts[::-1]
    for a, b in zip(pts, pts[1:]):
        L = math.dist(a, b)
        if L < .3: continue
        t = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); n = (-t[1], t[0]); k = max(1, round(L / 3.7)); w = L / k
        for i in range(k):
            o = (a[0] + t[0] * w * i, a[1] + t[1] * w * i); c = Point(o[0] + t[0] * w / 2 - n[0] * 1.5, o[1] + t[1] * w / 2 - n[1] * 1.5); q = min(B, key=lambda z: z[0].distance(c)); far = q[0].distance(c) > 5
            bays.append({'o': [round(v, 3) for v in o], 't': [round(v, 5) for v in t], 'n': [round(v, 5) for v in n], 'w': round(w, 3), 'b': q[2][:12] + ('x' if far else ''), 'ad': None if far else q[1]})
far = [{'p': [[round(v, 2) for v in p] for p in P.simplify(.4).exterior.coords], 'ad': n} for P, n, _ in B if P.difference(S.buffer(7)).area > 12]
json.dump({'N': {k: [round(x, 2) for x in v] for k, v in N.items()}, 'ST': ST, 'S': [[list(p) for p in r.coords] for r in rings], 'bays': bays, 'far': far}, open(H + '/plan.json', 'w'), ensure_ascii=False)
print('göz', len(bays), 'bina', len({b['b'] for b in bays}), 'alan', round(S.area), 'sınır', [round(v, 1) for v in S.bounds], 'halka', len(rings), {b['ad'] for b in bays}, 'uzak', len(far))
