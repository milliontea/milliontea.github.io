# Kaplamalar: 512'lik katmanlar tek görüntüde alt alta -> game/doku.webp   (hepsi kodla çizilir)
import numpy as np, math, random, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
from fontTools.merge import Merger
S = 512; HERE = os.path.dirname(os.path.abspath(__file__)); FD = '/tmp/f/node_modules/@fontsource/'; R = random.Random(5); RN = np.random.RandomState(5); L = []
hx = lambda h: np.array([h >> 16 & 255, h >> 8 & 255, h & 255], float); css = lambda h: tuple(int(v) for v in hx(h))
def noise(beta=1.6, seed=0, ax=1, ay=1):  # döşenebilir gürültü 0..1
    r = np.random.RandomState(seed); f = np.fft.fft2(r.randn(S, S)); y = np.fft.fftfreq(S)[:, None] * ay; x = np.fft.fftfreq(S)[None] * ax; k = np.sqrt(x * x + y * y); k[0, 0] = 1; a = np.real(np.fft.ifft2(f / k ** beta)); a -= a.min(); return a / a.max()
def out(a): L.append(np.clip(a, 0, 255).astype('u1')[..., :3])
g3 = lambda a: np.repeat(a[..., None], 3, 2)
def blocks(rows, cols, gap, off, jitter, seed, c0, c1, mortar, colf=None):  # taş/tuğla örgü, yükseklikli kenar
    r = np.random.RandomState(seed); im = np.ones((S, S, 3)) * hx(mortar); h = S / rows; yy, xx = np.mgrid[0:S, 0:S].astype(float); wob = (noise(2.2, seed + 1) - .5) * jitter
    row = np.floor((yy + wob * 1.5) % S / h).astype(int) % rows; w = S / cols; X = (xx + wob * 2 + (row % 2) * off * w) % S; col = np.floor(X / w).astype(int) % cols; fy = ((yy + wob * 1.5) % S) % h; fx = X % w; e = np.minimum(np.minimum(fx, w - fx), np.minimum(fy, h - fy)); t = r.rand(rows, cols)[row, col]
    c = hx(c0) + (hx(c1) - hx(c0)) * t[..., None]; m = np.clip((e - gap) / 2.5, 0, 1)[..., None]; sh = .86 + .14 * np.clip((e - gap) / (h * .28), 0, 1)[..., None]; n = .9 + .2 * g3(noise(1.1, seed + 2)); return im * (1 - m) * n + c * sh * n * m
n1, n2 = noise(1.9, 1), noise(1.2, 2)
out(np.ones((S, S, 3)) * 255)                                                                     # 0 düz
out(g3(222 + 34 * n2 - 38 * np.clip(noise(2.1, 3) - .58, 0, 1) * 2.2))                                              # 1 sıva
br = blocks(20, 9, 2, .5, 1.5, 7, 0xb5583c, 0xcf7a50, 0xd9cbb2); st = blocks(5, 5, 2.4, .5, 1.5, 9, 0xe6dabf, 0xcbbd9f, 0xb9ab90); band = (np.arange(S) // (S / 20)).astype(int) % 5 >= 3
out(np.where(band[:, None, None], blocks(10, 5, 2, .5, 1.5, 9, 0xe9ddc3, 0xd2c4a6, 0xb9ab90), br))                                       # 2 almaşık (tuğla + taş)
out(blocks(12, 8, 2.6, .5, 7, 21, 0x9a9890, 0xc4bfb2, 0x6f6a60))                                            # 3 parke taşı
def planks(n, seed, c0, c1):
    r = np.random.RandomState(seed); xx = np.tile(np.arange(S), (S, 1)); w = S / n; i = (xx // w).astype(int); t = r.rand(n)[i]; f = xx % w; gr = np.empty((S, S)); b = noise(1.5, seed, 9, 1)
    for k in range(n): m = i == k; gr[m] = np.roll(b, r.randint(S), 0)[m]
    return (hx(c0) + (hx(c1) - hx(c0)) * t[..., None]) * (.72 + .5 * g3(gr)) * np.clip(np.minimum(f, w - f) / 3, .35, 1)[..., None]
out(planks(6, 31, 0xe2e2e2, 0xffffff))                                                            # 4 ahşap (boyanır)
yy, xx = np.mgrid[0:S, 0:S].astype(float); u = (xx % 64) / 64; v = ((yy + 0) % 85.34) / 85.34; tl = RN.rand(6, 8)[(yy // 85.34).astype(int) % 6, (xx // 64).astype(int)]
out((hx(0xb0502f) + (hx(0xd98455) - hx(0xb0502f)) * tl[..., None]) * g3(.45 + .6 * np.sin(np.pi * u) ** .6) * g3(.62 + .4 * np.clip(v * 5, 0, 1)) * g3(.88 + .24 * n2))                  # 5 kiremit
out(blocks(6, 4, 2, .5, 1.2, 41, 0xefe5cf, 0xd6c8a9, 0xb3a68b))                                             # 6 kesme taş
s = (np.floor(xx / 64) % 2 == 0); out(np.dstack([235 + 20 * n2, np.where(s, 255, 0), np.zeros((S, S))]))                             # 7 çizgili tente: R gölge, G boya maskesi
def draw(fn, bg, k=2): im = Image.new('RGB', (S * k, S * k), css(bg)); fn(ImageDraw.Draw(im), S * k, im); out(np.asarray(im.resize((S, S), Image.LANCZOS)).astype(float))
def iznik(D, W, im):  # 8 çini
    q = W // 4
    for i in range(4):
        for j in range(4):
            cx, cy = i * q + q / 2, j * q + q / 2
            for a in range(8):
                t = a * math.pi / 4; r1 = q * (.36 if a % 2 else .44); x, y = cx + math.cos(t) * r1 * .62, cy + math.sin(t) * r1 * .62; p = [(cx + math.cos(t + s) * r, cy + math.sin(t + s) * r) for s, r in ((0, q * .1), (.28, r1 * .7), (0, r1), (-.28, r1 * .7))]; D.polygon(p, fill=css(0x1f4fa8 if a % 2 else 0x1a9aa8))
            D.ellipse([cx - q * .1, cy - q * .1, cx + q * .1, cy + q * .1], fill=css(0xc8321f)); D.ellipse([cx - q * .04, cy - q * .04, cx + q * .04, cy + q * .04], fill=css(0xf4f1e8))
            for sx in (0, 1):
                for sy in (0, 1): X, Y = (i + sx) * q, (j + sy) * q; D.ellipse([X - q * .16, Y - q * .16, X + q * .16, Y + q * .16], fill=css(0x1f4fa8)); D.ellipse([X - q * .09, Y - q * .09, X + q * .09, Y + q * .09], fill=css(0x54c0c4))
    for i in range(5): D.line([i * q, 0, i * q, W], fill=css(0xc9cdc4), width=3); D.line([0, i * q, W, i * q], fill=css(0xc9cdc4), width=3)
draw(iznik, 0xf4f1e8)
def glass(D, W, im):  # 9 pencere camı ve perde
    for y in range(W): t = y / W; D.line([0, y, W, y], fill=tuple(int(a + (b - a) * t) for a, b in zip((118, 150, 172), (38, 52, 64))))
    for sx in (0, 1):
        for i in range(9): x = (i * .026 if not sx else 1 - i * .026) * W; w = .028 * W; D.polygon([(x - w / 2, 0), (x + w / 2, 0), (x + w / 2 - (sx * 2 - 1) * -0.0 * W, W), (x - w / 2, W)], fill=(232 - (i % 2) * 26,) * 2 + (214 - (i % 2) * 26,))
    D.polygon([(W * .3, 0), (W * .46, 0), (W * .2, W * .62), (W * .04, W * .62)], fill=(170, 196, 210)) if 0 else None
    for x in (.5,): D.rectangle([W * x - 14, 0, W * x + 14, W], fill=(238, 232, 218))
    D.rectangle([0, W * .32 - 12, W, W * .32 + 12], fill=(238, 232, 218))
draw(glass, 0x2a3a46)
out(g3(170 + 85 * (.5 + .5 * np.sin(yy / S * 2 * np.pi * 16)) ** .7) * g3(.92 + .12 * n2))                                 # 10 kepenk
def kilim(cols, seed):
    def f(D, W, im):
        r = random.Random(seed); y = 0; c = [css(x) for x in cols]; k = 0
        for h in (.05, .1, .04, .2, .04, .14, .04, .2, .04, .1, .05):
            D.rectangle([0, y * W, W, (y + h) * W], fill=c[k % len(c)]); n = r.choice((6, 8, 10)); fg = c[(k + 2) % len(c)]; f2 = c[(k + 3) % len(c)]
            if h > .05:
                for i in range(n): x = (i + .5) / n * W; w = W / n * .46; cy = (y + h / 2) * W; hh = h * W * .42; [D.polygon([(x - w * q, cy), (x - w * q * .5, cy - hh * q * .5), (x, cy - hh * q), (x + w * q * .5, cy - hh * q * .5), (x + w * q, cy), (x, cy + hh * q)], fill=cc) for q, cc in ((1, fg), (.62, f2), (.3, c[(k + 1) % len(c)]))]
            y += h; k += 1
        D.rectangle([0, 0, W * .035, W], fill=c[0]); D.rectangle([W * .965, 0, W, W], fill=c[0])
    return f
draw(kilim([0x9c1f22, 0xe8dcc0, 0x1f3f6e, 0xd98a2b, 0x2f5d50], 3), 0); draw(kilim([0x1f3f6e, 0xd9a441, 0x8c2430, 0xefe6d2, 0x3f7f86], 8), 0)                    # 11 12
def shelf(item, rows=5, wood=0x7a4a28, back=0x3a2416):
    def f(D, W, im):
        D.rectangle([0, 0, W, W], fill=css(back)); h = W / rows
        for r in range(rows): x = W * .015; base = (r + 1) * h - h * .1; [None for _ in ()]; y = base
        for r in range(rows):
            base = (r + 1) * h - h * .1; x = W * .01
            while x < W * .97: x += item(D, x, base, h, W) + W * .004
            D.rectangle([0, base, W, base + h * .1], fill=css(wood)); D.rectangle([0, base + h * .07, W, base + h * .1], fill=tuple(int(v * .6) for v in css(wood)))
    return f
SP = [0xc8391d, 0xe0a21c, 0x8a5a2b, 0x5d7a2c, 0xd96a1a, 0xf0d35a, 0x7a2a1a, 0xa9b04a, 0xe8d8b0]; VIV = [0xd23b2f, 0xf2b632, 0x2f8f6b, 0x2a62b5, 0x8a3f8f, 0xe77a2c, 0xf2ead8, 0x1f8f9c, 0xe58ba0]
def jar(D, x, b, h, W): w = h * .38; c = css(R.choice(SP)); D.rounded_rectangle([x, b - h * .62, x + w, b], 8, fill=(214, 224, 222)); D.rounded_rectangle([x + 5, b - h * .5, x + w - 5, b - 4], 6, fill=c); D.rectangle([x + 3, b - h * .7, x + w - 3, b - h * .6], fill=css(0xb98a4a)); D.rectangle([x + w * .2, b - h * .36, x + w * .8, b - h * .18], fill=(246, 240, 224)); D.line([x + w * .16, b - h * .5, x + w * .16, b - 8], fill=(255, 255, 255), width=4); return w
def roll(D, x, b, h, W):
    w = h * R.uniform(.2, .3); c = css(R.choice(VIV)); D.rounded_rectangle([x, b - h * .8, x + w, b], 7, fill=c); D.rectangle([x + w * .7, b - h * .78, x + w - 2, b], fill=tuple(int(v * .7) for v in c)); D.rectangle([x + w * .18, b - h * .78, x + w * .3, b], fill=tuple(min(255, int(v * 1.25)) for v in c))
    if R.random() < .4: [D.ellipse([x + w * .4, b - h * (.7 - i * .15), x + w * .62, b - h * (.7 - i * .15) + w * .22], fill=(250, 240, 220)) for i in range(5)]
    return w
def pot(D, x, b, h, W):
    k = R.choice('abc'); c = css(R.choice([0xc9713a, 0xd98a4a, 0xb5602f, 0xe0b25a])); hi = tuple(min(255, int(v * 1.35)) for v in c); w = h * .5
    if k == 'a': D.ellipse([x, b - h * .5, x + w, b], fill=c); D.rectangle([x + w * .34, b - h * .68, x + w * .66, b - h * .4], fill=c); D.ellipse([x + w * .15, b - h * .42, x + w * .4, b - h * .2], fill=hi)
    elif k == 'b': D.ellipse([x, b - h * .52, x + w, b - 2], fill=c); D.ellipse([x + w * .12, b - h * .46, x + w * .88, b - h * .07], outline=hi, width=5); D.ellipse([x + w * .34, b - h * .34, x + w * .66, b - h * .18], fill=hi)
    else: D.polygon([(x + w * .1, b - h * .4), (x + w * .75, b - h * .4), (x + w * .66, b), (x + w * .18, b)], fill=c); D.rectangle([x + w * .72, b - h * .38, x + w, b - h * .33], fill=css(0x6b4a2e)); D.line([x + w * .25, b - h * .36, x + w * .28, b - 5], fill=hi, width=7)
    return w
def pack(D, x, b, h, W): w = h * R.uniform(.35, .6); c = css(R.choice(VIV)); hh = h * R.uniform(.5, .75); D.rectangle([x, b - hh, x + w, b], fill=c); D.rectangle([x + w * .12, b - hh * .72, x + w * .88, b - hh * .3], fill=(250, 244, 228)); D.rectangle([x + w * .25, b - hh * .58, x + w * .75, b - hh * .46], fill=tuple(int(v * .7) for v in c)); return w
def tin(D, x, b, h, W): w = h * .46; c = css(R.choice([0xa3201d, 0x1f5f3c, 0xc99a2e])); D.rectangle([x, b - h * .66, x + w, b], fill=c); D.rectangle([x, b - h * .72, x + w, b - h * .62], fill=tuple(int(v * .7) for v in c)); D.ellipse([x + w * .16, b - h * .5, x + w * .84, b - h * .16], fill=(244, 232, 200)); D.polygon([(x + w * .38, b - h * .42), (x + w * .62, b - h * .42), (x + w * .55, b - h * .33), (x + w * .6, b - h * .23), (x + w * .4, b - h * .23), (x + w * .45, b - h * .33)], fill=css(0xb0401a)); return w
for it, a in ((jar, {}), (roll, {'rows': 4, 'wood': 0xa8784a, 'back': 0x4a3524}), (pot, {'back': 0x2f2018}), (pack, {'wood': 0xe8dcc4, 'back': 0x6a5a4a})): draw(shelf(it, **a), 0)          # 13 baharat 14 kumaş 15 bakır 16 paket
def door(D, W, im):  # 17 kapı (boyanır)
    D.rectangle([0, 0, W, W], fill=(205,) * 3)
    for s in (0, 1):
        x = s * W / 2
        for a, b in ((.05, .28), (.33, .62), (.67, .95)): D.rectangle([x + W * .06, a * W, x + W * .44, b * W], fill=(150,) * 3); D.rectangle([x + W * .075, a * W + 14, x + W * .44, b * W], fill=(238,) * 3); D.rectangle([x + W * .11, a * W + 40, x + W * .39, b * W - 34], fill=(190,) * 3)
    D.rectangle([W / 2 - 5, 0, W / 2 + 5, W], fill=(80,) * 3); D.ellipse([W * .52, W * .46, W * .56, W * .5], fill=(110,) * 3)
draw(door, 0)
def karo(D, W, im):  # 18 dükkân zemini
    q = W // 8
    for i in range(8):
        for j in range(8): D.rectangle([i * q + 2, j * q + 2, (i + 1) * q - 2, (j + 1) * q - 2], fill=css(0xd8c8a8 if (i + j) % 2 else 0x9c5a40))
draw(karo, 0x6b5a48); out(g3(216 + 30 * noise(1.0, 77) + 12 * np.sin(xx / S * 2 * np.pi * 64) * .5))                                    # 19 branda
draw(shelf(tin, rows=5, wood=0xc9a05a, back=0x5a1f18), 0)                                                  # 20 çay kutuları
# --- tabelalar: 3 katman, her birinde 8 şerit ---
os.makedirs('/tmp/f/ttf', exist_ok=True)
def font(n, w, size):
    p = f'/tmp/f/ttf/{n}{w}.ttf'
    if not os.path.exists(p):
        q = []
        for s in ('latin', 'latin-ext'): t = TTFont(f'{FD}{n}/files/{n}-{s}-{w}-normal.woff2'); t.flavor = None; r = f'/tmp/f/ttf/{n}{w}{s}.ttf'; t.save(r); q.append(r)
        return [ImageFont.truetype(a, size) for a in q]
def text(im, x, y, tx, n, w, size, fill, sh=None):
    f = font(n, w, size); asc = f[0].getmetrics()[0]; lat = set(range(32, 256)) | {0x131}; parts = [(c, f[0] if ord(c) in lat else f[1]) for c in tx]; W = sum(g.getlength(c) for c, g in parts); D = ImageDraw.Draw(im); X = x - W / 2
    for c, g in parts: (D.text((X + 4, y + 5), c, font=g, fill=sh, anchor='ls') if sh else None); D.text((X, y), c, font=g, fill=fill, anchor='ls'); X += g.getlength(c)
    return W
NAMES = ['Bir Milyon Çay', 'Şifa Baharat', 'Renk Kumaş', 'Bakırcı Usta', 'Bal Lokum', 'Düğüm Halı', 'Işıl Avize', 'Hasır Dünyası', 'Çıtır Kuruyemiş', 'Mis Baharat', 'İpek Yolu', 'Tıngır Bakır', 'Mini Oyuncak', 'Köpük Sabun', 'Nazar Hediyelik', 'Cicim Kilim', 'Fındık Fıstık', 'Pul Biber', 'Ütü Terzi', 'Tencere Tava', 'Ağız Tadı', 'Pabuç Dünyası', 'Fener Lamba', 'Sepetçi Baba']
ST = [(0x8c1d1a, 0xffe2a0, 'lobster', 400), (0xf2ead6, 0x8c2a1a, 'bitter', 800), (0x1f4a86, 0xffffff, 'baloo-2', 800), (0x2c1c14, 0xe8a860, 'lobster', 400), (0xf3c33a, 0x5a1a10, 'baloo-2', 800), (0x2f5d50, 0xf4e6c0, 'bitter', 800), (0x23203a, 0xffd66a, 'lobster', 400), (0xe2cfa0, 0x4a2f18, 'oswald', 700)]
for k in range(3):
    im = Image.new('RGB', (S * 2, S * 2)); D = ImageDraw.Draw(im)
    for i in range(8):
        n = NAMES[k * 8 + i]; bg, fg, fn, w = ST[(i + k * 3) % 8] if (k or i) else ST[0]; y = i * 128; D.rectangle([0, y, 1024, y + 128], fill=css(bg)); D.rounded_rectangle([8, y + 8, 1015, y + 119], 12, outline=css(fg), width=4); text(im, 512, y + 92, n if fn != 'oswald' else n.replace('i', 'İ').upper(), fn, w, 84 if fn != 'oswald' else 74, css(fg), tuple(int(v * .55) for v in css(bg)))
        for s in (0, 1): D.regular_polygon((80 + s * 864, y + 64, 20), 4, fill=css(fg))
    out(np.asarray(im.resize((S, S), Image.LANCZOS)).astype(float))
A = np.concatenate(L, 0); Image.fromarray(A).save(HERE + '/../game/doku.webp', quality=88, method=6); print('katman', len(L), os.path.getsize(HERE + '/../game/doku.webp') // 1024, 'KB')
W = Image.new('RGB', (256 * 8, 256 * 3)); [W.paste(Image.fromarray(a).resize((256, 256)), (i % 8 * 256, i // 8 * 256)) for i, a in enumerate(L)]; W.save('/tmp/claude-0/s/642977501067/scratchpad/doku.png')
