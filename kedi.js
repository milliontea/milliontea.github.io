// Tekir: çaycının peşinden gelen kedi. Arada yerde bahşiş bulur.
import { Lg, PR, kisa } from './lang.js?v=db4efe97';
import * as T from './three.min.js?v=db4efe97'; import { RENK } from './efekt.js?v=db4efe97';
const M = new T.Matrix4(), A = new T.Matrix4(), B = new T.Matrix4(), S = new T.Vector3(), BOY = 1.3, ang = a => Math.atan2(Math.sin(a), Math.cos(a));
export class Kedi {
  // g: { P, W, crowd, ef, snd, solid, float, fmt, kazan, birim(), sure() (0: yok), kat() }
  constructor(g) { this.g = g; this.x = null; this.h = this.v = this.ph = 0; this.t = 8; this.yan = 1; }
  yanina() { const { P } = this.g; this.x = P.x - Math.sin(P.h) * 1.2 + Math.cos(P.h) * .9; this.z = P.z - Math.cos(P.h) * 1.2 - Math.sin(P.h) * .9; this.g.solid(this, .15); this.h = P.h; this.v = 0; }
  adim(dt) {
    const g = this.g, { P } = g, s = g.sure(); if (!s) { this.x = null; return; } if (this.x === null || Math.hypot(P.x - this.x, P.z - this.z) > 14) this.yanina();
    // hedef: oyuncunun yarım adım gerisinde, yanında
    const hx = P.x + Math.cos(P.h) * .95 * this.yan - Math.sin(P.h) * .5, hz = P.z - Math.sin(P.h) * .95 * this.yan - Math.cos(P.h) * .5, dx = hx - this.x, dz = hz - this.z, d = Math.hypot(dx, dz), v = d < .35 ? 0 : Math.min(8.5, d * 2.6); this.v += (v - this.v) * Math.min(1, dt * 7);
    if (d > .01 && this.v > .05) { const x = this.x, z = this.z; this.x += dx / d * this.v * dt; this.z += dz / d * this.v * dt; g.solid(this, .15); if (Math.hypot(this.x - x, this.z - z) < this.v * dt * .3 && this.v > 1) this.yan = -this.yan; } this.h += ang((this.v > .3 ? Math.atan2(dx, dz) : P.h) - this.h) * Math.min(1, dt * 9); this.ph += dt * (this.v * 5.2);
    if ((this.t -= dt) < 0) { this.t = s; const m = Math.max(5, Math.round(g.birim() * .12 / 5) * 5) * g.kat(); g.kazan(m); g.ef.parla(this.x, .5, this.z, 14, RENK.altin, 2); g.float(`${Lg('Tekir buldu', 'Tekir found')} +${PR}${kisa(m)}`, this.x, 1, this.z, 'iyi kucuk'); g.snd.miyav(); }
  }
  ciz(time) {
    if (this.x === null) return; const { crowd, W } = this.g, k = Math.min(1, this.v / 2), L = W.light(this.x, this.z), put = (p, x, y, z, rx, rz = 0) => { B.makeRotationX(rx); if (rz) B.multiply(A.makeRotationZ(rz)); B.setPosition(x, y, z).premultiply(M); crowd.put(p, B, 0xffffff, L); };
    M.makeRotationY(this.h).scale(S.set(BOY, BOY, BOY)).setPosition(this.x, Math.abs(Math.sin(this.ph)) * .025 * k, this.z); put('tekir', 0, 0, 0, Math.sin(this.ph * 2) * .04 * k); for (const [x, z, f] of [[-.045, .11, 0], [.045, .11, Math.PI], [-.045, -.12, Math.PI], [.045, -.12, 0]]) put('tekirbacak', x, .17, z, Math.sin(this.ph + f) * .62 * k); put('tekirkuyruk', 0, .25, -.16, Math.sin(time * 1.7) * .12, Math.sin(time * 2.3) * .35);
  }
}
