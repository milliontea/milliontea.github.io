# Chatterbox Multilingual (Resemble AI, MIT) ile Türkçe / İngilizce kısa konuşma üretir. Model: huggingface.co/onnx-community/chatterbox-multilingual-ONNX
# Bütün sesler yapaydır: tek örnek ses (modelin kendi varsayılan sesi) perdesi değiştirilerek farklı kişilere dönüştürülür, gerçek kimse taklit edilmez.
import numpy as np, onnxruntime as ort, soundfile as sf
from scipy.signal import resample_poly
from tokenizers import Tokenizer
from fractions import Fraction
SR, BAS, SON = 24000, 6561, 6562
class Konusma:
    def __init__(s, D, is_=1):
        o = ort.SessionOptions(); o.intra_op_num_threads = is_; o.inter_op_num_threads = 1; o.log_severity_level = 3
        y = lambda f: ort.InferenceSession(f'{D}/onnx/{f}.onnx', o, providers=['CPUExecutionProvider'])
        s.enc, s.emb, s.lm, s.dec = y('speech_encoder'), y('embed_tokens'), y('language_model_q4'), y('conditional_decoder'); s.tok = Tokenizer.from_file(f'{D}/tokenizer.json'); s.ornek, r = sf.read(f'{D}/default_voice.wav', dtype='float32'); assert r == SR; s.ornek = s.ornek[:SR * 7]; s.kisi = {}
        s.pn = [i.name for i in s.lm.get_inputs() if i.name.startswith('past')]
    def ses(s, k):  # k: perde katsayısı (<1 kalın, >1 ince)
        if k not in s.kisi:
            f = Fraction(k).limit_denominator(40); x = resample_poly(s.ornek, f.denominator, f.numerator).astype(np.float32); s.kisi[k] = s.enc.run(None, {'audio_values': x[None, :SR * 10]})
        return s.kisi[k]
    # yazı -> ses parçaları (hızlı)
    def parca(s, yazi, dil='tr', k=1.0, duygu=.6, isi=.7, tohum=0, en=110, min_p=.06):
        rng = np.random.default_rng(tohum); cond = s.ses(k)[0]; ids = np.array([s.tok.encode(f'[{dil}]{yazi}').ids], np.int64)
        pos = np.where(ids >= BAS, 0, np.arange(ids.shape[1])[None] - 1).astype(np.int64); e = s.emb.run(None, {'input_ids': ids, 'position_ids': pos, 'exaggeration': np.array([duygu], np.float32)})[0]; e = np.concatenate((cond, e), 1); past = {n: np.zeros((1, 16, 0, 64), np.float32) for n in s.pn}; am = np.ones((1, e.shape[1]), np.int64); g = [BAS]
        for i in range(en):
            lo, *pr = s.lm.run(None, {'inputs_embeds': e, 'attention_mask': am, **past}); l = lo[0, -1].astype(np.float64); u = np.unique(g); l[u] = np.where(l[u] < 0, l[u] * 1.5, l[u] / 1.5); p = np.exp((l - l.max()) / isi); p[p < min_p * p.max()] = 0; p /= p.sum(); t = int(rng.choice(len(p), p=p)); g.append(t)
            if t == SON: break
            e = s.emb.run(None, {'input_ids': np.array([[t]], np.int64), 'position_ids': np.array([[i + 1]], np.int64), 'exaggeration': np.array([duygu], np.float32)})[0]; am = np.concatenate((am, np.ones((1, 1), np.int64)), 1); past = dict(zip(s.pn, pr))
        return [q for q in g[1:] if q < BAS], g[-1] == SON
    # parçalar -> dalga (yavaş, o yüzden aynı kişinin cümleleri topluca çözülür; bir parça 40 ms)
    def coz(s, l, k):
        _, ptok, xv, pf = s.ses(k); n = min(ptok.shape[1], 90); ptok, pf = ptok[:, :n], pf[:, :n * 2]; st = np.array([[q for p in l for q in p]], np.int64); w = s.dec.run(None, {'speech_tokens': np.concatenate((ptok, st), 1), 'speaker_embeddings': xv, 'speaker_features': pf})[0].squeeze(); o, i = [], 0; b = len(w) / st.shape[1]
        for p in l: o.append(w[int(i * b):int((i + len(p)) * b)]); i += len(p)
        return o
