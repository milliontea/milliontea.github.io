// Ekip: dükkândan alınan her yardımcı oyuncudan bir işi devralır ve çarşıda görünür.
// ocakci semaver başında bekler (dolum), tepsici peşinden gelip dolu tepsi verir, tahsildar parayı ve altın bardağı toplar, kalfa çırakları uzaktaki siparişe yollar (cirak.js), mudur çarşıyı yürütür (oto.js)
import { Lg } from './lang.js?v=2e083968'; import { look, adimFaz } from './insan.js?v=2e083968'; import { YIL } from './mevsim.js?v=2e083968';
const G = 420, ang = a => Math.atan2(Math.sin(a), Math.cos(a)), sakin = { skirt: false, must: false, sakal: false, gozluk: false, kisaKol: false, des: 0, fat: 0, yur: 0, item: '', apron: false };
const KIM = {
  tepsici: { ad: 'Yusuf', carry: true, yan: -1.45, l: { w: false, skin: 0xd9a06e, shirt: 0xfaf6ea, sleeve: 0xfaf6ea, vest: 0x18a0a8, pant: 0x2b2f3a, hair: 0x1f1512, top: 'kisa', shoe: 0xf0f0ea, apron: true, k: .92 } },
  tahsildar: { ad: 'Nuri', yan: 1.6, l: { w: false, skin: 0xe2a877, shirt: 0xf2dfb0, sleeve: 0xf2dfb0, vest: 0xd8a030, pant: 0x4a3020, hair: 0x4a3a30, top: 'kasket', cap: 0xd8a030, gozluk: true, shoe: 0x2a1c14, k: .95 } },
  kalfa: { ad: 'Kemal', dur: [1.95, .1], l: { w: false, skin: 0xc98a5c, shirt: 0xdfeaf5, sleeve: 0xdfeaf5, vest: 0x1f3f7a, pant: 0x262c3a, hair: 0x2a1c14, top: 'gur', must: true, apron: true, shoe: 0x2a1c14, k: 1.02 } },
  mudur: { ad: Lg('Sevgi Hanım', 'Ms. Sevgi'), dur: [-1.95, .1], l: { w: true, skin: 0xf0c19a, shirt: 0x8c1d26, sleeve: 0x8c1d26, pant: 0x1c1a20, hair: 0x3a2018, top: 'topuz', gozluk: true, shoe: 0x1c1a20, k: .97 } },
};
const OCAKCI = [[0xb0306a, 0xf0c19a, true], [0x2f7a4a, 0xc98a5c], [0xe07a1f, 0xe2a877], [0x5a1f78, 0xd9a06e, true], [0x2a5fb0, 0xe8b98c], [0x8c1d26, 0xc98a5c], [0x18a0a8, 0xf0c19a, true], [0x6b5a44, 0xe2a877]];
export class Ekip {
  // g: { W, P, sev(k), nokta(), solid, tepsi(), kap(), sure() tepsi hazırlama, ver(c), hedef() altın bardak ya da para, tahHiz(), float }
  constructor(g) { this.g = g; this.l = []; this.oc = []; this.u = new Int16Array(G * G); }
  bul(k) { return this.l.find(c => c.k == k); }
  // yükseltmelere göre kadroyu kur: alınan hemen gelir, kayıt değişince gider
  kur() {
    const { g } = this, { P } = g, n = g.nokta(); if (!n) return;
    for (const k in KIM) { const v = g.sev(k) > 0, c = this.bul(k), q = KIM[k]; if (!v) { if (c) this.l.splice(this.l.indexOf(c), 1); continue; } if (c) continue; const o = { id: 920 + this.l.length, k, ad: q.ad, yan: q.yan, h: P.h, ph: 0, v: 0, vx: 0, vz: 0, carry: !!q.carry, l: look({ ...sakin, ...q.l, ...(YIL && k != 'mudur' ? { top: 'noel', cap: 0xc8232a } : {}) }), sal: .02, cay: g.kap(), t: 0, bek: 0 };
      if (q.dur) { const [sx, sy, a, b] = g.W.d.spawn, h = Math.atan2(a, -b); o.x = sx + Math.cos(h) * q.dur[0] + Math.sin(h) * q.dur[1]; o.z = -sy - Math.sin(h) * q.dur[0] + Math.cos(h) * q.dur[1]; o.h = h; o.dur = true; g.solid(o, .3); } else this.yanina(o); this.l.push(o); }
    const oc = g.sev('ocakci') > 0; if (!oc) this.oc.length = 0; else if (!this.oc.length) n.l.forEach((s, i) => { if (s.a === undefined) return; const [vest, skin, w] = OCAKCI[(i - 1) % OCAKCI.length]; let en = null, p = -9; for (let j = 0; j < 16; j++) { const a = j / 16 * 6.283, x = s.x + Math.sin(a) * 1.05, z = s.z + Math.cos(a) * 1.05, q = { x, z }; g.solid(q, .3); const kay = Math.hypot(q.x - x, q.z - z), arka = Math.cos(ang(a - s.a - Math.PI)) - kay * 6; if (arka > p) { p = arka; en = q; } } this.oc.push({ id: 940 + i, k: 'ocakci', x: en.x, z: en.z, h: Math.atan2(s.x - en.x, s.z - en.z), ph: 0, v: 0, l: look({ ...sakin, w: !!w, skin, shirt: 0xfaf6ea, sleeve: 0xfaf6ea, vest, pant: 0x2b2f3a, hair: 0x2a1c14, top: YIL ? 'noel' : w ? 'topuz' : 'takke', cap: YIL ? 0xc8232a : vest, apron: true, shoe: 0x2a1c14, k: .97 }) }); });
  }
  sifir() { this.l.length = 0; }
  yanina(c) { const { P, solid } = this.g; c.x = P.x + Math.cos(P.h) * c.yan - Math.sin(P.h) * .5; c.z = P.z - Math.sin(P.h) * c.yan - Math.cos(P.h) * .5; solid(c, .3); c.h = P.h; c.v = c.vx = c.vz = 0; c.yolT = 0; }
  // tepsici kaç saniye sonra dolu tepsi verir (yoksa sonsuz)
  hazir() { const c = this.bul('tepsici'); return c ? Math.max(0, c.t) : 1e9; }
  // hedefe yürüt: uzaktaysa yürüme haritasından, yakındaysa düz
  yuru(c, x, z, hiz, dt, dur = .35) {
    const n = this.g.nokta(), d = Math.hypot(x - c.x, z - c.z); let w = null; if (d > 5) { c.u ||= new Int16Array(G * G); if ((c.yolT = (c.yolT || 0) - dt) <= 0 || Math.hypot(x - c.ux, z - c.uz) > 5) { c.yolT = 1.2; if (Math.hypot(x - c.ux, z - c.uz) > .6 || c.ux === undefined) { n.yay([[n.kare(x, z), 0]], c.u); c.ux = x; c.uz = z; } } w = n.yonu(c.u, c, { x, z }); } else if (d > .01) w = { x: (x - c.x) / d, z: (z - c.z) / d };
    let v = d < dur ? 0 : Math.min(hiz, d * 2.6); if (c.kac > 0) { c.kac -= dt; w = c.kv; v = 2.5; } const s = 1 - Math.exp(-dt * 8), x0 = c.x, z0 = c.z; c.vx += ((w ? w.x * v : 0) - c.vx) * s; c.vz += ((w ? w.z * v : 0) - c.vz) * s; c.x += c.vx * dt; c.z += c.vz * dt;
    for (const o of [this.g.P, ...this.l]) if (o != c) { const dx = c.x - o.x, dz = c.z - o.z, q = Math.hypot(dx, dz); if (q < .75 && q > .001) { c.x += dx / q * (.75 - q) * .3 - dz / q * dt * .8; c.z += dz / q * (.75 - q) * .3 + dx / q * dt * .8; } } this.g.solid(c, .3);
    const g = Math.hypot(c.x - x0, c.z - z0) / dt; c.v += (Math.min(g, 7) - c.v) * Math.min(1, dt * 9); if (v > 1 && g < .4) { if ((c.tak = (c.tak || 0) + dt) > .9) { c.tak = 0; c.kac = .4; const a = Math.random() * 6.283; c.kv = { x: Math.sin(a), z: Math.cos(a) }; if (c.yan && d < 5) c.yan = -c.yan; this.takildi = (this.takildi || 0) + 1; } } else c.tak = 0;
    c.h += ang((c.v > .4 ? Math.atan2(c.vx, c.vz) : this.g.P.h) - c.h) * Math.min(1, dt * 9); c.ph += adimFaz(c.v, c.l.k) * dt; c.sal += (.02 + c.v * .01 - c.sal) * Math.min(1, dt * 3);
  }
  adim(dt) {
    const { g } = this, { P } = g;
    for (const c of this.l) { if (c.dur) continue; let h = c.k == 'tahsildar' && g.hedef(c); if (!h && Math.hypot(P.x - c.x, P.z - c.z) > 26) this.yanina(c);
      if (h) this.yuru(c, h.x, h.z, g.tahHiz(), dt, 0); else this.yuru(c, P.x + Math.cos(P.h) * c.yan + Math.sin(P.h) * .15, P.z - Math.sin(P.h) * c.yan + Math.cos(P.h) * .15, Math.max(5, P.v * 1.25 + 1), dt);
      if (c.k == 'tepsici') { const s = g.sure(), kap = g.kap(); if (c.t > 0) { c.t = Math.min(c.t, s) - dt; c.cay = Math.min(kap, Math.floor(kap * (1 - Math.max(0, c.t) / s))); } else { c.cay = kap; if (g.bos() && Math.hypot(P.x - c.x, P.z - c.z) < 4) { c.t = s; c.cay = 0; g.ver(c); } } }
    }
    for (const c of [...this.oc, ...this.l]) if (c.dur || c.k == 'ocakci') { const d = Math.hypot(P.x - c.x, P.z - c.z); c.look = d < 6 ? Math.max(-1, Math.min(1, ang(Math.atan2(P.x - c.x, P.z - c.z) - c.h))) : 0; c.hands = c.k == 'mudur'; c.wave = c.k == 'kalfa' && d < 5 && P.v > 1; }
  }
  // tahsildarın eli de paraya yeter
  toplayan() { const c = this.bul('tahsildar'); return c ? [c] : []; }
}
