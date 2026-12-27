// Konuşmalar: müşteri sipariş verir, yanından geçince esnaf seslenir, çaycı cevap verir. Ses dosyası oyun başlayınca arkadan iner; inmezse yalnız yazılar görünür.
import { SATIR } from './satir.js?v=db4efe97'; import { EN } from './lang.js?v=db4efe97';
const DIL = EN ? 'en' : 'tr', S = SATIR[DIL], TIP = Object.keys(S.esnaf), DOST = [1, .93, 1.09, 1.03], sec = l => Math.random() * l.length | 0;
export const LAFLAR = S.p.laf;
// dükkân sahibinin sesi hep aynı kalır; yürüyen insanlarda numarasına göre
export const sesi = k => k.l.w ? 'd' : 'abc'[Math.max(0, k.ty ? TIP.indexOf(k.ty) : k.id) % 3];
// t: aynı siparişin herkeste aynı cümleyle söylenmesi için sayı
export function siparis(k, n, t) { const v = sesi(k), i = n <= 5 ? t % 2 : 0, s = S[v].n[i]; return { id: `${v}.n.${i}.${n}`, yazi: n == 1 ? s.replace('{n}', S.sayi[0]).replace(' teas', ' tea').replace(/^./, c => c.toUpperCase()) : s.replace('{n}', n) }; }
export const cumle = (v, tur, i) => { const l = S[v][tur]; i ??= sec(l); return { id: `${v}.${tur}.${i}`, yazi: l[i] }; };
export const esnaf = k => { const l = S.esnaf[k.ty]; if (!l) return null; const i = k.l.w ? 1 : 0; return { id: `esnaf.${k.ty}.${i}`, yazi: l[i] }; };
export class Konus {
  // g: { snd, P, yaw(), sesD() (0-1) }
  constructor(g) { this.g = g; this.calan = []; this.bek = {}; this.say = {}; }
  async yukle() {
    if (this.is || !this.g.snd.c) return; this.is = 1;
    try { const [j, m] = await Promise.all([fetch(`konus-${DIL}.json`).then(r => r.json()), fetch(`konus-${DIL}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })]); let b; try { b = await new OfflineAudioContext(1, 1, 24000).decodeAudioData(m.slice(0)); } catch (e) { b = await this.g.snd.c.decodeAudioData(m); } this.yer = j; this.b = b; } catch (e) { console.warn('konuşma', e.message); setTimeout(() => { this.is = 0; }, 20000); }
  }
  // art arda aynı tür konuşma olmasın: true dönerse sıra geldi
  ara(tur, sn) { const n = performance.now(); if (n < (this.bek[tur] || 0)) return false; this.bek[tur] = n + sn * 1000; return true; }
  sure(c) { return this.yer?.[c?.id]?.[1] || 0; }
  // c: cümle, o: söyleyenin yeri (yoksa oyuncu), en: uzaktan da en az bu kadar duyulur, onem: 1 ise kalabalıkta da söylenir. Dönen: süre, çalmadıysa 0
  de(c, { o, hiz = 1, en = 0, onem = 0, at = 0, menzil = 20 } = {}) {
    const y = c && this.yer?.[c.id], a = this.g.snd.c, D = this.g.sesD(); if (!y || !a || !D || a.state != 'running') return 0; const t = a.currentTime; this.calan = this.calan.filter(q => q.son > t); const kim = o || this.g.P;
    if (this.calan.length >= (onem ? 3 : 2) || this.calan.some(q => q.kim == kim)) return 0; let v = 1, pan = 0;
    if (o) { const { P } = this.g, dx = o.x - P.x, dz = o.z - P.z, d = Math.hypot(dx, dz), w = this.g.yaw(); v = Math.max(en, 1 - d / menzil); if (v <= .04) return 0; v = v ** 1.25; if (d > .5) pan = (-dx * Math.cos(w) + dz * Math.sin(w)) / d * .75 * Math.min(1, d / 5); }
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = this.b; s.playbackRate.value = hiz; g.gain.value = v * D * 1.15; let son = g; if (a.createStereoPanner) { son = a.createStereoPanner(); son.pan.value = pan; g.connect(son); } s.connect(g); son.connect(a.destination); s.start(t + at, y[0], y[1]); const sn = y[1] / hiz; this.calan.push({ kim, son: t + at + sn }); this.sonra = t + at + sn; this.say[c.id] = (this.say[c.id] || 0) + 1; return at + sn;
  }
  // oyuncu
  ben(tur, i, ek) { return this.de(cumle('p', tur, i), { onem: 1, ...ek }); }
  dost(f, tur, i) { return this.de(cumle('p', tur, i), { o: f, hiz: DOST[f.s] || 1, onem: tur == 'laf', en: tur == 'laf' ? .35 : 0 }); }
}
