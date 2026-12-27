// Çıraklar: ocaktan çay alır, kendi müşterisine yürür, geri döner. Yol, ocağa uzaklık haritasından çıkar.
import { inside, nearest } from './dunya.js?v=2e083968'; import { look, adimFaz } from './insan.js?v=2e083968'; import { YIL } from './mevsim.js?v=2e083968';
const H = .4, rnd = (a, b) => a + Math.random() * (b - a), ang = a => Math.atan2(Math.sin(a), Math.cos(a));
const KIM = [
  { ad: 'Memo', l: { w: false, skin: 0xe2a877, shirt: 0xf2ead8, sleeve: 0xf2ead8, vest: 0xe07a1f, pant: 0x2b3a5a, hair: 0x2a1c14, top: 'kisa', shoe: 0xf0f0ea, k: .9 } },
  { ad: 'Zeynep', l: { skin: 0xf0c19a, shirt: 0x18a0a8, sleeve: 0x18a0a8, vest: 0xf2c230, pant: 0x3a2f4a, hair: 0x6b3f20, w: true, top: 'topuz', shoe: 0xc8302a, k: .89 } },
  { ad: 'Cemil', l: { w: false, skin: 0xc98a5c, shirt: 0xf2ead8, sleeve: 0xf2ead8, vest: 0x2f7a4a, pant: 0x4a4038, hair: 0x1a1614, top: 'takke', cap: 0x2f7a4a, shoe: 0x2a1c14, k: .93 } },
  { ad: 'Elif', l: { skin: 0xd9a06e, shirt: 0xf6d6e0, sleeve: 0xf6d6e0, vest: 0xb0306a, pant: 0x2a3a52, hair: 0x1f1512, w: true, top: 'topuz', shoe: 0xf0f0ea, k: .9 } },
  { ad: 'Hasan', l: { w: false, skin: 0xe8b98c, shirt: 0xdfeaf5, sleeve: 0xdfeaf5, vest: 0x2a5fb0, pant: 0x3a3230, hair: 0x7a4a24, top: 'kisa', shoe: 0x2a1c14, k: .95 } },
];
export class Ciraklar {
  // g: { keep, P, solid, teslim(c, k, n), dolu(c), kap(), hiz(), kalfa() uzaktaki sipariş, verir(c) siparişe bir bardak, birak(c) }
  constructor(W, g) { this.W = W; this.g = g; this.l = []; }
  // ocaktan her noktaya adım sayısı
  harita() {
    const d = this.W.d, [sx, sy] = d.spawn, ok = (x, z) => inside(d.walk, x, z) && !d.obs.some(([a, b, r]) => Math.hypot(x - a, z + b) < r + .45), K = (i, j) => i * 4096 + j; const m = this.m = new Map(); let q = [[Math.round(sx / H), Math.round(-sy / H)]]; m.set(K(...q[0]), 0); const olmaz = new Set();
    while (q.length) { const w = []; for (const [i, j] of q) { const v = m.get(K(i, j)); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = K(i + a, j + b); if (m.has(k) || olmaz.has(k)) continue; if (ok((i + a) * H, (j + b) * H)) { m.set(k, v + 1); w.push([i + a, j + b]); } else olmaz.add(k); } } q = w; }
  }
  // (x, z) noktasından ocağa yol: [[x, z], ...]
  yol(x, z) {
    if (!this.m) this.harita(); const m = this.m, I = Math.round(x / H), J = Math.round(z / H); let c = null, en = 1e9; for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) if (m.has((I + a) * 4096 + J + b) && a * a + b * b < en) { en = a * a + b * b; c = [I + a, J + b]; } if (!c) return null;
    const r = [[c[0] * H, c[1] * H]]; let v = m.get(c[0] * 4096 + c[1]); while (v > 0) { let n = null, nv = v; for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = m.get((c[0] + a) * 4096 + c[1] + b); if (t !== undefined && t < nv) { nv = t; n = [c[0] + a, c[1] + b]; } } if (!n) break; c = n; v = nv; r.push([c[0] * H, c[1] * H]); } return r;
  }
  sayi(n) { while (this.l.length < n) { const i = this.l.length, P = this.g.P, y = i % 2 ? 1 : -1, c = { id: 900 + i, ad: KIM[i].ad, x: P.x + Math.cos(P.h) * y * (.85 + i * .25), z: P.z - Math.sin(P.h) * y * (.85 + i * .25), h: P.h, ph: 0, v: 0, carry: true, l: look({ skirt: false, must: false, sakal: false, gozluk: false, kisaKol: false, des: 0, fat: 0, yur: 0, item: '', apron: true, ...KIM[i].l, ...(YIL ? { top: 'noel', cap: 0xc8232a } : {}) }), cay: 0, is: 'don', bek: .4, tak: 0, sal: 0, selam: 0 }; this.g.solid(c, .3); this.l.push(c); } }
  adim(dt) {
    const { keep, P, solid, kap, hiz } = this.g, [sx, sy] = this.W.d.spawn;
    for (const c of this.l) {
      c.bek -= dt; c.selam -= dt; let git = 0;
      if (c.is == 'don') { if (!c.yol) { c.yol = this.yol(c.x, c.z); c.k = 0; } git = 1; if (Math.hypot(c.x - sx, c.z + sy) < 1.9 || !c.yol) { c.is = 'dol'; c.yol = null; c.bek = .5; } }
      else if (c.is == 'dol') { c.don = Math.atan2(-this.W.d.spawn[2], this.W.d.spawn[3]); if (c.bek < 0) { if (c.cay < kap()) { c.cay++; c.bek = .4; this.g.dolu(c); } else { const o = this.g.kalfa(), oy = o && this.yol(o.k.gx, o.k.gz); if (oy) { c.o = o; c.hed = o.k; o.k.cir = c; c.yuk = c.cay; o.yuk = (o.yuk || 0) + c.yuk; c.yol = oy.reverse(); c.k = 0; c.is = 'gotur'; this.g.yolda(o, oy.length * H / hiz()); } else { const f = keep.filter(k => k.ty != 'ocak' && !k.order && !k.cir && Math.hypot(k.gx - sx, k.gz + sy) < 42 && Math.hypot(k.gx - sx, k.gz + sy) > 5); const k = f[Math.random() * f.length | 0]; if (k) { const y = this.yol(k.gx, k.gz); if (y) { c.hed = k; k.cir = c; c.yol = y.reverse(); c.k = 0; c.is = 'gotur'; } else c.bek = .1; } else c.bek = 1; } } } }
      else if (c.is == 'gotur') { git = 1; const k = c.hed; if (Math.hypot(c.x - k.gx, c.z - k.gz) < 1.1) { c.is = 'ver'; c.bek = .5; c.n = 0; } }
      else if (c.is == 'ver') { c.don = Math.atan2(c.hed.x - c.x, c.hed.z - c.z); if (c.bek < 0) { if (c.o) { if (c.cay > 0 && this.g.verir(c)) { c.cay--; c.n++; c.bek = .16; } else { const b = !c.n && c.cay > 0; this.g.birak(c); if (!b) { if (c.cay > 0) { /* artan çay yandaki dükkânlara */ this.g.teslim(c, c.hed, c.cay); c.cay = 0; } if (c.hed.cir == c) c.hed.cir = null; c.hed = null; c.is = 'don'; c.yol = null; } } } else if (c.cay > 0) { c.cay--; c.n++; c.bek = .28; } else { this.g.teslim(c, c.hed, c.n); if (c.hed.cir == c) c.hed.cir = null; c.hed.happy = 2; c.hed = null; c.is = 'don'; c.yol = null; } } }
      let tx = 0, tz = 0; if (git && c.yol) { const y = c.yol; while (c.k < y.length - 1 && Math.hypot(y[c.k][0] - c.x, y[c.k][1] - c.z) < 1.1) c.k++; const w = y[Math.min(y.length - 1, c.k + 1)], d = Math.hypot(w[0] - c.x, w[1] - c.z) || 1; tx = (w[0] - c.x) / d; tz = (w[1] - c.z) / d; }
      const x0 = c.x, z0 = c.z, s = 1 - Math.exp(-dt * 6); c.vx = (c.vx || 0) + (tx * hiz() - (c.vx || 0)) * s; c.vz = (c.vz || 0) + (tz * hiz() - (c.vz || 0)) * s; c.x += c.vx * dt; c.z += c.vz * dt;
      for (const o of [P, ...this.l]) if (o != c) { const dx = c.x - o.x, dz = c.z - o.z, d = Math.hypot(dx, dz); if (d < .75 && d > .001) { c.x += dx / d * (.75 - d) * .3 - dz / d * dt * .8; c.z += dz / d * (.75 - d) * .3 + dx / d * dt * .8; } }
      solid(c, .3); const v = Math.hypot(c.x - x0, c.z - z0) / dt; c.v += (Math.min(v, 6) - c.v) * Math.min(1, dt * 9); if (git && v < .3) { c.tak += dt; if (c.tak > 1.5) { c.tak = 0; if (c.is == 'gotur') { const k = this.yol(c.x, c.z); c.k = Math.min(c.yol.length - 1, c.k + 2); if (k) { c.x = k[0][0]; c.z = k[0][1]; } } else c.yol = null; this.takildi = (this.takildi || 0) + 1; } } else c.tak = 0;
      const yon = git && c.v > .4 ? Math.atan2(c.vx, c.vz) : c.don ?? c.h; c.h += ang(yon - c.h) * Math.min(1, dt * 9); c.ph += adimFaz(c.v, c.l.k) * dt; c.sal += ((git ? .03 + c.v * .012 : .008) - c.sal) * Math.min(1, dt * 3);
      const pd = Math.hypot(P.x - c.x, P.z - c.z); c.look = pd < 5 ? Math.max(-1, Math.min(1, ang(Math.atan2(P.x - c.x, P.z - c.z) - c.h))) : 0; if (pd < 3.2 && c.selam < 0 && c.is != 'dol') { c.selam = rnd(35, 70); this.g.selam(c); }
    }
  }
  sarkac(c, t) { const a = Math.sin(c.ph) * c.sal, b = Math.cos(c.ph * 2 + 1) * c.sal * .6; return { x: Math.cos(c.h) * a + Math.sin(c.h) * b, z: -Math.sin(c.h) * a + Math.cos(c.h) * b }; }
}
