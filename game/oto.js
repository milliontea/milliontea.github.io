// Otomatik servis: çaycı kendi kendine tepsiyi doldurur, en uygun müşteriye yürür. Oyuncu tuşa basınca kenara çekilir, bırakınca devam eder.
// Altın bardağı, yağmur parasını ve koşmayı oyuncuya bırakır: elle oynayan daha çok kazansın.
const H = .4, G = 420, O = 170;
export class Oto {
  // g: { P, tray, orders, nokta(), kap(), hiz() }
  constructor(g) { this.g = g; this.on = false; this.el = 0; this.u = new Int16Array(G * G); this.sifir(); }
  sifir() { this.hed = null; this.tak = 0; this.kac = 0; this.t = 0; }
  // sıradaki iş: { x, z, r, o } r içinde durulur. o yoksa çay noktası
  sec() {
    const { P, tray, orders } = this.g, n = this.g.nokta(), kap = this.g.kap(), c = tray.c.length, uz = n.uzak(P.x, P.z), cay = () => { const y = n.yakin(P.x, P.z); return { x: y.x, z: y.z, r: y.r - .45 }; };
    const l = orders.filter(o => !o.son && !o.yok); if (!c || c < kap && (n.ustunde(P.x, P.z) || !l.length)) return cay(); if (!l.length) return null;
    const m = n.olc(P.x, P.z); let en = 1e9, b = null; for (const o of l) { const d = m(o.k.gx, o.k.gz), p = d + Math.min(60, Math.max(0, o.t)) * .15 + (o.t < d / this.g.hiz() ? 200 : 0) + (o.n > c && c < kap ? uz * .5 : 0); if (p < en) { en = p; b = o; } }
    if (c < Math.min(b.n, kap) && uz < 9) return cay(); return { x: b.k.gx, z: b.k.gz, r: 1.1, o: b };
  }
  biter(h) { const { tray, orders } = this.g; return h.o ? h.o.son || h.o.yok || !orders.includes(h.o) || !tray.c.length : tray.c.length >= this.g.kap(); }
  // yürünecek yön (birim vektör) ya da durmak için null
  yon(dt) {
    const { P } = this.g, n = this.g.nokta(); this.t += dt; if (this.hed && this.biter(this.hed)) this.hed = null;
    if (!this.hed) { if ((this.bek = (this.bek || 0) - dt) > 0) return null; this.bek = .3; this.hed = this.sec(); this.t = this.tak = 0; if (!this.hed) return null; n.yay([[n.kare(this.hed.x, this.hed.z), 0]], this.u); }
    const h = this.hed; if (Math.hypot(h.x - P.x, h.z - P.z) < h.r) { this.tak = 0; return null; }
    if (this.kac > 0) { this.kac -= dt; return this.kv; }
    if (P.v < .5) { if ((this.tak += dt) > 1.2) { this.tak = 0; this.kac = .5; const a = Math.random() * 6.283; this.kv = { x: Math.sin(a), z: Math.cos(a) }; this.takildi = (this.takildi || 0) + 1; if (this.t > 20) this.hed = null; return this.kv; } } else this.tak = 0;
    let k = n.kare(P.x, P.z), tx = h.x, tz = h.z; if (k >= 0 && this.u[k] > 3) { for (let i = 0; i < 4; i++) { let b = k, en = this.u[k]; for (const y of [G + 1, G - 1, -G + 1, -G - 1, 1, -1, G, -G]) if (n.ac[k + y] == 1 && this.u[k + y] >= 0 && this.u[k + y] < en) { en = this.u[k + y]; b = k + y; } k = b; } tx = (Math.floor(k / G) - O) * H; tz = (k % G - O) * H; }
    const l = Math.hypot(tx - P.x, tz - P.z) || 1; return { x: (tx - P.x) / l, z: (tz - P.z) / l };
  }
}
