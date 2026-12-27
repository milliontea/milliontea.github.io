# Tanıtım videosunun sesi: oyunun kendi sesleri (sahne json'ları) + burada bestelenmiş müzik. python3 ses.py <klasör> <çıktı.wav> <sahne:süre>...
import sys, json, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
R = 48000; D, OUT, L = sys.argv[1], sys.argv[2], [a.split(':') for a in sys.argv[3:]]; SURE = sum(float(b) for _, b in L); N = int((SURE + 2) * R); rng = np.random.default_rng(4)
def koy(b, t, x, v=1, p=0):  # p: -1 sol, 1 sağ
    i = int(t * R)
    if i < 0 or i >= N: return
    x = x[:N - i]; b[0, i:i + len(x)] += x * v * np.cos((p + 1) * np.pi / 4) * 1.41; b[1, i:i + len(x)] += x * v * np.sin((p + 1) * np.pi / 4) * 1.41
bant = lambda x, a, b, n=2: sosfilt(butter(n, [a, b], 'band', fs=R, output='sos'), x); alcak = lambda x, a, n=2: sosfilt(butter(n, a, 'low', fs=R, output='sos'), x); yuksek = lambda x, a, n=2: sosfilt(butter(n, a, 'high', fs=R, output='sos'), x)
w = rng.uniform(-1, 1, R * 3); y = 0; g = np.zeros_like(w)
for i, q in enumerate(w): y = y * .9 + q * .1; g[i] = y * 2.2 + q * .15
GUR = g
# ---- oyunun sesleri (ses.js ile aynı formüller)
def ton(f, d, v, tip):
    t = np.arange(int((d + .02) * R)) / R; ph = 2 * np.pi * f * t; x = {'sine': np.sin(ph), 'triangle': 2 / np.pi * np.arcsin(np.sin(ph)), 'square': np.sign(np.sin(ph)) * .6}[tip]; return x * np.where(t < .004, v * t / .004, v * (1e-4 / v) ** np.clip((t - .004) / d, 0, 1))
def puf(f, d, v):
    n = int((d + .03) * R); i = rng.integers(0, len(GUR) - n); t = np.arange(n) / R; return bant(GUR[i:i + n], max(40, f / 1.5), min(20000, f * 1.5), 1) * v * (1e-4 / v) ** np.clip(t / d, 0, 1)
E = np.zeros((2, N)); t0 = 0; CUT = []
for ad, s in L:
    s = float(s); CUT.append(t0)
    for e in json.load(open(f'{D}/{ad}.json')):
        if e[1] > s + .4: continue
        koy(E, t0 + e[1], ton(e[2], e[3], e[4], e[5]) if e[0] == 't' else puf(e[2], e[3], e[4]), 1, rng.uniform(-.15, .15))
    t0 += s
U = np.stack([bant(np.tile(np.roll(GUR, k), N // len(GUR) + 1)[:N], 300, 560, 1) * .05 + bant(np.tile(np.roll(GUR, k * 2), N // len(GUR) + 1)[:N], 650, 1250, 1) * .022 for k in (0, 9000)])
# ---- müzik: 120 vuruş, re hicaz, 4/4. Bağlama, klarnet, bas, darbuka, zil
NOTA = {'D': 62, 'Eb': 63, 'F#': 66, 'G': 69 - 2, 'A': 69, 'Bb': 70, 'C': 72, 'd': 74, 'eb': 75, 'f#': 78, 'g': 79}; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def tel(f, d, par=.5, uz=.42):  # tel sesi (Karplus-Strong), iki telli
    o = 0
    for k in (1, 1.004):
        P = R / (f * k); n = int(P); b = alcak(rng.uniform(-1, 1, n), 5200, 1); m = int(d * R); x = np.zeros(m + n); x[:n] = b
        for i in range(n, m + n, n):
            j = min(n, m + n - i); a = x[i - n:i][:j]; z = np.concatenate(([x[i - n - 1] if i > n else 0], a[:-1])); x[i:i + j] = (.5 + par * .12) * a + (.5 - par * .12) * z; x[i:i + j] *= .5 ** (1 / (f * uz))
        # akort düzeltmesi: tam örneğe yuvarlanan periyodu yeniden örnekle
        x = np.interp(np.arange(m) * (n + .44) / P, np.arange(m + n), x); o = o + x
    c = np.minimum(1, np.arange(len(o))[::-1] / 900); return o * c * .5
def klar(f, d):
    t = np.arange(int(d * R)) / R; vib = 1 + .006 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .16) * 5, 0, 1); ka = 1 - .035 * np.exp(-t * 34); ph = 2 * np.pi * np.cumsum(f * vib * ka) / R; x = sum(a * np.sin(k * ph) for k, a in ((1, 1), (2, .1), (3, .42), (4, .06), (5, .2), (7, .09))); return x * np.clip(t / .022, 0, 1) * np.clip((d - t) / .05, 0, 1) * (.86 + .14 * np.exp(-t * 5)) * .32
def bas(f, d): t = np.arange(int(d * R)) / R; return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 4.2) * np.clip(t / .004, 0, 1) * np.clip((d - t) / .02, 0, 1)
def dum(): t = np.arange(int(.42 * R)) / R; return np.sin(2 * np.pi * (78 * t + 34 * (1 - np.exp(-t * 32)) / 32 * 2)) * np.exp(-t * 11) + bant(rng.uniform(-1, 1, len(t)), 200, 900) * np.exp(-t * 70) * .5
def tek(f=2300, k=52): t = np.arange(int(.16 * R)) / R; return bant(rng.uniform(-1, 1, len(t)), f * .7, f * 1.5) * np.exp(-t * k) + np.sin(2 * np.pi * 415 * t) * np.exp(-t * 60) * .35
def zil(): t = np.arange(int(.7 * R)) / R; return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in ((3100, 8), (4730, 10), (6480, 13), (8210, 18))) * .25
def alkis(): t = np.arange(int(.2 * R)) / R; e = sum(np.where(t > a, np.exp(-(t - a) * 60), 0) for a in (0, .011, .024)); return bant(rng.uniform(-1, 1, len(t)), 900, 3200) * e
M = np.zeros((2, N)); V = .5; O = 4 * V; BIT = 39.0  # BIT: kapanış başlığı
A = [('D', 1), ('Eb', .5), ('F#', .5), ('G', .5), ('A', 1), ('G', .5)], [('F#', .5), ('G', .5), ('F#', .5), ('Eb', .5), ('D', 1.5), ('A', .5)], [('Bb', .5), ('A', .5), ('G', .5), ('A', .5), ('Bb', .5), ('C', .5), ('Bb', .5), ('A', .5)], [('G', .5), ('F#', .5), ('Eb', .5), ('F#', .5), ('D', 2)]
B = [('d', 1.5), ('C', .5), ('Bb', .5), ('A', .5), ('Bb', .5), ('C', .5)], [('A', 1.5), ('G', .5), ('F#', .5), ('G', .5), ('A', 1)], [('Bb', .5), ('Bb', .5), ('A', .5), ('G', .5), ('A', .5), ('A', .5), ('G', .5), ('F#', .5)], [('G', .5), ('F#', .5), ('Eb', .5), ('C', .5), ('D', 2)]
KOK = {0: (['D', 'D', 'C', 'D']), 1: (['G', 'D', 'C', 'D'])}; BASN = {'D': 38, 'C': 36, 'G': 43}; AKOR = {'D': (50, 57, 62, 66), 'C': (48, 55, 60, 63), 'G': (55, 58, 62, 67)}
tc = {}
def cal(b, t, n, d, v, p, tur):
    k = (n, round(d, 3), tur); x = tc.get(k)
    if x is None: x = tc[k] = {'t': lambda: tel(hz(n), d), 'k': lambda: klar(hz(n), d), 'b': lambda: bas(hz(n), d)}[tur]()
    koy(b, t, x, v, p)
bar = 0
while bar * O < SURE - .1:
    t = bar * O; son = t >= BIT; c = bar // 4; i = bar % 4; tip = c % 2 if c else 0; giris = bar < 2
    if t + O <= BIT + 1.01:
        s = 0
        for n, d in (A, B)[tip][i]:
            cal(M, t + s * V, NOTA[n], min(1.1, d * V + .35), .5, -.22, 't'); cal(M, t + s * V, NOTA[n] - 12, min(1.1, d * V + .35), .28, -.3, 't')
            if bar >= 8 and c % 2 == 1 or bar >= 14: cal(M, t + s * V, NOTA[n] + (0 if tip else 12), d * V * .96, .27, .25, 'k')
            s += d
        k = KOK[tip][i]
        if not giris:
            for q, d in ((0, .9), (1.5, .4), (2, .9), (3, .5), (3.5, .4)): cal(M, t + q * V, BASN[k] + (12 if q == 3.5 else 0), d * V, .42, 0, 'b')
            for q in (.5, 1.5, 2.5, 3.5):
                for j, n in enumerate(AKOR[k]): cal(M, t + q * V + j * .008, n, .3, .1, .35, 't')
    # darbuka: düm tekke düm tek
    des = 'D.kkT.kkD.D.T.kk' if i % 2 == 0 else 'D.kkT.D.D.k.T.TT'
    if son and t > BIT + .9: bar += 1; continue
    for j, h in enumerate(des):
        q = t + j * V / 4
        if q >= BIT + 1: break
        if giris and bar == 0 and j < 8: continue
        if h == 'D': koy(M, q, dum(), .36)
        elif h == 'T': koy(M, q, tek(), .55, .12)
        elif h == 'k': koy(M, q, tek(3300, 85), .2 + .08 * (j % 2), -.18)
        if not giris and j % 4 == 2: koy(M, q, zil(), .09, .4)
    if bar >= 8:
        for q in (1, 3): koy(M, t + q * V, alkis(), .3, -.1)
    bar += 1
for a in CUT[1:]: koy(M, a, zil(), .16, .1)
for a in (0, BIT + 1):  # başlangıç vuruşu ve kapanış
    koy(M, a, dum(), .8)
    for j, n in enumerate((38, 50, 57, 62, 66, 74)): koy(M, a + j * .018, tel(hz(n), 3.4 if a else 1.6, .5, 1.1 if a else .42), .3, (j - 2) * .15)
koy(M, BIT + 1, klar(hz(74), 1.9), .2, .2); koy(M, BIT + 1, bas(hz(38), 1.6), .5); koy(M, BIT + 1, zil(), .3); koy(M, BIT + 1, alkis(), .4)
od = rng.uniform(-1, 1, (2, int(.9 * R))) * np.exp(-np.arange(int(.9 * R)) / R * 7); od = np.stack([bant(q, 350, 5200, 1) for q in od]); od /= np.sqrt((od ** 2).sum(1, keepdims=True)); M += np.stack([fftconvolve(yuksek(M[k], 180), od[k])[:N] for k in (0, 1)]) * .16
# ses olayları duyulsun: müzik onların altında hafif kısılsın
z = np.abs(E).max(0); z = alcak(np.minimum(1, z * 5), 6, 1); X = M * .62 * (1 - .3 * np.clip(z, 0, 1)) + E * 1.8 + U * .6; X = X[:, :int(SURE * R)]; t = np.arange(X.shape[1]) / R; X *= np.clip((SURE - t) / 1.2, 0, 1); X = np.tanh(X / np.abs(X).max() * 1.5) * .8
import wave; o = wave.open(OUT, 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(R); o.writeframes((X.T * 32767).astype('<i2').tobytes()); o.close()
rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print('süre', round(SURE, 2), 'tepe', round(float(np.abs(X).max()), 2), 'müzik dB', round(rms(M * .62), 1), 'sesler dB', round(rms(E * 1.25), 1), 'uğultu dB', round(rms(U * .6), 1), 'saniye saniye', [round(rms(X[:, int(i * R):int((i + 2) * R)])) for i in range(0, int(SURE), 2)])
