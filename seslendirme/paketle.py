# Üretilen cümleleri tek dosyada toplar: python3 paketle.py <çıktı klasörü> <tr|en>  ->  game/konus-<dil>.mp3 ve .json ({kimlik: [başlangıç, süre]})
import sys, os, json, subprocess, tempfile, numpy as np, soundfile as sf
sys.argv = [sys.argv[0], '', '', sys.argv[1], sys.argv[2]]; from uret import liste, OUT, DIL
SR = 24000; O, yer, i, eksik, zayif = [], {}, 0, [], []
for ad, v, s in liste():
    y = f'{OUT}/{DIL}/{ad}.wav'
    if not os.path.exists(y): eksik.append(ad); continue
    x, _ = sf.read(y, dtype='float32'); p, _, g = json.load(open(y[:-3] + 'json'))
    if p < .6: zayif.append((ad, p, s, g))
    e = np.sqrt(np.convolve(x ** 2, np.ones(1200) / 1200, 'same')); x = x * (.13 / max(1e-4, np.sqrt(np.mean(e[e > e.max() * .25] ** 2)))); x = np.tanh(x * 1.1) / 1.1 * .95  # hepsi aynı yükseklikte
    yer[ad] = [round(i / SR, 3), round(len(x) / SR + .07, 3)]; O += [x, np.zeros(int(SR * .16), np.float32)]; i += len(O[-2]) + len(O[-1])
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../game'); t = tempfile.mktemp('.wav'); sf.write(t, np.concatenate(O), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t, '-af', 'highpass=f=85', '-ac', '1', '-ar', str(SR), '-b:a', '40k', f'{G}/konus-{DIL}.mp3'], check=True); os.remove(t); json.dump(yer, open(f'{G}/konus-{DIL}.json', 'w'), separators=(',', ':'))
print(len(yer), 'cümle', f'{i / SR:.0f} sn', os.path.getsize(f'{G}/konus-{DIL}.mp3') // 1024, 'KB', 'eksik:', eksik); [print('zayıf', *z) for z in zayif]
