// Çay noktaları: çarşıya dağılmış semaverler. Yürüme uzaklığı ızgarası da burada: sipariş oyuncunun yakınından gelsin diye.
import { inside } from './dunya.js?v=2e083968';
const H = .4, G = 420, O = 170, YON = [1, -1, G, -G], hz = (x, z) => (Math.round(x / H) + O) * G + Math.round(z / H) + O;
// x, z, yön: dükkânlara en yakın ve yolu daraltmayan yerler hesapla seçildi (dükkân başına ortalama 9 m)
const YER = [[-35, 10.25, -1.45], [51.25, 5.25, 2.55], [4, 30, -2.14], [-11.75, -30.5, .99], [-7.5, 42.25, .17], [31.75, -33.75, .9], [19.75, 5.25, -2.14], [-21.5, -48, -.59]];
export class Noktalar {
  constructor(W, ef) {
    this.W = W; this.ef = ef; const [sx, sy] = W.d.spawn, S = .95, bar = [], sem = []; this.l = [{ x: sx, z: -sy, r: 2.1 }, ...YER.map(([x, z, a]) => ({ x, z, a, r: 2 }))];
    for (const [x, z, a] of YER) { const yan = (u, v, y, s, d = 0) => [x + Math.cos(a) * u + Math.sin(a) * v, z - Math.sin(a) * u + Math.cos(a) * v, a + d, s, y]; sem.push(yan(0, -.04, .52, 1.35)); for (const [u, v] of [[-.36, .1], [-.36, -.1], [.36, .1], [.36, -.1], [-.26, .2], [.26, .2]]) bar.push(yan(u, v, .525, 1.15)); W.d.obs.push([x, -z, .5]); }
    W.koy('tezgah', YER.map(([x, z, a]) => [x, z, a, S, 0, [.45, .02, .02]]), 60, 1.3); W.koy('semaver', sem, 60, 1.3); W.koy('bardak', bar, 26, 1.3); ef.halkalar(YER);
    const d = W.d, ok = (x, z) => inside(d.walk, x, z) && !d.obs.some(([a, b, r]) => Math.hypot(x - a, z + b) < r + .45); this.ac = new Uint8Array(G * G); this.u = new Int16Array(G * G); let q = [hz(sx, -sy)]; this.ac[q[0]] = 1; while (q.length) { const w = []; for (const k of q) for (const y of YON) { const n = k + y; if (this.ac[n]) continue; const i = Math.floor(n / G) - O, j = n % G - O; if (ok(i * H, j * H)) { this.ac[n] = 1; w.push(n); } else this.ac[n] = 2; } q = w; }
    this.sahip = new Int8Array(G * G).fill(-1); this.uz = new Int16Array(G * G); this.yay(this.l.map((n, i) => [this.kare(n.x, n.z), i]), this.uz, this.sahip);
  }
  // en yakın yürünebilir kare
  kare(x, z) { const k = hz(x, z); let b = -1, en = 1e9; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) if (i * i + j * j < en && this.ac[k + i * G + j] == 1) { en = i * i + j * j; b = k + i * G + j; } return b; }
  yay(l, u, s) { u.fill(-1); let q = []; for (const [k, i] of l) if (k >= 0) { u[k] = 0; if (s) s[k] = i; q.push(k); } for (let n = 1; q.length; n++) { const w = []; for (const k of q) for (const y of YON) { const m = k + y; if (this.ac[m] == 1 && u[m] < 0) { u[m] = n; if (s) s[m] = s[k]; w.push(m); } } q = w; } }
  // (x, z)'den yürüme uzaklığı ölçer (yaklaşık metre)
  olc(x, z) { this.yay([[this.kare(x, z), 0]], this.u); return (a, b) => { const k = this.kare(a, b); return k < 0 || this.u[k] < 0 ? 999 : this.u[k] * H * .8; }; }
  // yürüyerek en yakın çay noktası
  yakin(x, z) { const k = this.kare(x, z); return k < 0 || this.sahip[k] < 0 ? this.l[0] : this.l[this.sahip[k]]; }
  uzak(x, z) { const k = this.kare(x, z); return k < 0 || this.uz[k] < 0 ? 0 : this.uz[k] * H * .8; }
  ustunde(x, z, ek = 0) { return this.l.some(n => Math.hypot(n.x - x, n.z - z) < n.r + ek); }
  // u uzaklık haritasında hedefe doğru birkaç kare ilerisi: birim yön
  yonu(u, p, h) { let k = this.kare(p.x, p.z), tx = h.x, tz = h.z; if (k >= 0 && u[k] > 3) { for (let i = 0; i < 4; i++) { let b = k, en = u[k]; for (const y of [G + 1, G - 1, -G + 1, -G - 1, 1, -1, G, -G]) if (this.ac[k + y] == 1 && u[k + y] >= 0 && u[k + y] < en) { en = u[k + y]; b = k + y; } k = b; } tx = (Math.floor(k / G) - O) * H; tz = (k % G - O) * H; } const l = Math.hypot(tx - p.x, tz - p.z) || 1; return { x: (tx - p.x) / l, z: (tz - p.z) / l }; }
  buhar(P, dt) { for (const n of this.l) if (n.a !== undefined && Math.hypot(n.x - P.x, n.z - P.z) < 18 && Math.random() < dt * 9) this.ef.ekle(n.x, 1.75, n.z, { vx: Math.random() * .2 - .1, vy: .55, vz: Math.random() * .2 - .1, c: [1, .98, .94], b: .2 + Math.random() * .12, d: 1.3, w: .5 }); }
}
