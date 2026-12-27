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
    G = {}; [G.setdefault(q[1], []).append(q) for q in liste()]
    sira = [(v, [q for q in l[pi::pn] if not os.path.exists(f'{OUT}/{DIL}/{q[0]}.wav')]) for v, l in G.items()]; K = Konusma(MOD, 2); W = WhisperModel(WH, device='cpu', compute_type='int8', cpu_threads=2); print(sum(len(l) for _, l in sira), 'cümle', flush=True)
    for v, l in sira:
        k, d = KISI[v]; en = {}; kac = {}; l = list(l)
        while l:  # anlaşılmayanlar sıranın sonuna döner, çözme hep dolu grupla yapılır
            t0 = time.time(); grup, l = l[:10], l[10:]; P = []
            for ad, _, s in grup:
                for tk in range(3):
                    p = K.parca(unicodedata.normalize('NFKD', kucuk(s)), DIL, k, duygu=d, tohum=int(os.environ.get('TOHUM', 0)) + kac.get(ad, 0) * 97 + tk * 1009 + sum(map(ord, ad)), en=int(30 + len(s) * 2.6))
                    if p[1] and len(p[0]) > 8: break
                P.append(p)
            for (ad, _, s), (_, ok), x in zip(grup, P, K.coz([p[0] for p in P], k)):
                x = kirp(x); sn = len(x) / SR; kac[ad] = kac.get(ad, 0) + 1; p, g = 0, ''
                if sn > .25:
                    z = resample_poly(np.concatenate((np.zeros(4800, np.float32), x, np.zeros(4800, np.float32))), 2, 3).astype(np.float32); g, _ = W.transcribe(z, language=DIL, beam_size=2, without_timestamps=True); g = ' '.join(q.text.strip() for q in g)
                    p = difflib.SequenceMatcher(None, sade(s), sade(g)).ratio() - (0 if ok else .3) - max(0, sn - 1 - len(s) * .085) * .4
                if ad not in en or p > en[ad][0]: en[ad] = (p, x, g)
                if en[ad][0] < .84 and kac[ad] < 6: l.append((ad, v, s)); continue
                p, x, g = en[ad]; sf.write(f'{OUT}/{DIL}/{ad}.wav', x, SR); json.dump([round(p, 2), s, g], open(f'{OUT}/{DIL}/{ad}.json', 'w'), ensure_ascii=False); print(ad, round(p, 2), s, '|', g, f'{len(x) / SR:.1f} sn', kac[ad], flush=True)
            print(f'-- {v} {len(grup)} cümle {time.time() - t0:.0f} s', flush=True)
