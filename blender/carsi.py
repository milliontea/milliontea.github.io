# Çarşı: plan.json + eşyalar -> game/carsi.json, carsi.bin, isik.jpg      python carsi.py [bak=1] [res] [samples]
import sys, os, time; HERE = os.path.dirname(os.path.abspath(__file__)); BAK = 'bak' in sys.argv; T0 = time.time()
exec(open(HERE + '/esya.py').read().split('# ---- dışa aktar ----')[0])
from shapely.geometry import Polygon, Point, LineString, box as sbox
from shapely.ops import triangulate, unary_union
from PIL import Image
RES = int(sys.argv[sys.argv.index('bak') + 1]) if BAK and len(sys.argv) > sys.argv.index('bak') + 1 else 2560; SPP = int(sys.argv[-1]) if BAK and len(sys.argv) > 3 else 48
PL = json.load(open(HERE + '/../harita/plan.json')); R = random.Random(11); SP = Polygon(PL['S'][0], PL['S'][1:]); N = {k: Vector((*v, 0)) for k, v in PL['N'].items()}
hexl = lambda h: lin(h)[:3]
QS = []  # (noktalar, uv, katman, renk, yoğunluk, ışıma)
def quad(p, uv, layer, col, dens=1, em=0): QS.append(([Vector(v) for v in p], uv, layer, col, dens, em))
class F:  # cephe çerçevesi: u sağa, d sokağa, z yukarı
    def __init__(s, b): s.w = b['w']; t = Vector((*b['t'], 0)); s.r = -t; s.n = Vector((*b['n'], 0)); s.o = Vector((*b['o'], 0)) + t * s.w; s.a = math.atan2(s.n.x, -s.n.y); s.a = math.atan2(s.n.y, s.n.x) + pi / 2
    def p(s, u, d, z): return s.o + s.r * u + s.n * d + Vector((0, 0, z))
    def front(s, u0, u1, z0, z1, d, layer, col, m=2, uv=None, dens=1, em=0): quad([s.p(u0, d, z0), s.p(u1, d, z0), s.p(u1, d, z1), s.p(u0, d, z1)], uv or [(u0 / m, z0 / m), (u1 / m, z0 / m), (u1 / m, z1 / m), (u0 / m, z1 / m)], layer, col, dens, em)
    def sideR(s, u, d0, d1, z0, z1, layer, col, m=2, dens=1, uv=None): quad([s.p(u, d1, z0), s.p(u, d0, z0), s.p(u, d0, z1), s.p(u, d1, z1)], uv or [(0, z0 / m), ((d1 - d0) / m, z0 / m), ((d1 - d0) / m, z1 / m), (0, z1 / m)], layer, col, dens)   # +u'ya bakar
    def sideL(s, u, d0, d1, z0, z1, layer, col, m=2, dens=1, uv=None): quad([s.p(u, d0, z0), s.p(u, d1, z0), s.p(u, d1, z1), s.p(u, d0, z1)], uv or [(0, z0 / m), ((d1 - d0) / m, z0 / m), ((d1 - d0) / m, z1 / m), (0, z1 / m)], layer, col, dens)   # -u'ya bakar
    def top(s, u0, u1, d0, d1, z, layer, col, m=2, dens=1, em=0): quad([s.p(u0, d1, z), s.p(u1, d1, z), s.p(u1, d0, z), s.p(u0, d0, z)], [(u0 / m, 0), (u1 / m, 0), (u1 / m, (d1 - d0) / m), (u0 / m, (d1 - d0) / m)], layer, col, dens, em)
    def bot(s, u0, u1, d0, d1, z, layer, col, m=2, dens=1, em=0): quad([s.p(u0, d0, z), s.p(u1, d0, z), s.p(u1, d1, z), s.p(u0, d1, z)], [(u0 / m, 0), (u1 / m, 0), (u1 / m, (d1 - d0) / m), (u0 / m, (d1 - d0) / m)], layer, col, dens, em)
    def box(s, u0, u1, d0, d1, z0, z1, layer, col, m=2, f='flrtb', dens=1):
        if 'f' in f: s.front(u0, u1, z0, z1, d1, layer, col, m, dens=dens)
        if 'l' in f: s.sideL(u0, d0, d1, z0, z1, layer, col, m, dens)
        if 'r' in f: s.sideR(u1, d0, d1, z0, z1, layer, col, m, dens)
        if 't' in f: s.top(u0, u1, d0, d1, z1, layer, col, m, dens)
        if 'b' in f: s.bot(u0, u1, d0, d1, z0, layer, col, m, dens)
INS = {}  # ad -> [(x, y, z, açı, sx, sy, sz, renk)]
def put(n, p, a=0, s=1, tint=0xffffff, sy=None, sz=None): INS.setdefault(n, []).append((p.x, p.y, p.z, a, s, sy or s, sz or s, tint))
CREAM_, WOODC = 0xf0e6d0, 0x8a5a36
PAL = [0xe8c07a, 0xe2a07f, 0xd9d2b0, 0xb9cbb0, 0xe9dcc4, 0xa9c0c9, 0xd98f6e, 0xeccf9a, 0xc9b6cf]; TRIM = [0x2f6f6b, 0x7a2f26, 0x2f4f86, 0x4f6b3a, 0x6b4a2e, 0xb8862f]; VIV = [0xc8302a, 0xf0b02a, 0x1f7a5c, 0x2457a8, 0xd9641e, 0x7c3a86, 0x1a8a98]
SPICE = [0xc23a12, 0xe39a12, 0x8a4a1c, 0x6f7f22, 0xd9661a, 0xf0c93a, 0x7a2412, 0xb0a040, 0xe6d9b0]; FRUIT = [0xf08a1c, 0xd8302a, 0xf2cf3a, 0x7fae3a, 0x7a2a5a]
TYPES = {'baharat': (13, [1, 9, 17]), 'kumas': (14, [2, 10, 18]), 'bakir': (15, [3, 11, 19]), 'lokum': (16, [4, 20]), 'hali': (14, [5, 15]), 'lamba': (15, [6, 22]), 'sepet': (16, [7, 23]), 'kuruyemis': (13, [8, 16]), 'oyuncak': (16, [12]), 'sabun': (16, [13]), 'nazar': (15, [14]), 'terlik': (16, [21])}
ORDER = list(TYPES); last = None; cnt = {}; SHOPS = []; OCAK = None
bays = PL['bays']; mid = lambda b: Vector((b['o'][0] + b['t'][0] * b['w'] / 2, b['o'][1] + b['t'][1] * b['w'] / 2, 0))
endA = [b for b in bays if (mid(b) - N['A']).length < 3.4 and abs(Vector((*b['n'], 0)).dot((N['B'] - N['A']).normalized())) > .9]; endE = [b for b in bays if (mid(b) - N['E']).length < 3.4 and abs(Vector((*b['n'], 0)).dot((N['D'] - N['E']).normalized())) > .9]
ocak = min((b for b in bays if b['w'] > 3.2 and b not in endA + endE), key=lambda b: (mid(b) + Vector((*b['n'], 0)) * 3 - N['C'].lerp(N['B'], .12)).length)
G, FH = 3.5, 2.9; bs = {}
def bstyle(i):
    if i not in bs: r = random.Random(i); bs[i] = dict(kind=r.choices(['siva', 'almasik', 'tas', 'ahsap'], [6, 2.4, 1.3, 1.5])[0], col=r.choice(PAL), trim=r.choice(TRIM), fl=r.choice([1, 2, 2, 2, 3]), win=r.choice(['pduz', 'ppanjur', 'pkemer']), cumba=r.random() < .5)
    return bs[i]
def window(f, u, z, d, kind, trim):
    q = f.p(u, d, z)
    if kind == 'pkemer':
        W2 = .55; f.front(u - W2, u + W2, z, z + 1.2, d + .015, 9, 0xffffff, uv=[(0, 0), (1, 0), (1, .7), (0, .7)], dens=.4); A = [0, .52, 1.0, 1.4]
        for a, b in zip(A, A[1:]): wa, wb, za, zb = W2 * math.cos(a), W2 * math.cos(b), 1.2 + W2 * math.sin(a), 1.2 + W2 * math.sin(b); quad([f.p(u - wa, d + .015, z + za), f.p(u + wa, d + .015, z + za), f.p(u + wb, d + .015, z + zb), f.p(u - wb, d + .015, z + zb)], [(.5 - wa / 1.1, za / 1.75), (.5 + wa / 1.1, za / 1.75), (.5 + wb / 1.1, zb / 1.75), (.5 - wb / 1.1, zb / 1.75)], 9, 0xffffff, .4)
    else: f.front(u - .52, u + .52, z, z + 1.6, d + .015, 9, 0xffffff, uv=[(0, 0), (1, 0), (1, 1), (0, 1)], dens=.4)
    put(kind, q, f.a, 1, trim)
for bi, b in enumerate(bays):
    f = F(b); w = b['w']; st = bstyle(b['b']); blank = w < 2.3; isO = b is ocak
    if b in endA: continue
    mosque = b in endE; H = G + st['fl'] * FH; kind = st['kind']; WL, WC, WM = {'siva': (1, st['col'], 4), 'almasik': (2, 0xffffff, 1.7), 'tas': (6, 0xffffff, 2.2), 'ahsap': (4, st['col'], 1.3)}[kind]
    if mosque: H, kind, WL, WC, WM = 6, 'tas', 6, 0xffffff, 2.2
    # --- zemin kat ---
    GL, GC, GM = (6, 0xffffff, 2.2) if kind in ('tas', 'almasik') else (1, st['col'], 4)
    if blank or mosque:
        f.front(0, w, 0, G, 0, GL, GC, GM)
        if mosque: f.front(.35, w - .35, .9, 3.1, .02, 8, 0xffffff, 1.5); f.box(.25, w - .25, 0, .1, 3.1, 3.25, 0, CREAM_, f='ftb'); f.box(.25, w - .25, 0, .1, .75, .9, 0, CREAM_, f='ftb')
        elif w > 1.2: f.front(w / 2 - .5, w / 2 + .5, .05, 2.2, .02, 17, st['trim'], uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); f.box(w / 2 - .62, w / 2 + .62, 0, .08, 2.2, 2.34, 0, CREAM_, f='ftb')
    else:
        e = .2; hh = 2.65; f.front(0, e, 0, hh, 0, GL, GC, GM); f.front(w - e, w, 0, hh, 0, GL, GC, GM); f.front(0, w, hh, G, 0, GL, GC, GM)
        if isO: ty = 'ocak'; sl, sg = 20, 0
        else:
            ty = R.choice([t for t in ORDER if t != last and cnt.get(t, 0) <= min(cnt.get(q, 0) for q in ORDER) + 1]); cnt[ty] = cnt.get(ty, 0) + 1; last = ty; sl, sgs = TYPES[ty]; sg = sgs[(cnt[ty] - 1) % len(sgs)]
        shut = not isO and R.random() < .07; D0 = 2.3; tr = st['trim']
        if shut: f.front(e, w - e, 0, hh, -.08, 10, 0xc9ccc8, 2)
        else:
            f.front(e, w - e, 0, hh, -D0, sl, 0xffffff, uv=[(0, 0), (round((w - .4) / 2.2 * 2) / 2 or 1, 0), (round((w - .4) / 2.2 * 2) / 2 or 1, 1), (0, 1)], dens=.6); f.sideR(e, -D0, 0, 0, hh, sl, 0xffffff, uv=[(0, 0), (1, 0), (1, 1), (0, 1)], dens=.6); f.sideL(w - e, -D0, 0, 0, hh, sl, 0xffffff, uv=[(0, 0), (1, 0), (1, 1), (0, 1)], dens=.6); f.top(e, w - e, -D0, 0, .02, 18, 0xffffff, 2.4, .6); f.bot(e, w - e, -D0, 0, hh, 0, 0xd8c8a8, 2, .4); f.bot(w / 2 - .5, w / 2 + .5, -1.5, -.9, hh - .03, 0, 0xffdca0, 2, .4, 9)
            put('dukkanlambasi', f.p(w / 2, -.45, hh), f.a, 1, tr)
        # tabela
        k, row = divmod(sg, 8); v1 = 1 - row / 8; f.front(.28, w - .28, 2.8, 3.3, .13, 21 + k, 0xffffff, uv=[(0, v1 - .125), (1, v1 - .125), (1, v1), (0, v1)]); f.box(.28, w - .28, 0, .13, 2.8, 3.3, 4, 0x5a3a24, f='lrtb', dens=.5)
        aw = VIV[(bi * 3) % 7] if not isO else 0xb3201c
        if not shut and (isO or R.random() < .74):
            z0, z1, d1 = 2.74, 2.36, 1.45; us = w / 1.6; L = [(0, 0), (us, 0), (us, 1), (0, 1)]; A = [f.p(.06, .03, z0), f.p(w - .06, .03, z0), f.p(w - .06, d1, z1), f.p(.06, d1, z1)]; la = 7 if (isO or R.random() < .65) else 19
            quad([A[3], A[2], A[1], A[0]], L, la, aw); quad([A[0] - Vector((0, 0, .01)), A[1] - Vector((0, 0, .01)), A[2] - Vector((0, 0, .01)), A[3] - Vector((0, 0, .01))], L, la, aw); f.front(.06, w - .06, z1 - .2, z1, d1, la, aw, uv=[(0, 0), (us, 0), (us, .1), (0, .1)]); quad([f.p(w - .06, d1 - .01, z1 - .2), f.p(.06, d1 - .01, z1 - .2), f.p(.06, d1 - .01, z1), f.p(w - .06, d1 - .01, z1)], [(us, 0), (0, 0), (0, .1), (us, .1)], la, aw, .5)
        # mallar
        U = lambda n, m=.35: [m + (w - 2 * m) * (i + .5) / n for i in range(n)]; tz = lambda c1, d=.42: put('tezgah', f.p(w / 2, d, 0), f.a, w - .7, c1, 1, 1); on = lambda n, us, z=.55, d=.42, tint=None, s=1, ja=.1: [put(n, f.p(u, d + R.uniform(-.03, .03), z), f.a + R.uniform(-ja, ja), s, R.choice(tint) if tint else 0xffffff) for u in us]; n = int((w - .6) / .56)
        if shut: (put('koliler', f.p(w * .4, .5, 0), f.a + .1) if R.random() < .6 else None)
        elif ty == 'ocak': put('kazan', f.p(w * .36, .3, 0), f.a, 1.15); put('semaver', f.p(w * .8, .3, .55), f.a, 1.1); put('tezgah', f.p(w * .82, .3, 0), f.a, .9, 0x8c1d1a, 1, 1); on('bardak', [w * .72, w * .92], .55, .12)
        elif ty == 'baharat': tz(0xa8602a); on('kavanoz', U(max(1, n // 2)), tint=SPICE); [put(R.choice(['cuval', 'cuval', 'cuval2']), f.p(u, .98 + R.uniform(-.05, .05), 0), f.a + R.uniform(-.3, .3), R.uniform(.92, 1.06), SPICE[(i * 4 + bi) % 9]) for i, u in enumerate(U(n))]; on('biber', [w * .2, w * .8], 2.42, .3)
        elif ty == 'kuruyemis': tz(0x7a4a28); on('cuval2', U(n), .55, .36, [0xb06a30, 0xe0b060, 0x8a4a1c, 0xc98a4a, 0x7f8f3a], .82); on('kasa', U(max(1, n // 2)), 0, 1.0, FRUIT)
        elif ty == 'kumas': tz(0x2457a8); on('toplar', U(max(1, int(w // 1.15))), .55, ja=.02); [(f.front(u - .32, u + .32, .75, 2.3, .5 - .01, 19, cl), quad([f.p(u + .32, .48, .75), f.p(u - .32, .48, .75), f.p(u - .32, .48, 2.3), f.p(u + .32, .48, 2.3)], [(0, 0), (1, 0), (1, 1), (0, 1)], 19, cl, .5)) for u, cl in ((.42, R.choice(VIV)), (w - .42, R.choice(VIV)))]
        elif ty == 'bakir': tz(0x5e3a20); on('bakirlar', U(max(1, int(w // 1.2))), ja=.05); on('tepsiler', [w * .5], 1.7, -.2); on('tepsiler', [w * .22, w * .78], .0, .86)
        elif ty == 'lokum': tz(0xd98ba0); on('lokum', U(n), .55, .4, [0xe58ba0, 0xf2e6c8, 0xa8c870]); on('kavanoz', [w / 2], 0, 1.0, SPICE)
        elif ty == 'hali': [put('hali', f.p(u, .45, 0), f.a, .95, R.choice(VIV)) for u in ([w * .5] if w < 3.6 else [w * .3, w * .72])]; [f.front(u - .55, u + .55, .85, 2.5, .2 if i else .25, 11 + (i + bi) % 2, 0xffffff, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]) for i, u in enumerate((.6, w - .6))]
        elif ty == 'lamba': tz(0x23203a); on('lambalar', U(max(2, int(w // 1.2))), 2.5, .55, ja=0); on('bakirlar', [w * .5], ja=.05)
        elif ty == 'sepet': on('sepetler', U(n), 0, .5, ja=1); on('sepetler', U(max(1, n - 2)), 0, 1.0, s=.8, ja=1); on('sepetler', U(max(2, n - 1)), 1.7, .3, s=.7)
        elif ty == 'oyuncak': tz(0xf0b02a); on('oyuncak', U(max(1, n // 2))); on('oyuncak', [w * .3, w * .75], 1.9, .5, s=.9); on('koliler', [w * .5], 0, 1.0, s=.8)
        elif ty == 'sabun': tz(0x1f7a5c); on('kasa', U(n), .55, .38, [0xe9dfa8, 0xa8c890, 0xe8b8c4, 0xc7b0d8], .85); on('sepetler', [w * .25, w * .8], 0, 1.0, s=.75)
        elif ty == 'nazar': tz(0x1a4aa0); on('nazar', U(max(2, int(w // 1.1))), 2.42, .35, ja=0); on('bakirlar', [w * .35]); on('kavanoz', [w * .75], tint=[0x2a62b5])
        elif ty == 'terlik': tz(0xc8302a); on('terlik', U(max(1, int(w // 1.15))), ja=.03, tint=VIV); on('koliler', [w * .6], 0, 1.05, s=.8)
        if not shut: c0 = f.p(w * .5, -.35, 0); g0 = f.p(w * .5, 1.75, 0); SHOPS.append([round(v, 2) for v in (c0.x, c0.y, g0.x, g0.y, f.n.x, f.n.y)] + [ty, sg])
        if R.random() < .3 and not isO: put('saksi', f.p(.12, .28, 0), f.a, .8, R.choice([0xe23b4f, 0xf2b632, 0xe58ba0, 0xffffff]))
    # --- üst katlar ---
    f.box(0, w, 0, .12, G, G + .16, 0, CREAM_, f='ftb', dens=.6)
    if not mosque:
        cu = st['cumba'] and st['fl'] > 1 and w > 3.1 and kind in ('siva', 'ahsap') and bi % 2 == 0; ZB = G + .16
        for k in range(st['fl']): f.front(0, w, ZB if not k else G + k * FH, G + (k + 1) * FH, 0, WL, WC, WM)
        if cu: f.box(.3, w - .3, 0, .85, G + .35, H - .1, 4, st['col'] if kind == 'ahsap' else st['trim'], 1.3); f.box(.2, w - .2, 0, .95, H - .1, H + .02, 0, CREAM_, f='flrb', dens=.6)
        us = [w / 2] if w < 2.9 else [w * .27, w * .73]
        for k in range(st['fl']):
            z = G + k * FH + .72; dd = .85 if cu else 0
            for u in ([w * .33, w * .67] if cu else us):
                if blank and w < 1.7: continue
                window(f, u, z, dd, 'pduz' if cu else st['win'], CREAM_ if cu else st['trim'])
            if cu: [(f.sideL(.29, .15, .7, z, z + 1.6, 9, 0xffffff, uv=[(0, 0), (.6, 0), (.6, 1), (0, 1)], dens=.4), f.sideR(w - .29, .15, .7, z, z + 1.6, 9, 0xffffff, uv=[(0, 0), (.6, 0), (.6, 1), (0, 1)], dens=.4))]
            elif not blank:
                r = R.random()
                if r < .13: put('balkon', f.p(w / 2, 0, z - .02), f.a, 1)
                elif r < .3: put('klima', f.p(w / 2, 0, z + .1), f.a, .9)
                elif r < .37: put('canak', f.p(w / 2, 0, z + .5), f.a + .3, 1)
                elif r < .43: cl = R.choice(VIV); f.front(w / 2 - .3, w / 2 + .3, z - .1, z + .85, .05, 19, cl)
    f.box(0, w, -.05, .42, H, H + .16, 0, CREAM_, f='ftb', dens=.6); z0 = H + .16; quad([f.p(0, .48, z0), f.p(w, .48, z0), f.p(w, -5, z0 + 1.9), f.p(0, -5, z0 + 1.9)], [(0, 0), (w / 2.2, 0), (w / 2.2, 2.6), (0, 2.6)], 5, 0xffffff, .5)
    f.sideL(0, -5, 0, 2.6, H + .16, WL, WC, WM, .35); f.sideR(w, -5, 0, 2.6, H + .16, WL, WC, WM, .35)
# --- anıtlar ---
dA = (N['A'] - N['B']).normalized(); put('carsikapisi', N['A'] + Vector((0, 0, 0)) + dA * .1, math.atan2(dA.y, dA.x) - pi / 2, 1.02, 0x8c1d1a); fa = dict(w=7, t=[-dA.y, dA.x], n=[-dA.x, -dA.y]); q = N['A'] + dA * .4 - Vector((*fa['t'], 0)) * 3.5; fa['o'] = [q.x, q.y]; f = F(fa)
f.front(1.5, 5.5, 0, 4.6, -5.5, 13, 0xffffff, uv=[(0, 0), (2, 0), (2, 1.8), (0, 1.8)]); f.sideR(1.55, -5.5, 0, 0, 4.6, 14, 0xffffff, uv=[(0, 0), (2, 0), (2, 1.8), (0, 1.8)]); f.sideL(5.45, -5.5, 0, 0, 4.6, 16, 0xffffff, uv=[(0, 0), (2, 0), (2, 1.8), (0, 1.8)]); f.top(1.5, 5.5, -5.5, .4, .01, 18, 0xffffff, 2.4); f.bot(1.5, 5.5, -5.5, 0, 4.6, 0, CREAM_); [f.bot(3, 4, -1.5 - i * 1.6, -1 - i * 1.6, 4.55, 0, 0xffdca0, 2, .4, 12) for i in range(3)]
k, row = 0, 1
dE = (N['E'] - N['D']).normalized(); put('cami', N['E'] + dE * 13 + Vector((0, 0, 2.5)), math.atan2(dE.y, dE.x) - pi / 2, 1.0, 0xffffff)
# --- zemin: 5 m kareler ---
x0, y0, x1, y1 = SP.bounds; GP = SP.buffer(.02)
def poly2(g, z, layer, col, m, dens=1):
    for t in triangulate(g):
        if g.contains(t.representative_point()) and t.area > 1e-3: yield [(x, y, z) for x, y in list(t.exterior.coords)[:3][:: 1 if t.exterior.is_ccw else -1]]
GT = []
for i in range(int(x0 // 5), int(x1 // 5) + 1):
    for j in range(int(y0 // 5), int(y1 // 5) + 1):
        c5 = GP.intersection(sbox(i * 5, j * 5, i * 5 + 5, j * 5 + 5))
        if c5.is_empty: continue
        tr = [t for g in getattr(c5, 'geoms', [c5]) if g.geom_type == 'Polygon' for t in poly2(g, 0, 3, 0, 2)]
        if tr: GT.append(((i * 5, j * 5), tr))
# --- arka plandaki binalar ---
hole = SP.buffer(4.6)
for h in PL['far']:
    g = Polygon(h['p']).buffer(0).difference(hole); ht = 7 + (hash(str(h['p'][0])) % 100) / 100 * 5; col = PAL[hash(str(h['p'][1])) % len(PAL)]
    for g in getattr(g, 'geoms', [g]):
        if g.geom_type != 'Polygon' or g.area < 10 or g.distance(Point(*N['E'][:2]) .buffer(1)) < 16 and (Vector((g.centroid.x, g.centroid.y, 0)) - N['E']).dot(dE) > 0: continue
        p = list(g.simplify(.3).exterior.coords); p = p if g.exterior.is_ccw else p[::-1]
        for a, b in zip(p, p[1:]): L = math.dist(a, b); quad([(*a, 0), (*b, 0), (*b, ht), (*a, ht)], [(0, 0), (L / 4, 0), (L / 4, ht / 4), (0, ht / 4)], 1, col, .12)
        for t in poly2(g.simplify(.3), ht, 5, 0, 2): quad([*t, t[2]], [(x / 2.2, y / 2.2) for x, y, _ in [*t, t[2]]], 5, 0xffffff, .12)
# --- sokak eşyaları ve gökyüzü ipleri ---
OBS = []; inner = SP.buffer(-1.25)
def street(n, p, a, r, s=1, tint=0xffffff): put(n, Vector((*p, 0)), a, s, tint); OBS.append([round(p[0], 2), round(p[1], 2), r])
fo = F(ocak); sqc = N['C']
c0 = fo.p(ocak['w'] / 2, 1.9, 0); SPAWN = [round(c0.x, 2), round(c0.y, 2), round(fo.n.x, 3), round(fo.n.y, 3)]
PLAZA = []
for nm, off in (('C', (2.2, -2.6)),): pass
def ring(cen, r, n0): return [(cen.x + math.cos(i / n0 * 2 * pi) * r, cen.y + math.sin(i / n0 * 2 * pi) * r) for i in range(n0)]
def fits(p, r, gap): return SP.buffer(-gap).contains(Point(p)) and all(math.dist(p, o[:2]) > r + o[2] + .9 for o in OBS) and math.dist(p, SPAWN[:2]) > 2.6
for cen, what in (('C', [('cinar', 1.0, 1), ('masa', .5, 0), ('masa', .5, 0), ('simitci', .8, 0)]), ('F', [('cinar', 1.0, 1), ('masa', .5, 0), ('elarabasi', .8, 0)]), ('G', [('simitci', .8, 0), ('masa', .5, 0)]), ('D', [('masa', .5, 0), ('lamba', .2, 0)])):
    for n, r, tree in what:
        cand = [p for q in (3.2, 2.7, 3.8, 2.2, 4.4) for p in ring(N[cen], q, 24) if fits(p, r, 1.35 + r)]
        if not cand: print('yer yok', cen, n); continue
        p = min(cand, key=lambda p: SP.exterior.distance(Point(p)) + min([Polygon(h).exterior.distance(Point(p)) for h in SP.interiors] + [99])) if n != 'masa' else R.choice(cand); street(n, p, R.uniform(0, 6.28), r, 1, R.choice(VIV))
        if n == 'masa': [put('tabure', Vector((p[0] + math.cos(a) * .72, p[1] + math.sin(a) * .72, 0)), a, 1, R.choice(VIV)) for a in (.3, 2.4, 4.5)]
k = 0
for name, path, hw in PL['ST']:
    for a, b in zip(path, path[1:]):
        A, B = N[a], N[b]; L = (B - A).length; t = (B - A) / L; n = Vector((-t.y, t.x, 0)); s = 5
        while s < L - 4:
            c1 = A + t * s; k += 1; zz = 4.5 + R.uniform(0, .5); an = math.atan2(n.y, n.x)
            if k % 3 == 0:  # gölgelik
                cl = [0xf2ead6, 0xe9b64a, 0xf2ead6, 0xd9774a, 0x9fc4c0][k // 3 % 5]; q = [c1 - n * hw - t * 1.3, c1 - n * hw + t * 1.3, c1 + n * hw + t * 1.3, c1 + n * hw - t * 1.3]; sag = lambda j: -.55 * math.sin(j / 6 * pi)
                for j in range(6):
                    P4 = [q[0].lerp(q[3], j / 6) + Vector((0, 0, zz + .3 + sag(j))), q[1].lerp(q[2], j / 6) + Vector((0, 0, zz + .3 + sag(j))), q[1].lerp(q[2], (j + 1) / 6) + Vector((0, 0, zz + .3 + sag(j + 1))), q[0].lerp(q[3], (j + 1) / 6) + Vector((0, 0, zz + .3 + sag(j + 1)))]; quad(P4, [(0, j / 3), (1, j / 3), (1, (j + 1) / 3), (0, (j + 1) / 3)], 19, cl); quad([v - Vector((0, 0, .012)) for v in P4[::-1]], [(0, j / 3), (1, j / 3), (1, (j + 1) / 3), (0, (j + 1) / 3)], 19, cl)
            else: put(['bayraklar', 'ampuller'][k % 2], c1 + Vector((0, 0, zz)), an, hw, 0xffffff, 1, 1.4)
            if k % 4 == 1:
                sd = 1 if k % 8 == 1 else -1; p = c1 + t * 2 + n * sd * (hw - 1.75); w1 = ['elarabasi', 'moped', 'lamba', 'koliler', 'lamba'][k // 4 % 5]; rr = {'elarabasi': .75, 'moped': .55, 'lamba': .2, 'koliler': .5}[w1]
                if fits((p.x, p.y), rr, 1.5): street(w1, (p.x, p.y), math.atan2(t.y, t.x) + pi / 2 + R.uniform(-.15, .15), rr, 1, R.choice(VIV))
            s += R.uniform(4.2, 5.4)
pts = [p for p in ((R.uniform(x0, x1), R.uniform(y0, y1)) for _ in range(4000)) if inner.contains(Point(p)) and not inner.buffer(-.35).contains(Point(p)) and fits(p, .2, 1.2)][:26]
for i, p in enumerate(pts): put(['kedi', 'kedi2', 'guvercin', 'guvercin', 'guvercin'][i % 5], Vector((*p, 0)), R.uniform(0, 6.28), 1)
# ---- ışık haritası yerleşimi ----
isl = []
for q in QS: p = q[0]; w_ = max((p[1] - p[0]).length, (p[2] - p[3]).length); h_ = max((p[3] - p[0]).length, (p[2] - p[1]).length); isl.append((w_, h_, q[4]))
for _ in GT: isl.append((5, 5, 1.15))
def pack(k):
    r = sorted(((max(2, math.ceil(max(w, h) * d * k)) + 3, max(2, math.ceil(min(w, h) * d * k)) + 3, i, h > w) for i, (w, h, d) in enumerate(isl)), key=lambda z: (-z[1], -z[0])); x = y = sh = 0; out = {}
    for W, H, i, fl in r:
        if x + W > RES: x = 0; y += sh; sh = 0
        if y + H > RES: return None
        out[i] = (x, y, W, H, fl); x += W; sh = max(sh, H)
    return out
lo, hi = 4, 60
while hi - lo > .1: k = (lo + hi) / 2; (lo, hi) = (k, hi) if pack(k) else (lo, k)
PK = pack(lo); print('yüz', len(QS), 'ışık texel/m', round(lo, 1), 'eşya', sum(map(len, INS.values())), 'dükkân', len(SHOPS), 'engel', len(OBS), 'süre', round(time.time() - T0, 1))
V, UV0, UV1, COL, LAY, TRI, EM = [], [], [], [], [], [], []
def lm(i, a, b): x, y, W, H, fl = PK[i]; a, b = (b, a) if fl else (a, b); return ((x + 1.5 + a * (W - 3)) / RES, (y + 1.5 + b * (H - 3)) / RES)
for i, (p, uv, la, col, d, em) in enumerate(QS): b0 = len(V); V += [tuple(v) for v in p]; UV0 += uv; UV1 += [lm(i, *c1) for c1 in ((0, 0), (1, 0), (1, 1), (0, 1))]; COL += [col] * 4; LAY += [la] * 4; EM += [em] * 2; TRI += [(b0, b0 + 1, b0 + 2), (b0, b0 + 2, b0 + 3)]
for j, ((gx, gy), tr) in enumerate(GT):
    for t in tr: b0 = len(V); V += t; UV0 += [(x / 2.6, y / 2.6) for x, y, _ in t]; UV1 += [lm(len(QS) + j, (x - gx) / 5, (y - gy) / 5) for x, y, _ in t]; COL += [0xe8ddcb] * 3; LAY += [3] * 3; EM += [0]; TRI.append((b0, b0 + 1, b0 + 2))
# ---- sahne: pişirme ve ışık örnekleri ----
AVG = {2: 0xc09a7a, 3: 0xa09a90, 5: 0xb86844, 6: 0xddd0b4, 8: 0x8fb0b8, 9: 0x4a5a66, 11: 0x8a5a4a, 12: 0x6a5a5a, 13: 0x8a6a48, 14: 0x7a5a50, 15: 0x6a4428, 16: 0x8a7460, 18: 0xb08a6a, 20: 0x7a3a28}
for o in P.values(): bpy.context.collection.objects.unlink(o) if o.name in bpy.context.collection.objects else None
me = D.meshes.new('carsi'); me.from_pydata(V, [], TRI); u = me.uv_layers.new(name='lm'); li = np.array(TRI).reshape(-1); u.data.foreach_set('uv', np.array(UV1, 'f')[li].reshape(-1)); mc = {}
for i, t in enumerate(TRI):
    la = LAY[t[0]]; key = (AVG.get(la, COL[t[0]]), EM[i])
    if key not in mc: m = D.materials.new('q'); m.use_nodes = True; b_ = m.node_tree.nodes['Principled BSDF']; b_.inputs['Base Color'].default_value = lin(key[0]); b_.inputs['Roughness'].default_value = 1; b_.inputs['Specular IOR Level'].default_value = 0; b_.inputs['Emission Color'].default_value = lin(key[0]); b_.inputs['Emission Strength'].default_value = key[1]; mc[key] = len(me.materials); me.materials.append(m)
    me.polygons[i].material_index = mc[key]
W = D.objects.new('carsi', me); bpy.context.collection.objects.link(W); SUN = Vector((.36 * .64, -.93 * .64, .77)).normalized()
bvh = BVHTree.FromPolygons([Vector(v) for v in V], TRI); DR = [Vector((math.cos(a) * math.sqrt(1 - z), math.sin(a) * math.sqrt(1 - z), math.sqrt(z))) for i in range(20) for z in [(i + .5) / 20] for a in [i * 2.39996]]; JIT = [Vector((R.uniform(-.25, .25), R.uniform(-.25, .25), R.uniform(-.2, .2))) for _ in range(5)]
def probe(p, n=20): return sum(bvh.ray_cast(p + j, SUN)[0] is None for j in JIT) / 5, sum(bvh.ray_cast(p, d)[0] is None for d in DR[::20 // n]) / n
out = {}; blob = bytearray()
for n, L in INS.items():
    b = [Vector(v) for v in P[n].bound_box]; cz = (max(v.z for v in b) + min(v.z for v in b)) / 2; fw = -min(v.y for v in b) * .7; rows = []
    for x, y, z, a, sx, sy, sz, tint in L: ps = Vector((x, y, z + cz * sz)) + Vector((math.sin(a), -math.cos(a), 0)) * fw * sy; su, sk = probe(ps); rows.append([x, z, -y, a, sx, sz, sy, su, sk, float(tint)])
    out[n] = {'o': len(blob), 'n': len(L)}; blob += np.array(rows, '<f4').tobytes()
gx0, gy0 = math.floor(x0), math.floor(y0); gw, gh = math.ceil((x1 - gx0) / .75) + 1, math.ceil((y1 - gy0) / .75) + 1; grid = bytearray()
bpts = SP.buffer(.5)
for j in range(gh):
    for i in range(gw): p = Vector((gx0 + i * .75, gy0 + j * .75, 1)); a, b = probe(p, 10) if bpts.contains(Point(p.x, p.y)) else (0, .3); grid += bytes([round(a * 255), round(b * 255)])
print('ışık örnekleri', round(time.time() - T0, 1))
# geometri: 24 m kareler halinde parçalara böl
cells = {}
for t in TRI: cx = sum(V[i][0] for i in t) / 3; cy_ = sum(V[i][1] for i in t) / 3; cells.setdefault((int(cx // 24), int(cy_ // 24)), []).append(t)
ch = []
for k_, ts in cells.items():
    ids = sorted({i for t in ts for i in t}); mp = {i: j for j, i in enumerate(ids)}; a = np.zeros(len(ids), dtype=[('p', '<f4', 3), ('u', '<f4', 2), ('l', '<u2', 2), ('c', 'u1', 4)]); a['p'] = [(V[i][0], V[i][2], -V[i][1]) for i in ids]; a['u'] = [UV0[i] for i in ids]; a['l'] = np.round(np.array([UV1[i] for i in ids]) * 65535); a['c'] = [(COL[i] >> 16 & 255, COL[i] >> 8 & 255, COL[i] & 255, LAY[i]) for i in ids]
    ix = np.array([[mp[i] for i in t] for t in ts], '<u2'); assert len(ids) < 65536; blob += b'\0' * (-len(blob) % 4); o_ = len(blob); blob += a.tobytes(); io = len(blob); blob += ix.tobytes(); blob += b'\0' * (-len(blob) % 4); ch.append({'v': len(ids), 'o': o_, 'i': io, 'k': ix.size})
go = len(blob); blob += grid; cl = lambda g: [[[round(x, 2), round(-y, 2)] for x, y in r.coords] for r in [g.exterior, *g.interiors]]
GD = os.path.join(HERE, '..', 'game'); open(GD + '/carsi.bin', 'wb').write(blob)
json.dump({'ins': out, 'ch': ch, 'grid': {'o': go, 'x': gx0, 'y': gy0, 'w': gw, 'h': gh, 's': .75}, 'walk': cl(inner.simplify(.05)), 'S': cl(SP.simplify(.05)), 'obs': OBS, 'shops': SHOPS, 'spawn': SPAWN, 'sun': [round(SUN.x, 4), round(SUN.z, 4), round(-SUN.y, 4)], 'N': {k: [round(v.x, 2), round(-v.y, 2)] for k, v in N.items()}, 'st': PL['ST']}, open(GD + '/carsi.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('üçgen', len(TRI), 'eşya üçgeni', sum(len(P[n].data.polygons) * 2 * len(L) for n, L in INS.items()), 'KB', len(blob) // 1024, 'süre', round(time.time() - T0, 1), flush=True)
if BAK:
    S = bpy.context.scene; S.cycles.samples = SPP; S.cycles.max_bounces = 5; S.cycles.diffuse_bounces = 4; bg = S.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.52, .72, 1, 1); bg.inputs[1].default_value = 1.15
    l = D.lights.new('s', 'SUN'); l.energy = 5.2; l.angle = .012; l.color = (1, .86, .66); o = D.objects.new('s', l); o.rotation_euler = SUN.to_track_quat('Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
    for n, L in INS.items():
        if n in ('bardak', 'dukkanlambasi'): continue
        for x, y, z, a, sx, sy, sz, tint in L: o = D.objects.new(n, P[n].data); o.location = (x, y, z); o.rotation_euler = (0, 0, a); o.scale = (sx, sy, sz); bpy.context.collection.objects.link(o)
    im = D.images.new('lm', RES, RES, float_buffer=True)
    for m in me.materials: t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t
    bpy.context.view_layer.objects.active = W; W.select_set(True); S.render.threads_mode = 'AUTO'; S.cycles.use_denoising = True
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=2, use_clear=True); a = np.zeros(RES * RES * 4, 'f'); im.pixels.foreach_get(a); np.save('/tmp/claude-0/s/642977501067/scratchpad/lm.npy', a.reshape(RES, RES, 4)[..., :3].astype('f2')); a = a.reshape(RES, RES, 4)[::-1, :, :3]
    print('en yüksek', np.percentile(a, [50, 90, 99, 99.9]).round(2), 'süre', round(time.time() - T0), flush=True)
if BAK or 'temizle' in sys.argv:  # lekeleri ada sınırlarını aşmadan süz, gölgeleri aç
    f = np.load('/tmp/claude-0/s/642977501067/scratchpad/lm.npy').astype('f4'); RES = f.shape[0]; idm = np.zeros((RES, RES), 'i4')
    for i, (x, y, w_, h_, fl) in PK.items(): idm[y + 1:y + h_ - 1, x + 1:x + w_ - 1] = i + 1
    g = np.log(np.maximum(f, 0) + .03)
    for stp, sg in ((1, .75), (2, .5), (4, .36), (1, .3)):
        lum = g.mean(2); num = g.copy(); den = np.ones((RES, RES), 'f4')
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                if not (dx or dy): continue
                r = (dy * stp, dx * stp); same = np.roll(idm, r, (0, 1)) == idm; w = np.where(same, np.exp(-((np.roll(lum, r, (0, 1)) - lum) / sg) ** 2 - (dx * dx + dy * dy) / 5), 0).astype('f4'); num += np.roll(g, r, (0, 1)) * w[..., None]; den += w
        g = num / den[..., None]
    f = np.maximum(np.exp(g) - .03, 0); f = 1.3 * f ** .7
    hole_ = idm == 0  # aralıkları komşudan doldur
    for _ in range(2):
        for r in ((0, 1), (0, -1), (1, 0), (-1, 0)): q = np.roll(f, r, (0, 1)); m_ = hole_ & ~np.roll(hole_, r, (0, 1)); f[m_] = q[m_]; hole_ = hole_ & ~m_
    Image.fromarray((np.clip(f[::-1] / 3, 0, 1) ** (1 / 2.2) * 255).round().astype('u1')).save(GD + '/isik.jpg', quality=90, subsampling=0); print('ışık KB', os.path.getsize(GD + '/isik.jpg') // 1024, 'süre', round(time.time() - T0))
