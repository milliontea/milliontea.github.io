# İnsanlar: gövde, yüz, el, kıyafet, saç. Şekiller uzaklık alanıyla yoğrulur, Blender'da sadeleşir, iskelete bağlanır.
# Koordinat: x yana (sağ el x<0), y yukarı, z öne. Çalıştır: insan.py [resim]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *; from mathutils.bvhtree import BVHTree; from skimage.measure import marching_cubes
import time; T0 = time.time(); reset(32); F = np.float32
A = lambda *v: np.array(v, F)
# ---- uzaklık alanı araçları ----
def L_(v): return np.sqrt((v * v).sum(-1))
def ell(p, c, r): r = A(*r); q = (p - A(*c)) / r; k = L_(q); return k * (k - 1) / np.maximum(L_(q / r), 1e-6)
def cap(p, a, b, ra, rb=None):
    a, b = A(*a), A(*b); rb = ra if rb is None else rb; d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return L_(p - a - t[:, None] * d) - (ra + (rb - ra) * t)
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * h * k / 6
def smax(a, b, k): return -smin(-a, -b, k)
def rbox(p, c, s, r): q = np.abs(p - A(*c)) - A(*s) + r; return L_(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def yol(p, pts, rs):  # kırık çizgi boyunca kalınlığı değişen tüp
    d = None
    for i in range(len(pts) - 1): e = cap(p, pts[i], pts[i + 1], rs[i], rs[i + 1]); d = e if d is None else smin(d, e, .006)
    return d
mir = lambda p: np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], 1)
# ---- iskelet ----
C = A(0, 1.605, .005); SH = A(.178, 1.345, -.012); AD = A(math.sin(.66), -math.cos(.66), 0); EL = SH + .265 * AD; WR = SH + .505 * AD; KN = WR + .088 * AD; HP = A(.09, .9, 0); KE = A(.095, .49, .008); AN = A(.1, .088, -.02); TO = A(.1, .03, .085); EY = A(.041, 1.612, .088)
HN = np.cross(A(0, 0, 1), AD)  # avuç içi yönü (gövdeye bakar)
J = {'kalca': (0, .93, 0), 'bel': (0, 1.02, 0), 'gogus': (0, 1.16, -.005), 'bas': (0, 1.455, -.01), 'kapak': (0, EY[1], EY[2]), 'omuz': SH, 'dirsek': EL, 'bilek': WR, 'parmak': KN, 'but': HP, 'diz': KE, 'ayak': AN, 'uc': TO}
B = ['kalca', 'bel', 'gogus', 'bas', 'kapak'] + [n + s for s in 'SL' for n in ('omuz', 'dirsek', 'bilek', 'parmak', 'but', 'diz', 'ayak', 'uc')]  # S: x<0 (sağ), L: x>0
BI = {n: i for i, n in enumerate(B)}
SABIT, TEN, GOM, KOL, PAN, AYK, SAC, YEL, SAP, ESY = range(10)
# ---- gövde ölçüleri ----
class M: omz = .15; gog = (.162, .15, .1); bel = (.142, .13, .1); kal = (.146, .1, .104); boy = .05; kr = (.05, .041, .038); but = (.082, .06, .054); jaw = 1.; bus = 0
class K: omz = .125; gog = (.14, .145, .088); bel = (.112, .13, .083); kal = (.152, .105, .108); boy = .039; kr = (.041, .034, .031); but = (.082, .054, .046); jaw = .9; bus = 1
def kafa0(p, g):  # burunsuz, kulaksız temiz kafa
    q = mir(p - C); d = ell(q, (0, .032, -.012), (.107, .115, .121)); d = smin(d, ell(q, (0, -.058, .024), (.077 * g.jaw, .078, .083)), .07); d = smin(d, ell(q, (.05, -.026, .066), (.04, .036, .036)), .035); return smin(d, ell(q, (0, -.119, .073), (.032 * g.jaw, .021, .024)), .04)
def kafa(p, g):
    q = mir(p - C); d = kafa0(p, g); d = smin(d, cap(q, (.012, .036, .104), (.066, .034, .082), .014), .025); d = smax(d, -ell(q, (.041, .006, .124), (.031, .021, .03)), .018)
    n = cap(q, (0, .018, .108 - .003 * g.bus), (0, -.024 + .003 * g.bus, .131 - .008 * g.bus), .0095 - .002 * g.bus, .0165 - .0045 * g.bus); n = smin(n, ell(q, (.013, -.031, .12), (.0105, .0095, .012)), .008); d = smin(d, n, .016); d = smax(d, -ell(q, (.0075, -.041, .124), (.0045, .004, .007)), .004)
    d = smax(d, -yol(q, [(0, -.0675, .118), (.016, -.066, .112), (.031, -.0595, .098)], [.0028, .0028, .0022]), .006); d = smin(d, ell(q, (0, -.088, .094), (.02, .008, .012)), .02)
    e = ell(q, (.11, -.004, -.012), (.013, .034, .023)); e = smax(e, -ell(q, (.121, .002, -.008), (.009, .022, .013)), .006); d = smin(d, e, .01)
    y = cap(p, (0, 1.36, -.02), (0, 1.52, -.012), g.boy * 1.08, g.boy); return smin(d, y, .035)
def agiz(p, g): q = mir(p - C); f = 1 + .35 * g.bus; return np.minimum(smin(ell(q, (.009, -.0605, .1085), (.013, .0042 * f, .0075)), cap(q, (.012, -.0615, .1065), (.029, -.0585, .0965), .0035 * f, .0014), .006), smin(ell(q, (0, -.0705, .108), (.017, .0052 * f, .0078)), cap(q, (.01, -.0705, .105), (.0285, -.0605, .096), .0036, .0014), .006))
def kol_t(p): q = mir(p) - SH; s = q @ AD; r = q - s[:, None] * AD; return s, r
def kol_sdf(p, g, pay=0): q = mir(p); d = smin(cap(q, SH, EL, g.kr[0], g.kr[1]), cap(q, EL, WR, g.kr[1], g.kr[2] * .86), .02); return d - pay
def govde0(p, g):
    q = mir(p); d = ell(q, (0, 1.235, -.006), g.gog); d = smin(d, ell(q, (0, 1.06, .004), g.bel), .09); d = smin(d, ell(q, (0, .945, 0), g.kal), .09); d = smin(d, cap(q, (0, 1.352, -.016), (g.omz, 1.343, -.012), .052, .047), .06)
    if g.bus: d = smin(d, ell(q, (.058, 1.225, .062), (.05, .05, .042)), .035)
    return d
def kiris(p, a, f, k, w): return 1.7 * a * np.sin(f * (p @ A(*k)) + 2.2 * np.sin(p[:, 0] * 23 + p[:, 2] * 17) + 1.3 * np.sin(p[:, 1] * 31)) * w
def gomlek(p, g):
    s, r = kol_t(p); q = mir(p); t = govde0(p, g); k = cap(q, SH - .01 * AD, EL + .02 * AD, g.kr[0] + .007, g.kr[1] + .009); d = smin(t - .004, k, .045)
    w = ss(.14, .24, s) * ss(.33, .25, s); d = d - kiris(p, .0032, 105, (.64, -.77, .35), w * ss(.02, -.02, k - t))  # dirsek kırışığı
    d = d - kiris(p, .0026, 62, (.5, .8, .3), ss(1.12, 1.0, p[:, 1]) * ss(.93, .98, p[:, 1])) - kiris(q, .0022, 60, (.8, -.6, 0), ss(.09, .15, q[:, 0]) * ss(1.2, 1.3, q[:, 1]))
    d = smax(d, .925 - p[:, 1], .008); d = smax(d, s - .275, .004); return smax(d, -cap(p, (0, 1.4, -.012), (0, 1.55, .02), g.boy + .008, g.boy + .03), .006)
def yaka(p, g):  # gömlek yakası: önü açık, uçlu
    a = np.arctan2(p[:, 0], p[:, 2] + .014); R = np.hypot(p[:, 0], p[:, 2] + .014); y = p[:, 1] - 1.4 + .022 * np.cos(a); ust = np.abs(R - (g.boy + .011 + .10 * np.maximum(.03 - y, 0))) - .0035; uc = np.abs(a); h = np.maximum(y - .034, -y - .012 - .03 * ss(1.2, .25, uc)); d = smax(ust, h, .004); return smax(d, (.12 - uc) * R + np.maximum(-y, 0) * .55, .003)
def onkol(p, g):  # uzun kol + manşet
    q = mir(p); s, r = kol_t(p); d = cap(q, EL - .03 * AD, WR, g.kr[1] + .009, g.kr[2] + .005); d = d - kiris(p, .003, 100, (.64, -.77, -.4), ss(.24, .28, s) * ss(.42, .3, s) + .6 * ss(.4, .44, s)); m = np.abs(s - .487) - .021; d = smin(smax(d, s - .47, .006), smax(cap(q, EL, WR, g.kr[2] + .006), m, .005), .003); return smax(d, .262 - s, .004)
def sivali(p, g): q = mir(p); s, r = kol_t(p); d = cap(q, EL - .05 * AD, WR, g.kr[1] + .012, g.kr[2] + .012); return smax(d - kiris(p, .0018, 160, (.64, -.77, .2), 1), np.abs(s - .268) - .024, .009)
def ciplak(p, g): q = mir(p); s, r = kol_t(p); d = smin(cap(q, EL, EL + .1 * AD, g.kr[1] * .97, g.kr[1] * .95), cap(q, EL + .08 * AD, WR, g.kr[1] * .95, g.kr[2] * .66), .03); return smax(d, .26 - s, .003)
def el(p, g):
    q = mir(p) - WR; u, n, z = q @ AD, q @ HN, q[:, 2]; o = np.stack([u, n, z], 1) / (1.08 if not g.bus else .95); w = g.kr[2] * .66
    d = smin(cap(o, (-.04, 0, 0), (.012, 0, 0), w, w * .92), rbox(o, (.052, 0, 0), (.04, .0145, .04), .0135), .03)
    for zf, ln, st in ((.029, .064, .084), (.0098, .073, .088), (-.0098, .068, .086), (-.028, .052, .08)): f = smin(cap(o, (st, 0, zf), (st + ln * .5, .006, zf * 1.04), .0106, .0098), cap(o, (st + ln * .5, .006, zf * 1.04), (st + ln, .021, zf * 1.02), .0098, .0082), .004); d = smin(d, f, .0065)
    return smin(d, smin(cap(o, (.018, .004, .03), (.048, .012, .056), .0145, .012), cap(o, (.048, .012, .056), (.078, .018, .06), .012, .0092), .006), .014)
def bacak(p, g, pay=.006):
    q = mir(p); x = p[:, 0]; d = smin(cap(q, HP + A(0, -.01, 0), KE, g.but[0], g.but[1]), cap(q, KE, AN + A(0, 0, -.002), g.but[1], g.but[2]), .03) - pay; return d
def pantolon(p, g):
    q = mir(p); sol, sag = bacak(p, g), bacak(p * A(-1, 1, 1), g); d = bacak(p, g); d = np.where(q[:, 0] < .06, smin(smin(cap(p, HP, KE, g.but[0], g.but[1]), cap(p, HP * A(-1, 1, 1), KE * A(-1, 1, 1), g.but[0], g.but[1]), .02) - .006, d, .002), d); kl = smin(ell(q, (0, .935, 0), (g.kal[0] + .004, .085, g.kal[2] + .004)), cap(q, (.05, .9, -.045), (.052, .87, -.045), .062), .04); d = smin(d, kl, .045)
    d = d - kiris(p, .0035, 95, (.12, 1, .25), ss(.17, .1, p[:, 1]) + .7 * ss(.56, .5, p[:, 1]) * ss(.4, .46, p[:, 1])) - kiris(p, .003, 70, (.7, .8, .2), ss(.8, .86, p[:, 1]) * ss(.93, .88, p[:, 1]) * ss(0, .04, p[:, 2])); d = smax(d, p[:, 1] - .972, .006)
    fl = np.maximum(np.abs(q[:, 0] - .0) - .003, 0); return smax(d, .062 - p[:, 1], .005)
def kemer(p, g): return smax(np.abs(smin(ell(mir(p), (0, .935, 0), (g.kal[0] + .004, .085, g.kal[2] + .004)), govde0(p, g), .02) - .008) - .005, np.abs(p[:, 1] - .955) - .0165, .003)
def ayakkabi(p, g):
    q = mir(p) - A(AN[0], 0, 0); d = smin(ell(q, (0, .042, .075), (.045, .036, .085)), ell(q, (0, .062, -.012), (.041, .05, .055)), .045); d = smin(d, cap(q, (0, .06, -.015), (0, .105, -.018), .037, .036), .02); d = smax(d, .016 - q[:, 1], .004); return smax(d, q[:, 1] - .105, .005) - .0012 * np.sin(q[:, 2] * 260) * ss(.03, .06, q[:, 2]) * ss(.1, .07, q[:, 2]) * ss(.045, .06, q[:, 1])
def taban(p, g): q = mir(p) - A(AN[0], 0, 0); d = smin(smax(ell(q, (0, .02, .075), (.05, .09, .092)), np.abs(q[:, 1] - .0105) - .0105, .004), smax(ell(q, (0, .02, -.012), (.044, .09, .06)), np.abs(q[:, 1] - .0105) - .0105, .004), .02); return d
def bot_ust(p, g): return ayakkabi(p, g)
def etek_y(p): return np.interp(p[:, 1], [.3, .6, .85, .96], [.245, .205, .165, .125]).astype(F)
def etek(p, g):
    a = np.arctan2(p[:, 0], p[:, 2]); y = p[:, 1]; R = np.hypot(p[:, 0], p[:, 2] * 1.22); dr = ss(.9, .35, y); r = etek_y(p) + (.013 * np.sin(a * 9 + .6 * np.sin(y * 9)) + .006 * np.sin(a * 17)) * dr; return smax(np.abs(R - r + .012) - .012, np.abs(y - .64) - .335, .006) * .85
def baldir(p, g): q = mir(p); d = smin(cap(q, KE + A(0, .05, 0), KE + A(0, -.1, -.012), .05, .05), cap(q, KE + A(0, -.1, -.012), AN, .05, .031), .03); return smax(d, p[:, 1] - .5, .004)
# ---- üst kıyafet ----
def yelek(p, g):
    q = mir(p); t = govde0(p, g); d = np.abs(t - .0095) - .005; y = p[:, 1]; d = smax(d, .935 - .03 * ss(.06, .0, q[:, 0]) * ss(0, .03, p[:, 2]) - y, .004); d = smax(d, -(L_((q - (SH + A(.028, -.03, .004))) / A(1, 1.35, 1.15)) - .083), .006); v = (1.1 - y) + np.abs(p[:, 0]) * 2.7; d = smax(d, np.where(p[:, 2] > 0, -v * .34, -1), .004); return smax(d, -cap(p, (0, 1.405, -.02), (0, 1.6, .03), g.boy + .018, g.boy + .05), .005)
def onluk(p, g):  # belden bağlı önlük
    a = np.abs(np.arctan2(p[:, 0], p[:, 2])); y = p[:, 1]; R = np.hypot(p[:, 0], p[:, 2] * 1.18); r = np.interp(y, [.5, .75, .9, 1.], [.232, .205, .182, .166]).astype(F) + .007 * np.sin(a * 7 + 1.2) * ss(.9, .55, y); d = np.abs(R - r) - .0045; return smax(smax(d, np.abs(y - .755) - .235, .004), (a - 2.05) * .16, .004) * .85
def cep(p, g): r = np.interp(p[:, 1], [.5, .75, .9], [.232, .205, .182]).astype(F); R = np.hypot(p[:, 0], p[:, 2] * 1.18); return smax(np.abs(R - r - .006) - .004, rbox(p, (0, .77, .17), (.085, .052, .2), .012), .003) * .85
# ---- saç, şapka ----
def tel(q, a, f): return a * np.sin(f * q[:, 0] + 3 * np.sin(q[:, 2] * 19 + q[:, 1] * 9) + 1.5 * np.sin(q[:, 1] * 40))
def sinir(q, on, sak, ens): return np.interp(q[:, 2], [-.09, -.03, .012, .03, .06, .1], [ens, ens * .6 - .02, sak, sak + .03, on - .02, on]).astype(F) - q[:, 1]
def kisa(p, g=M): q = p - C; d = kafa0(p, M) - .014 - tel(q, .0032, 115) - .004 * np.sin(q[:, 2] * 45); t = smin(ell(q, (.018, .115, .062), (.082, .034, .056)), ell(q, (-.03, .12, .02), (.08, .034, .08)), .03) - tel(q, .004, 95); d = smin(d, t, .025); return smax(d, sinir(q, .073, -.012, -.088), .012)
def alti(p, g=M): q = p - C; return smax(kisa(p), q[:, 1] - .058 + .1 * q[:, 2], .006)
def gur(p, g=M):  # kıvırcık
    q = p - C; R = np.random.RandomState(4); d = kafa0(p, M) - .01
    for i in range(110):
        z = 1 - (i + .5) / 110 * 1.5; a = i * 2.39996; v = A(math.sqrt(max(0, 1 - z * z)) * math.cos(a), z, math.sqrt(max(0, 1 - z * z)) * math.sin(a)); c = v * A(.118, .13, .13) + A(0, .03, -.01); d = smin(d, L_(q - c) - .0215 - .004 * R.rand(), .009)
    return smax(d, sinir(q, .082, -.01, -.075), .012)
def kel(p, g=M): q = p - C; d = kafa0(p, M) - .012 - tel(q, .0025, 120) - .003 * np.sin(q[:, 1] * 120); d = smax(d, sinir(q, .2, -.02, -.088), .01); return smax(d, q[:, 1] - .052 - .05 * ss(-.02, -.12, q[:, 2]), .012)
def uzun(p, g=K):
    q = p - C; m = mir(q); w = .0042 * np.sin(120 * q[:, 0] + 2.5 * np.sin(q[:, 1] * 16)) + .003 * np.sin(np.arctan2(q[:, 0], q[:, 2]) * 34 + q[:, 1] * 12); d = kafa0(p, M) - .019; d = smin(d, ell(q, (0, -.05, -.075), (.118, .15, .065)), .05); d = smin(d, ell(q, (0, -.17, -.085), (.105, .085, .045)), .04); d = smin(d, cap(m, (.097, .05, .035), (.108, -.13, .0), .026, .017), .03) - w
    return smax(d, -smin(ell(q, (0, -.03, .125), (.083, .108, .1)), ell(q, (0, -.17, .1), (.085, .1, .12)), .03), .014)
def topuz(p, g=K): q = p - C; d = kafa0(p, M) - .014 - tel(q, .0026, 130); d = smax(d, sinir(q, .078, -.005, -.07), .012); b = L_((q - A(0, .075, -.142)) / A(1, .92, .85)) * .92 - .052; b = b - .004 * np.sin(np.arctan2(q[:, 1] - .075, q[:, 0]) * 3 + (np.hypot(q[:, 0], q[:, 1] - .075)) * 190); return smin(d, b, .012)
def ortu(p, g=K):
    q = p - C; a = np.arctan2(q[:, 0], q[:, 2]); d = kafa0(p, M) - .02; d = smin(d, ell(q, (0, .04, -.05), (.122, .118, .1)), .03); d = smin(d, ell(mir(q), (.1, -.005, -.012), (.034, .055, .045)), .03); bo = cap(p, (0, 1.36, -.005), (0, 1.5, -.012), .088, .07); d = smin(d, bo, .05); om = ell(p, (0, 1.325, .0), (.182, .072, .128)); d = smin(d, om, .045)
    d = d - .0045 * np.sin(q[:, 1] * 75 + 2.6 * np.cos(a) + q[:, 0] * 25) * ss(-.09, -.15, q[:, 1]) - .003 * np.sin(q[:, 1] * 50 + q[:, 2] * 60) * ss(.02, -.05, q[:, 2]); d = smax(d, -ell(q, (0, -.022, .13), (.079, .102, .085)), .009); return smax(d, 1.262 + .05 * ss(.0, .16, np.abs(p[:, 0])) - .035 * ss(-.02, .1, p[:, 2]) - p[:, 1], .006)
def kasket(p, g=M): q = p - C; d = ell(q, (0, .094, -.002), (.132, .055, .148)); d = smin(d, ell(q, (0, .105, .05), (.095, .035, .09)), .03); d = smax(d, .062 - .12 * q[:, 2] - q[:, 1] - .03, .008); b = np.abs(ell(q, (0, .078, .105), (.098, .03, .082))) - .0045; b = smax(smax(b, .074 - q[:, 1], .004), .07 - q[:, 2], .004); d = np.minimum(d, b); d = d - .0022 * np.maximum(0, 1 - np.abs(np.sin(np.arctan2(q[:, 0], q[:, 2] + .01) * 4)) * 14) * -1 * ss(.1, .12, q[:, 1]); return d
def takke(p, g=M): q = p - C; R = np.hypot(q[:, 0] / .95, q[:, 2] + .01); d = smax(R - .122 + .1 * np.maximum(q[:, 1] - .06, 0), np.abs(q[:, 1] - .105) - .047, .018); return smin(d, smax(np.abs(R - .125) - .004, np.abs(q[:, 1] - .068) - .011, .003), .004)
# yılbaşı şapkası: başı saran koni sola devrilir, kenarı tüylü, ucu ponponlu
def noel(p, g=M): q = p - C; R = np.hypot(q[:, 0] / .97, q[:, 2] + .008); d = smax(R - .124 + .55 * np.maximum(q[:, 1] - .06, 0), .055 - q[:, 1], .006); d = smax(d, q[:, 1] - .2, .02); d = smin(d, yol(q, [(0, .15, -.01), (.045, .215, -.02), (.115, .205, -.03), (.158, .13, -.035)], [.07, .05, .032, .014]), .03); return d + .002 * np.sin(q[:, 1] * 95 + q[:, 0] * 60) * ss(.09, .13, q[:, 1])
def noelk(p, g=M): q = p - C; R = np.hypot(q[:, 0] / .97, q[:, 2] + .008); d = np.hypot(R - .127, (q[:, 1] - .066) * .8) - .0185; d = np.minimum(d, L_(q - A(.163, .108, -.036)) - .031); return d - .0022 * np.sin(q[:, 0] * 150) * np.sin(q[:, 1] * 170) * np.sin(q[:, 2] * 150)
def biyik(p, g=M): q = mir(p - C); d = yol(q, [(.003, -.05, .122), (.024, -.053, .1175), (.043, -.062, .1), (.052, -.058, .092)], [.0085, .0085, .0052, .0022]); return d - .0011 * np.sin(q[:, 0] * 330 + q[:, 1] * 260)
def sakal(p, g=M): q = p - C; m = mir(q); d = kafa0(p, M) - .0125 - .0022 * np.sin(q[:, 0] * 170 + 2 * np.sin(q[:, 1] * 60)); d = smin(d, ell(q, (0, -.13, .07), (.045, .03, .03)), .02); d = smax(d, q[:, 1] - np.interp(m[:, 0], [0, .03, .05, .085, .12], [-.078, -.074, -.045, -.012, .015]).astype(F), .008); d = smax(d, -.02 - q[:, 2] - .25 * (q[:, 1] + .02), .008); return smin(d, biyik(p), .008)
def gozluk(p, g=M): q = mir(p - C); e = q - A(.042, .006, .121); R = np.hypot(e[:, 0] * .92, e[:, 1] * 1.08); d = np.hypot(R - .029, e[:, 2] + .25 * np.abs(e[:, 0]) * (e[:, 0] > 0)) - .0034; d = np.minimum(d, cap(q, (0, .014, .127), (.014, .012, .123), .0028)); return np.minimum(d, yol(q, [(.071, .012, .112), (.112, .012, .04), (.116, -.002, -.02)], [.0032, .0032, .0032]))
def kas(p, g): q = mir(p - C); return yol(q, [(.017, .046 + .002 * g.bus, .1165), (.04, .053 + .003 * g.bus, .1065), (.065, .043 + .002 * g.bus, .09)], [.0062 - .0022 * g.bus, .0062 - .0024 * g.bus, .0026])
# ---- ağ çıkar, sadeleştir, geri oturt ----
def grad(f, v, e=.0012): return np.stack([f(v + A(*(np.eye(3)[i] * e))) - f(v - A(*(np.eye(3)[i] * e))) for i in range(3)], 1) / (2 * e)
def ag(f, lo, hi, h, n):
    ax = [np.arange(lo[i], hi[i] + h, h, dtype=F) for i in range(3)]; sh = tuple(map(len, ax)); G = np.empty(sh, F); YZ = np.stack(np.meshgrid(ax[1], ax[2], indexing='ij'), -1).reshape(-1, 2).astype(F)
    for i in range(0, sh[0], 8): x = ax[0][i:i + 8]; P_ = np.concatenate([np.repeat(x, len(YZ))[:, None], np.tile(YZ, (len(x), 1))], 1); G[i:i + 8] = f(P_).reshape(len(x), sh[1], sh[2])
    v, t, _, _ = marching_cubes(G, 0, spacing=(h,) * 3); v = v + A(*lo); t = t[:, ::-1]; nrm = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); g0 = grad(f, v[t].mean(1).astype(F))
    if (nrm * g0).sum() < 0: t = t[:, ::-1]
    out = []
    for m in (n if isinstance(n, tuple) else (n,)): out.append(sade(f, v, t, m, h))
    return out
def sade(f, v, t, n, h):
    me = D.meshes.new('a'); me.from_pydata(v.tolist(), [], t.tolist()); o = D.objects.new('a', me); bpy.context.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, n / len(t)); ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); e = ev.to_mesh(); e.calc_loop_triangles()
    V = np.zeros(len(e.vertices) * 3, 'f'); e.vertices.foreach_get('co', V); V = V.reshape(-1, 3); I = np.zeros(len(e.loop_triangles) * 3, 'i'); e.loop_triangles.foreach_get('vertices', I); I = I.reshape(-1, 3); ev.to_mesh_clear(); D.objects.remove(o)
    for _ in range(2): g = grad(f, V); V = V - np.clip(f(V), -h, h)[:, None] * g / np.maximum((g * g).sum(1), .2)[:, None]
    N = grad(f, V); N /= np.maximum(L_(N), 1e-6)[:, None]; return V.astype(F), I, N.astype(F)
def kure(c, r, bant, seg, yon=(0, 0, 1), ez=(1, 1, 1)):  # öne bakan, renk kuşakları keskin küre: bant = [(açı0, açı1, adım, renk)]
    V, I, N, Cc = [], [], [], []
    for a0, a1, st, col in bant:
        b = len(V)
        for i in range(st + 1):
            a = a0 + (a1 - a0) * i / st
            for k in range(seg): w = k / seg * 2 * math.pi; n = A(math.sin(a) * math.cos(w), math.sin(a) * math.sin(w), math.cos(a)); V.append(A(*c) + n * r * A(*ez)); N.append(n); Cc.append(col)
        for i in range(st):
            for k in range(seg): p, q = b + i * seg + k, b + i * seg + (k + 1) % seg; I += [(p, p + seg, q), (q, p + seg, q + seg)]
    return np.array(V, F), np.array(I), np.array(N, F), np.array(Cc, F)
def kapak(s, r, e0, e1, kir):  # üst göz kapağı kabuğu, x ekseni etrafında döner
    V, I, N, Cc = [], [], [], []; nx, ny = 10, 6; c = EY * A(s, 1, 1)
    for col, r2, f0, f1, my in ((None, r, e0, e1, ny), (kir, r + .0012, e0 - .06, e0 + .07, 1)):
        b = len(V)
        for j in range(my + 1):
            for i in range(nx + 1): u = (i / nx * 2 - 1) * 1.2; e = f0 + (f1 - f0) * j / my - (.34 * u * u if j < my else 0); n = A(math.sin(u), math.cos(u) * math.sin(e), math.cos(u) * math.cos(e)); V.append(c + n * r2); N.append(n); Cc.append(col or (.93, .84, .82))
        for j in range(my):
            for i in range(nx): p = b + j * (nx + 1) + i; I += [(p, p + 1, p + nx + 1), (p + 1, p + nx + 2, p + nx + 1)]
    return np.array(V, F), np.array(I), np.array(N, F), np.array(Cc, F)
# ---- kemik ağırlıkları ----
def agirlik(V, tur, g):
    W = np.zeros((len(V), len(B)), F); q = mir(V); y = V[:, 1]; sg = lambda n: np.where(V[:, 0] < 0, BI[n + 'S'], BI[n + 'L']); ix = np.arange(len(V)); s, r = kol_t(V)
    def omurga(m): h = ss(.93, 1.06, y); c = ss(1.06, 1.2, y); W[:, BI['kalca']] += m * (1 - h); W[:, BI['bel']] += m * h * (1 - c); W[:, BI['gogus']] += m * h * c
    def bacakw(m, kat=1): u = ss(.96, .8, y) * kat; d = ss(.55, .43, y); x = ss(-.035, .035, V[:, 0]) if kat == 1 else ss(-.12, .12, V[:, 0]); W[:, BI['kalca']] += m * (1 - u); [W.__setitem__((ix, BI[n + S_]), W[ix, BI[n + S_]] + m * u * w * k) for S_, w in (('S', 1 - x), ('L', x)) for n, k in (('but', 1 - d), ('diz', d))]
    if tur == 'bas': b = ss(1.395, 1.47, y); W[:, BI['bas']] = b; W[:, BI['gogus']] = 1 - b
    elif tur == 'ortu': b = ss(1.36, 1.46, y); W[:, BI['bas']] = b; W[:, BI['gogus']] = 1 - b
    elif tur == 'basta': W[:, BI['bas']] = 1
    elif tur == 'kapak': W[:, BI['kapak']] = 1
    elif tur == 'gomlek': a = ss(-.03, .035, govde0(V, g) - cap(q, SH, EL, g.kr[0], g.kr[1])) * ss(-.05, .06, s); d = ss(.225, .305, s); W[ix, sg('omuz')] = a * (1 - d); W[ix, sg('dirsek')] = a * d; omurga(1 - a)
    elif tur == 'ustluk': omurga(np.ones(len(V), F))
    elif tur == 'kol': d = ss(.225, .305, s); W[ix, sg('omuz')] = 1 - d; W[ix, sg('dirsek')] = d
    elif tur == 'el': w = ss(.485, .52, s); f = ss(.005, .03, s - .505 - .078 * (.95 if g.bus else 1.08)) * (((q - WR)[:, 2] < .047) | (s > .505 + .1)); W[ix, sg('dirsek')] = 1 - w; W[ix, sg('bilek')] = w * (1 - f); W[ix, sg('parmak')] = w * f
    elif tur == 'pantolon': bacakw(1.)
    elif tur == 'etek': bacakw(1., .82)
    elif tur == 'baldir': W[ix, sg('diz')] = 1
    elif tur == 'ayak': t = ss(.06, .1, V[:, 2]); W[ix, sg('ayak')] = 1 - t; W[ix, sg('uc')] = t
    elif tur == 'elde': W[:, BI['bilekL']] = 1
    elif tur == 'elde_s': W[:, BI['bilekS']] = 1
    elif tur == 'gogus': W[:, BI['gogus']] = 1
    return W / W.sum(1, keepdims=True)
BEYAZ, KOYU, PIRINC = (1, 1, 1), (.09, .07, .07), (.8, .58, .25)
def renk(V, c): return np.tile(np.array(c, F), (len(V), 1))
def ten_renk(V, el_=False):  # yanak, burun, kulak pembeliği
    q = mir(V - C); k = np.exp(-((q[:, 0] - .055) ** 2 + (q[:, 1] + .028) ** 2) / .0007) * (q[:, 2] > .04) * .55 + np.exp(-(L_(q - A(0, -.024, .135)) / .02) ** 2) * .5 + (q[:, 0] > .104) * (np.abs(q[:, 1]) < .04) * .5; k = k[:, None]; return np.ones((len(V), 3), F) * (1 - k) + A(1, .74, .68) * k
P = {}  # ad -> [yakın, uzak] = [(V, I, N, renk, bölge, W)]
def ekle(ad, f, g, lo, hi, h, n, bol, tur, col=None, uz=None):
    a, b = ag(lambda p: f(p, g), lo, hi, h, (n, uz or max(24, n // 5)))
    for k, (V, I, N) in enumerate((a, b)): P.setdefault(ad, ([], []))[k].append((V, I, N, col(V) if callable(col) else renk(V, col or BEYAZ), bol, agirlik(V, tur, g)))
def koy(ad, V, I, N, c, bol, tur, g=M, uz=True):
    for k in (0, 1) if uz else (0,): P.setdefault(ad, ([], []))[k].append((V, I, N, c, bol, agirlik(V, tur, g)))
BASL, BASH = (-.14, 1.34, -.14), (.14, 1.76, .16)
def bas(ad, g):
    ekle(ad, kafa, g, BASL, BASH, .0036, 2600, TEN, 'bas', ten_renk, 420); ekle(ad, agiz, g, (-.035, 1.52, .09), (.035, 1.56, .13), .0011, 260, TEN, 'basta', (.86, .5, .47) if not g.bus else (.86, .36, .38), 40); ekle(ad, kas, g, (-.08, 1.62, .08), (.08, 1.665, .14), .0014, 200, SAC, 'basta', None, 40)
    for s in (-1, 1):
        c = EY * A(s, 1, 1); V, I, N, Cc = kure(c, .0262, [(0, .2, 1, (.03, .02, .02)), (.2, .5, 1, (.33, .19, .1)), (.5, .56, 1, (.12, .07, .05)), (.56, 1.7, 5, (.96, .94, .9))], 18); w = agirlik(V, 'basta', g); P[ad][0].append((V, I, N, Cc, SABIT, w)); V, I, N, Cc = kure(c, .0262, [(0, .5, 1, (.12, .07, .05)), (.5, 1.5, 1, (.96, .94, .9))], 7); P[ad][1].append((V, I, N, Cc, SABIT, agirlik(V, 'basta', g)))
        V, I, N, Cc = kure(c + A(.0065, .0085, .0238), .0036, [(0, 1.7, 2, (2, 2, 2))], 7); P[ad][0].append((V, I, N, Cc, SABIT, agirlik(V, 'basta', g)))
        V, I, N, Cc = kapak(s, .0276, .5, 2.2, (.1, .07, .06)); P[ad][0].append((V, I, N, Cc, TEN, agirlik(V, 'kapak', g))); P[ad][1].append((V, I, N, Cc, TEN, agirlik(V, 'kapak', g)))
def dugme(g, yer, of, col): 
    for y in yer:
        z = brentz(lambda z: float(govde0(A(0, y, z)[None], g)[0]) - of); V, I, N, Cc = kure((0, y, z), .0062, [(0, 1.7, 2, col)], 8, ez=(1, 1, .5)); koy_ = agirlik(V, 'ustluk', g); yield V, I, N, Cc, SABIT, koy_
def brentz(f, a=.02, b=.3):
    for _ in range(30): m = (a + b) / 2; a, b = (m, b) if f(m) < 0 else (a, m)
    return a
for ad, g in (('erkek', M), ('kadin', K)):
    bas(ad, g); UL, UH = (-.4, .9, -.16), (.4, 1.42, .17); ekle(ad, gomlek, g, UL, UH, .0062, 1900, GOM, 'gomlek', None, 330); ekle(ad, yaka, g, (-.1, 1.34, -.11), (.1, 1.46, .12), .0024, 420, GOM, 'ustluk', (1.06, 1.06, 1.06), 60); [P[ad][0].append(d) for d in dugme(g, [1.36 - i * .075 for i in range(5)], .0075, (.93, .9, .84))]
    ekle(ad, el, g, (-.66, .78, -.09), (.66, 1.0, .09), .0033, 1500, TEN, 'el', None, 150)
    ekle(ad + 'uzun', onkol, g, (-.56, .9, -.09), (.56, 1.2, .09), .0045, 700, KOL, 'kol', None, 110); ekle(ad + 'kisa', sivali, g, (-.45, 1.05, -.09), (.45, 1.24, .09), .004, 420, KOL, 'kol', None, 70); ekle(ad + 'kisa', ciplak, g, (-.56, .9, -.09), (.56, 1.2, .09), .005, 360, TEN, 'kol', None, 70)
    ekle(ad + 'pan', pantolon, g, (-.21, .05, -.16), (.21, .99, .16), .0062, 1500, PAN, 'pantolon', lambda V: renk(V, BEYAZ) * (1 - .14 * (V[:, 1:2] < .082)), 260); ekle(ad + 'pan', kemer, g, (-.19, .92, -.15), (.19, .99, .15), .003, 360, SABIT, 'pantolon', (.16, .1, .07), 60)
    z = brentz(lambda z: float(kemer(A(0, .955, z)[None], g)[0]) if z > .1 else -1); V, I, N = ag(lambda p: smax(rbox(p, (0, .955, z), (.021, .016, .006), .004), -rbox(p, (0, .955, z), (.013, .009, .02), .002), .002), (-.03, .93, z - .02), (.03, .98, z + .02), .0016, 90)[0]; P[ad + 'pan'][0].append((V, I, N, renk(V, PIRINC), SABIT, agirlik(V, 'pantolon', g)))
    ekle(ad + 'yelek', yelek, g, (-.22, .88, -.15), (.22, 1.42, .16), .0042, 1500, YEL, 'ustluk', None, 260); [P[ad + 'yelek'][0].append(d) for d in dugme(g, [.955, 1.0, 1.045, 1.088], .019, PIRINC)]
    ekle(ad + 'onluk', onluk, g, (-.26, .5, -.2), (.26, 1.01, .22), .0044, 900, SABIT, 'etek', (.95, .93, .88), 150); ekle(ad + 'onluk', cep, g, (-.1, .7, .1), (.1, .84, .2), .0028, 200, SABIT, 'etek', (.86, .83, .76), 30)
for ad, tb in (('ayakkabi', None),): ekle(ad, ayakkabi, M, (-.17, 0, -.1), (.17, .12, .18), .0042, 900, AYK, 'ayak', None, 130); ekle(ad, taban, M, (-.17, -.01, -.1), (.17, .04, .18), .0032, 360, SABIT, 'ayak', (.86, .82, .74), 60)
ekle('etek', etek, K, (-.28, .28, -.24), (.28, .99, .24), .0062, 1500, PAN, 'etek', None, 260); ekle('etek', baldir, K, (-.17, .05, -.08), (.17, .52, .08), .006, 300, TEN, 'baldir', None, 60)
BL2, BH2 = (-.17, 1.4, -.23), (.17, 1.82, .17)
for ad, f, n in (('kisa', kisa, 1500), ('alti', alti, 900), ('gur', gur, 2200), ('kel', kel, 700), ('uzun', uzun, 1900), ('topuz', topuz, 1500)): ekle('s_' + ad, f, M, BL2, BH2, .0044, n, SAC, 'basta', None, n // 6)
ekle('s_ortu', ortu, K, (-.22, 1.2, -.2), (.22, 1.8, .19), .005, 1900, SAP, 'ortu', None, 320); ekle('kasket', kasket, M, (-.16, 1.63, -.17), (.16, 1.78, .21), .0038, 900, SAP, 'basta', None, 140); ekle('takke', takke, M, (-.15, 1.64, -.16), (.15, 1.78, .14), .0038, 700, SAP, 'basta', None, 110)
ekle('noel', noel, M, (-.16, 1.64, -.17), (.22, 1.9, .16), .0042, 1000, SAP, 'basta', None, 150); ekle('noel', noelk, M, (-.17, 1.64, -.17), (.22, 1.78, .17), .0036, 900, SABIT, 'basta', (1.25, 1.22, 1.16), 110)
ekle('biyik', biyik, M, (-.07, 1.52, .07), (.07, 1.58, .14), .0017, 380, SAC, 'basta', None, 50); ekle('sakal', sakal, M, (-.13, 1.42, -.05), (.13, 1.65, .15), .0036, 900, SAC, 'basta', None, 130); ekle('gozluk', gozluk, M, (-.13, 1.57, -.04), (.13, 1.66, .14), .002, 700, SABIT, 'basta', KOYU, 90)
# elde taşınanlar: sol bileğe bağlı (kol aşağıdayken dik dursun diye kol yönünde sarkar)
_el = lambda p: np.stack([(p - WR) @ AD, (p - WR) @ HN, p[:, 2]], 1)
def poset(p, g=M): o = _el(p) - A(.1, .02, .0); u = o[:, 0]; w = np.interp(u, [.08, .16, .3, .36], [.03, .075, .1, .092]).astype(F); d = smax(L_(np.stack([o[:, 1] * 1.9, o[:, 2]], 1)) - w - .004 * np.sin(o[:, 2] * 80 + u * 30), np.abs(u - .22) - .14, .02) * .8; h = np.minimum(yol(o, [(.1, 0, .03), (.03, 0, .035), (0, 0, .0)], [.008, .006, .006]), yol(o, [(.1, 0, -.03), (.03, 0, -.035), (0, 0, .0)], [.008, .006, .006])); return smin(d, h, .012)
ekle('poset', poset, M, (.4, .45, -.13), (1.02, 1.0, .13), .005, 800, ESY, 'elde', None, 120)
def telefon(p, g=M): o = _el(p); return rbox(o, (.088, .03, .0), (.068, .0055, .034), .005)
ekle('telefon', telefon, M, (.4, .7, -.06), (.75, 1.0, .06), .0028, 120, SABIT, 'elde', (.08, .08, .1), 24)
def kamera(p, g=M): return np.minimum(np.minimum(rbox(p, (0, 1.1, .155), (.062, .04, .028), .008), cap(p, (0, 1.1, .18), (0, 1.1, .225), .03)), rbox(p, (0, 1.145, .155), (.022, .012, .02), .004))
ekle('kamera', kamera, M, (-.08, 1.04, .1), (.08, 1.18, .27), .0032, 420, SABIT, 'gogus', (.1, .1, .11), 60)
def aski(p, g=M): q = mir(p); return yol(q, [(.055, 1.12, .15), (.085, 1.25, .125), (.075, 1.385, .03), (.0, 1.42, -.08)], [.006] * 4)
ekle('kamera', aski, M, (-.11, 1.08, -.1), (.11, 1.45, .17), .0036, 260, SABIT, 'ustluk', (.55, .16, .1), 40)
print('ağ', round(time.time() - T0, 1), 'sn', flush=True)
# ---- gölgelenme (AO) ve dışa aktarma ----
GIY = {'erkek': ['erkekuzun', 'erkekpan', 'ayakkabi'], 'kadin': ['kadinuzun', 'kadinpan', 'ayakkabi']}
DR = []
for i in range(28): z = (i + .5) / 28; a = i * 2.39996; r = math.sqrt(1 - z * z); DR.append(Vector((math.cos(a) * r, math.sin(a) * r, z)))
def agac(ads): vs, fs = [], []; [(fs.extend((np.array(I) + len(vs)).tolist()), vs.extend(V.tolist())) for a in ads for V, I, *_ in P[a][1]]; return BVHTree.FromPolygons(vs, fs)
AG = {'erkek': agac(['erkek'] + GIY['erkek']), 'kadin': agac(['kadin'] + GIY['kadin']), 'etek': agac(['kadin', 'etek', 'ayakkabi'])}
def ao(ad, V, N, kendi):
    t = [AG['kadin' if ad.startswith('kadin') or ad in ('s_uzun', 's_topuz', 's_ortu') else 'etek' if ad == 'etek' else 'erkek'], kendi]; o = []
    for v, n in zip(V, N): n = Vector(n); q = Vector((0, 0, 1)).rotation_difference(n); p = Vector(v) + n * .006; h = sum(min((b.ray_cast(p, q @ d, .16)[3] or .16) for b in t) / .16 for d in DR) / 28; o.append(.3 + .7 * min(1, h * 1.12))
    return np.array(o, F)
BAS0, BK, BY = A(0, 1.455, -.01), .13, -.028
def buyut(V, W): w = W[:, BI['bas']] + W[:, BI['kapak']]; return V + w[:, None] * ((V - BAS0) * BK + A(0, BY, 0))
for a in P:
    for L in P[a]: L[:] = [(buyut(x[0], x[5]), *x[1:]) for x in L]
J['kapak'] = tuple(A(*J['kapak']) + (A(*J['kapak']) - BAS0) * BK + A(0, BY, 0)); J['bas'] = (0, 1.43, -.01)
buf = bytearray(); meta = {}; top = [0, 0]
for ad, (yk, uz) in P.items():
    for k, L in enumerate((yk, uz)):
        V = np.concatenate([x[0] for x in L]); N = np.concatenate([x[2] for x in L]); Cc = np.concatenate([x[3] for x in L]); R_ = np.concatenate([np.full(len(x[0]), x[4], 'u1') for x in L]); W = np.concatenate([x[5] for x in L]); o = 0; I = []
        for x in L: I.append(np.array(x[1]) + o); o += len(x[0])
        I = np.concatenate(I); a = ao(ad, V, N, BVHTree.FromPolygons(V.tolist(), I.tolist())); a = np.where(R_ == SABIT, np.maximum(a, .75), a); s = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, s, 1); w /= w.sum(1, keepdims=True); wi = np.round(w * 255); wi[:, 0] += 255 - wi.sum(1)
        r = np.zeros(len(V), dtype=[('p', '<i2', 3), ('ao', 'u1'), ('r', 'u1'), ('n', 'i1', 4), ('c', 'u1', 4), ('b', 'u1', 4), ('w', 'u1', 4)]); r['p'] = np.round(V * 16000); r['ao'] = np.round(a * 255); r['r'] = R_; r['n'][:, :3] = np.round(N * 127).clip(-127, 127); r['c'][:, :3] = np.round((np.clip(Cc, 0, 2) / 2) ** (1 / 2.2) * 255); r['b'] = s; r['w'] = wi
        off = len(buf); buf += r.tobytes(); io = len(buf); buf += I.astype('<u2').tobytes(); buf += b'\0' * (-len(buf) % 4); meta[ad + ('_u' if k else '')] = {'v': len(V), 'o': off, 'i': io, 'k': int(I.size)}; top[k] += len(I)
GD = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game'); open(GD + '/insan.bin', 'wb').write(buf); json.dump({'B': B, 'J': {k: [round(float(x), 4) for x in v] for k, v in J.items()}, 'HN': [round(float(x), 4) for x in HN], 'P': meta}, open(GD + '/insan.json', 'w'), separators=(',', ':'))
print('parça', len(P), 'üçgen yakın/uzak', top, 'KB', len(buf) // 1024, 'süre', round(time.time() - T0, 1), {k: v['k'] // 3 for k, v in meta.items() if not k.endswith('_u')}, flush=True)
if 'resim' in sys.argv:
    S = bpy.context.scene; S.cycles.samples = 20; bg = S.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.75, .85, 1, 1); bg.inputs[1].default_value = .75; l = D.lights.new('s', 'SUN'); l.energy = 3.4; l.angle = .08; l.color = (1, .9, .75); o = D.objects.new('s', l); o.rotation_euler = (.75, .25, .5); bpy.context.collection.objects.link(o)
    H = lambda h: lin(h)[:3]
    def kur(ads, x, don, pal):
        for a in ads:
            for V, I, N, Cc, R_, W in P[a][0]:
                me = D.meshes.new(a); X = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1); me.from_pydata(X.tolist(), [], np.array(I).tolist()); me.shade_smooth(); me.normals_split_custom_set_from_vertices(np.stack([N[:, 0], -N[:, 2], N[:, 1]], 1).tolist()); at = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); t = A(*pal.get(R_, (1, 1, 1))); at.data.foreach_set('color', np.concatenate([(Cc ** (1 if R_ else 1)) * t, np.ones((len(V), 1), F)], 1).ravel())
                m = D.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .55 if R_ != SABIT else .3; vc = m.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'c'; m.node_tree.links.new(vc.outputs[0], b.inputs['Base Color']); me.materials.append(m); ob = D.objects.new(a, me); ob.location = (x, 0, 0); ob.rotation_euler = (0, 0, don); bpy.context.collection.objects.link(ob)
    pal = lambda ten, gm, pn, ay, sc, yl=0x8c1d26, sp=0x6b5a44: {TEN: H(ten), GOM: H(gm), KOL: H(gm), PAN: H(pn), AYK: H(ay), SAC: H(sc), YEL: H(yl), SAP: H(sp), ESY: H(0x2f8f8a)}
    U = pal(0xe2a877, 0xfaf6ea, 0x262c3a, 0x2a1c14, 0x2a1a12); us = ['erkek', 'erkekuzun', 'erkekpan', 'ayakkabi', 'erkekyelek', 'erkekonluk', 's_alti', 'kasket', 'biyik']
    kur(us, -2.6, 0, U); kur(us, -1.5, 2.3, U); kur(['erkek', 'erkekkisa', 'erkekpan', 'ayakkabi', 's_gur', 'sakal', 'gozluk'], -.4, .35, pal(0xc98a5c, 0x3f6f9a, 0x4a4038, 0x7a3a24, 0x1a1614)); kur(['kadin', 'kadinuzun', 'etek', 'ayakkabi', 's_uzun', 'poset'], .7, -.3, pal(0xf0c19a, 0xc8553a, 0x2b3444, 0x7a3a24, 0x4a2f1c)); kur(['kadin', 'kadinuzun', 'kadinpan', 'ayakkabi', 's_ortu'], 1.8, .3, pal(0xf0c19a, 0x7a4a6a, 0x39424e, 0x2a1c14, 0x4a2f1c, sp=0x3f8f8a)); kur(['erkek', 'erkekuzun', 'erkekpan', 'ayakkabi', 's_alti', 'biyik', 'takke'], 2.9, -.2, pal(0xe2a877, 0x8a9ab0, 0x6b5a48, 0x2a1c14, 0xa8a098))
    box(0, 0, -.05, 30, 30, .05, mat(0xd8cdb8), 0); OUTD = '/home/user/bir-milyon-cay/shots/'
    def cekim(loc, tgt, lens, w, h, f): cd = D.cameras.new('c'); cd.lens = lens; o = D.objects.new('c', cd); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); S.camera = o; S.render.resolution_x = w; S.render.resolution_y = h; S.render.filepath = OUTD + f; bpy.ops.render.render(write_still=True)
    cekim((.15, -9, 1.6), (.15, 0, .92), 54, 1500, 560, 'm1.png'); cekim((-2.35, -1.75, 1.66), (-2.6, 0, 1.55), 85, 620, 620, 'm2.png'); cekim((-.1, -1.75, 1.66), (-.4, 0, 1.55), 85, 620, 620, 'm3.png'); cekim((.75, -1.75, 1.66), (.7, 0, 1.55), 85, 620, 620, 'm4.png'); print('resim', round(time.time() - T0, 1))
