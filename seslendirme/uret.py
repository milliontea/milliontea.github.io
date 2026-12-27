# Oyunun konuşmalarını üretir. python3 uret.py <model klasörü> <whisper klasörü> <çıktı klasörü> <tr|en> [parça/parçasayısı]
# Her cümle konuşma tanımayla dinlenir; anlaşılmayan yeni tohumla yeniden denenir, en iyisi kalır. Yarıda kesilirse kaldığı yerden sürer.
import sys, os, re, json, unicodedata, difflib, time, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from konus import Konusma, SR
from scipy.signal import resample_poly; from faster_whisper import WhisperModel
MOD, WH, OUT, DIL = sys.argv[1:5]; pi, pn = map(int, (sys.argv[5] if len(sys.argv) > 5 else '0/1').split('/')); os.makedirs(f'{OUT}/{DIL}', exist_ok=True)
ham = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../game/satir.js'), encoding='utf8').read(); S = json.loads(re.search(r'/\*\{\*/(.*)/\*\}\*/', ham, re.S)[1])[DIL]
# kişi: (perde, duygu)
KISI = {'a': (.8, .75), 'b': (.88, .7), 'c': (1.03, .8), 'd': (1.3, .65), 'p': (.95, .8)}; TIP = list(S['esnaf'])
def liste():
    for v in 'abcd':
        for t, c in enumerate(S[v]['n']):
            for n in range(1, 17 if t == 0 else 6): s = c.replace('{n}', S['sayi'][n - 1]); yield f'{v}.n.{t}.{n}', v, s.replace(' teas', ' tea') if n == 1 else s
    for v in 'abcdp':
        for k, l in S[v].items():
            if k != 'n':
                for i, s in enumerate(l): yield f'{v}.{k}.{i}', v, s
    for i, t in enumerate(TIP):
        for j, s in enumerate(S['esnaf'][t]): yield f'esnaf.{t}.{j}', 'd' if j else 'abc'[i % 3], s
kucuk = lambda s: (s.replace('İ', 'i').replace('I', 'ı') if DIL == 'tr' else s).lower().replace('’', "'")
SAY = {str(i + 1): w for i, w in enumerate(S['sayi'])}
def sade(s): s = kucuk(s); s = re.sub(r'\d+', lambda m: ' ' + SAY.get(m[0], m[0]) + ' ', s); s = re.sub(r"[^\w\s]", '', s); s = re.sub(r'\bbir\b', 'bi', s) if DIL == 'tr' else s; return re.sub(r'\s+', '', s)
def kirp(x):
    e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, 'same')); i = np.where(e > max(.012, e.max() * .05))[0]
    if not len(i): return x[:0]
    x = x[max(0, i[0] - 700):i[-1] + 1900].copy(); x[:240] *= np.linspace(0, 1, 240); x[-1400:] *= np.linspace(1, 0, 1400); return x
if __name__ == '__main__':
    L = [q for q in liste() if not os.path.exists(f'{OUT}/{DIL}/{q[0]}.wav')]; G = {}
    for q in L: G.setdefault(q[1], []).append(q)
    top = [l[i:i + 6] for l in G.values() for i in range(0, len(l), 6)][pi::pn]; K = Konusma(MOD, 2); W = WhisperModel(WH, device='cpu', compute_type='int8', cpu_threads=2); print(len(top), 'grup', flush=True)
    for grup in top:
        t0 = time.time(); v = grup[0][1]; k, d = KISI[v]; en = {q[0]: (-1, None, '') for q in grup}; kalan = grup
        for to in range(4):
            P = [K.parca(unicodedata.normalize('NFKD', kucuk(s)), DIL, k, duygu=d, tohum=to * 97 + sum(map(ord, ad))) for ad, _, s in kalan]
            for (ad, _, s), (_, ok), x in zip(kalan, P, K.coz([p[0] for p in P], k)):
                x = kirp(x); sn = len(x) / SR
                if sn < .25: continue
                z = resample_poly(np.concatenate((np.zeros(4800, np.float32), x, np.zeros(4800, np.float32))), 2, 3).astype(np.float32); g, _ = W.transcribe(z, language=DIL, beam_size=3); g = ' '.join(q.text.strip() for q in g)
                p = difflib.SequenceMatcher(None, sade(s), sade(g)).ratio() - (0 if ok else .3) - max(0, sn - 1 - len(s) * .085) * .4
                if p > en[ad][0]: en[ad] = (p, x, g)
            kalan = [q for q in kalan if en[q[0]][0] < .84]
            if not kalan: break
        for ad, _, s in grup:
            p, x, g = en[ad]
            if x is None: print('BOŞ', ad, flush=True); continue
            sf.write(f'{OUT}/{DIL}/{ad}.wav', x, SR); json.dump([round(p, 2), s, g], open(f'{OUT}/{DIL}/{ad}.json', 'w'), ensure_ascii=False); print(ad, round(p, 2), s, '|', g, f'{len(x) / SR:.1f} sn', flush=True)
        print(f'-- {time.time() - t0:.0f} s, {to + 1} deneme', flush=True)
