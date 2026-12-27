// Birlikte oynama. Herkes yalnız kendi düğümünü yazar (oda/KOD/o/<kişi>), oda sahibi yoktur: kim çıkarsa düğümü silinir, kalanlar devam eder.
// Düğüm: m künye, x konum, s açtığı siparişler, v siparişlere verdiği bardaklar, b büyük sipariş, g ona katkısı, l söylediği laf. Gelen hiçbir değere güvenilmez.
import * as C from './cloud-config.js?v=2e083968'; import { Lg, PATCH } from './lang.js?v=2e083968'; import { look, adimFaz } from './insan.js?v=2e083968'; import { KIY, UP } from './dukkan.js?v=2e083968'; import { kasaMi } from './kasa.js?v=2e083968'; import { LAFLAR } from './konus.js?v=2e083968';
export const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', RENKLER = ['#ffc94d', '#6fe0d2', '#ff9dba', '#b7e27a'], EN_COK = 4;
export { LAFLAR };
export const kodTemiz = s => { const k = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return k.length == 6 && (PATCH || [...k].every(c => ABC.includes(c))) ? k : ''; };
export const adTemiz = s => String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, 12);
const YUZ = [{ sakal: true, must: false, skin: 0xc98a5c, hair: 0x1f1512, k: 1.06 }, { sakal: false, must: true, gozluk: true, skin: 0xf0c19a, hair: 0xa85a28, k: 1 }, { sakal: false, must: false, skin: 0xe8b98c, hair: 0x4a2a18, k: .98 }, { sakal: false, must: true, skin: 0xd9a06e, hair: 0xc8c2b8, k: 1.02 }];
export const TUR = ['siparis', 'yil', 'iki', 'ruzgar', 'akin', 'yagmur'], tohum = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return (h ^ h >>> 12) >>> 0; }; // tohum: yazıdan herkeste aynı sayı
export const rasgele = (n, a) => { const r = crypto.getRandomValues(new Uint32Array(n)); return Array.from(r, v => a[v % a.length]).join(''); }, sayi = (v, a, b) => typeof v == 'number' && isFinite(v) ? Math.min(b, Math.max(a, v)) : null, ang = a => Math.atan2(Math.sin(a), Math.cos(a)), sure = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('sure')), ms))]);
let F, db;
export class Oda {
  // g: { kasa, birim(), benzet(oda kodu), kasada(f, {k, g}), dostVerdi(o, f), cikti(pay), cumle(o, tohum), P, st, tray, keep(), orders, kapat(o), ekle(dükkân, bardak, uzaklık, süre, müdavim, süs), kunye(), uzak(k), kediYap(P, var), solid, olay(), degisti(), geldi(ad), gitti(ad), laf(f, yazı) }
  constructor(g) { this.g = g; this.var = !!C.ODA; this.on = false; this.l = []; this.kod = ''; this.fark = 0; this.no = 0; this.kapali = new Set(); this.dinle = []; this.b = null; this.biten = new Set(); addEventListener('pagehide', () => this.on && this.sakla()); addEventListener('pageshow', e => e.persisted && this.on && this.don()); document.addEventListener('visibilitychange', () => { if (this.on) { this.me.m.u = document.hidden ? 1 : 0; this.yaz('m', this.me.m); } }); }
  simdi() { return Date.now() + this.fark; }
  yaz(yer, v) { if (this.on) F.set(F.ref(db, `oda/${this.kod}/o/${this.pid}/${yer}`), v).catch(e => console.warn('oda', yer, e.code || e.message)); }
  hepsi() { this.sonHepsi = Date.now(); F.onDisconnect(this.ben).remove(); F.set(this.ben, this.me).catch(e => console.warn('oda', e.code || e.message)); }
  don() { this.g.kasa.yenile(); this.hepsi(); } // düğümüm silinmişti, geri geldim
  // ---- bağlantı: Patch sürümü (oda-patch.js) yalnız bu parçaları değiştirir
  async baglan(kod) {
    if (!F) { F = await import('./oda.min.js?v=2e083968'); const { emu, ...cfg } = C.FIREBASE; db = F.getDatabase(F.initializeApp({ ...cfg, databaseURL: C.ODA }, 'oda')); if (emu) F.connectDatabaseEmulator(db, '127.0.0.1', 9000); } else F.goOnline(db);
    this.kod = kod || rasgele(6, ABC); this.kok = F.ref(db, `oda/${this.kod}/o`); const v = (await sure(F.get(this.kok), 12000)).val() || {}; this.pid = rasgele(8, 'abcdefghijkmnpqrstuvwxyz23456789'); this.ben = F.ref(db, `oda/${this.kod}/o/${this.pid}`); return v;
  }
  izle() { return [F.onValue(F.ref(db, '.info/serverTimeOffset'), q => { this.fark = q.val() || 0; }), F.onValue(F.ref(db, '.info/connected'), q => { const b = !!q.val(); if (b && this.kopuk) this.don(); this.kopuk = !b; this.g.degisti(); }), F.onValue(this.kok, q => { try { this.esle(q.val() || {}); } catch (e) { console.error(e); } }, e => console.warn('oda', e.code || e.message))]; }
  birak() { const b = this.ben; F.onDisconnect(b).cancel(); sure(F.remove(b), 3000).catch(() => { }).finally(() => { if (!this.on && !this.mesgul) F.goOffline(db); }); }
  kop() { if (db) F.goOffline(db); }
  sakla() { F.remove(this.ben); }
  // kod yoksa yeni oda açar
  async gir(kod) {
    if (this.on || this.mesgul) return; this.mesgul = true;
    try {
      const v = await this.baglan(kod), var_ = Object.values(v).filter(q => q && q.m); if (var_.length >= EN_COK) throw new Error('dolu');
      let s = 0; while (var_.some(q => q.m.s == s)) s++; this.me = { m: { ...this.g.kunye(), s: s % EN_COK, u: 0 }, x: this.konum(), s: {}, v: {} }; this.on = true; this.xT = 0; this.g.kasa.basla(this); this.me.v.F_b = this.g.birim(); this.g.olay().odaya(); this.g.benzet(this.kod);
      for (const o of this.g.orders) this.siparis(o); this.hepsi(); this.dinle = this.izle();
      return this.kod;
    } catch (e) { this.on = false; this.kop(); throw e; } finally { this.mesgul = false; }
  }
  cik() { if (!this.on) return; const pay = this.g.kasa.bitir(); for (const d of this.dinle) d(); this.dinle = []; this.on = false; this.birak(); for (const f of this.l) f.el.remove(); this.l = []; for (const o of [...this.g.orders]) if (o.sh) this.g.kapat(o); else o.id = undefined; this.kapali.clear(); this.biten.clear(); this.b = null; this.kopuk = false; this.kod = ''; this.g.olay().sifir(); this.g.degisti(); this.g.cikti(pay); }
  kes(v) { v ? F.goOffline(db) : F.goOnline(db); } // deneme: internet kopması
  konum() { const { P, tray } = this.g, n = v => +v.toFixed(2); return [n(P.x), n(P.z), n(ang(P.h)), n(P.v < .08 ? 0 : P.v), tray.c.length].join(); }
  kunye() { if (!this.on) return; const F = this.g.birim(); if (F != this.me.v.F_b) this.koy('F_b', F); const m = { ...this.me.m, ...this.g.kunye() }; if (JSON.stringify(m) != JSON.stringify(this.me.m)) { this.me.m = m; this.yaz('m', m); } }
  // v içinde siparişle ilgisi olmayan küçük kayıtlar (yalnız sayı): F_b kazanç birimi, A_* altın bardak, P_* yağmur parası, Q_* topladığım dost parası
  koy(a, n) { if (!this.on) return; if (n == null) delete this.me.v[a]; else this.me.v[a] = n; this.yaz('v/' + a, n ?? null); }
  // odanın sıra düzeni: herkeste aynı. Baştaki, altın bardağı ve büyük siparişi başlatır
  get sira() { return [{ pid: this.pid, u: document.hidden, ben: 1 }, ...this.l].sort((a, b) => a.pid < b.pid ? -1 : 1); }
  get bas() { return !this.on || (this.sira.find(q => !q.u) || {}).ben; }
  birim() { return this.g.birim() + this.l.reduce((t, f) => t + (sayi(f.v_?.F_b, 0, 1e6) || 0), 0); } // büyük sipariş ödülü herkesin gücüyle orantılı
  // ---- siparişler: açan kişi yazar, herkes kendi verdiği bardağı sayar; toplam dolunca biter
  siparis(o) { o.id = `${this.pid}_${o.k.i}_${++this.no}`; this.g.cumle(o, tohum(o.id)); o.ben = o.c0 - o.n; o.dig = 0; o.bt = this.simdi() + o.t * 1000; const s = this.me.s[o.k.i] = { i: this.no, c: o.c0, b: Math.round(o.bt), T: Math.round(o.T), d: Math.round(o.d), m: o.mud ? 1 : 0 }; this.yaz('s/' + o.k.i, s); if (o.ben) this.verdi(o); }
  verdi(o) { this.me.v[o.id] = o.ben; this.yaz('v/' + o.id, o.ben); }
  uzat(o) { if (o.sh) return; const bt = Math.round(this.simdi() + Math.min(o.T, 30 + this.g.uzak(o.k)) * 1000), s = this.me.s[o.k.i]; if (bt > o.bt && s) { o.bt = s.b = bt; this.yaz(`s/${o.k.i}/b`, bt); } }
  kapandi(o) { this.kapali.add(o.id); if (!this.on || o.sh) return; delete this.me.s[o.k.i]; this.yaz('s/' + o.k.i, null); if (this.me.v[o.id]) { delete this.me.v[o.id]; this.yaz('v/' + o.id, null); } }
  // ---- büyük sipariş: biri başlatır, bardaklar birlikte sayılır
  buyuk(k) { const L = UP[0], kap = [this.me.m, ...this.l].reduce((t, q) => t + L.v(q.t), 0); this.baslat(TUR.indexOf(k), rasgele(5, 'abcdefghijk23456789'), 80, Math.round(kap * 1.3)); }
  // olay: siparis ve yil bardak sayar, ötekiler süreyle biter. Kimliği verilirse (altın bardak) iki kişi aynı anda kapsa da tek olay olur
  baslat(tur, id, d, n = 1) { const b = this.me.b = { i: id, k: tur, n, t: Math.round(this.simdi()), d }; this.yaz('b', b); this.esle(this.son || {}); }
  say() { return this.b ? (this.me.g?.i == this.b.i ? this.me.g.n : 0) + this.l.reduce((t, f) => t + (f.g?.i == this.b.i ? f.g.n : 0), 0) : 0; }
  katki() { if (!this.on || !this.b) return; this.me.g = { i: this.b.i, n: (this.me.g?.i == this.b.i ? this.me.g.n : 0) + 1 }; this.yaz('g', this.me.g); }
  buyukBitti() { if (!this.b) return; this.biten.add(this.b.i); this.b = null; if (this.on && this.me.b) { this.me.b = null; this.yaz('b', null); } }
  laf(i) { if (!this.on || Date.now() - (this.lafT || 0) < 700) return; this.lafT = Date.now(); this.me.l = { i, n: (this.me.l?.n || 0) % 1e6 + 1 }; this.yaz('l', this.me.l); return LAFLAR[i]; }
  // odanın son hâlini oyuna işle
  esle(v) {
    if (!this.on) return; this.son = v; const { g, me } = this, simdi = this.simdi(); if (!v[this.pid]?.m && !this.kopuk && Date.now() - this.sonHepsi > 1500) this.don(); // eski bağlantı düğümü sildiyse geri koy
    let yeni = false; const var_ = new Set();
    for (const p in v) { const q = v[p]; if (p == this.pid || !q || !q.m || typeof q.m != 'object' || (var_.size >= EN_COK - 1 && !this.l.some(f => f.pid == p))) continue; var_.add(p); let f = this.l.find(f => f.pid == p); const ilk = !f; if (ilk) { f = this.yeniDost(p, q); this.l.push(f); yeni = true; } if (this.kunyeAl(f, q.m)) yeni = true; this.konumAl(f, q.x, ilk); f.g = q.g && sayi(q.g.n, 0, 999) !== null ? { i: q.g.i, n: sayi(q.g.n, 0, 999) } : null; f.v_ = q.v || {}; const ks = g.kasa.dost(f, q.v); if (ks && (ks.k || ks.g)) g.kasada(f, ks); const ln = q.l && sayi(q.l.n, 0, 1e7); if (!ilk && ln && ln != f.ln && LAFLAR[q.l.i]) g.laf(f, LAFLAR[q.l.i], q.l.i); f.ln = ln; if (ilk) g.geldi(f); }
    for (const f of [...this.l]) if (!var_.has(f.pid)) { this.l.splice(this.l.indexOf(f), 1); f.el.remove(); if (f.ks) g.kasa.ayrildi(f.ks, var_.size + 1); g.gitti(f); yeni = true; }
    const cak = this.l.find(f => f.s == me.m.s && f.pid < this.pid); if (cak) { let s = 0; while (this.l.some(f => f.s == s)) s++; if (s < EN_COK) { me.m.s = s; this.yaz('m/s', s); } } // iki kişi aynı anda girdiyse renkler ayrılsın
    // siparişler
    const acik = new Set(), K = g.keep(); for (const f of this.l) { const s = v[f.pid].s; if (s && typeof s == 'object') for (const i in s) { const q = s[i], k = K[+i]; if (!q || !k || k.ty == 'ocak') continue; const id = `${f.pid}_${+i}_${sayi(q.i, 0, 1e9)}`, b = sayi(q.b, 0, simdi + 6e5); acik.add(id); if (this.kapali.has(id)) continue; const o = g.orders.find(o => o.id == id); if (o) o.bt = b; else if (b > simdi + 500) { const e = k.order; if (e) { this.tekrar = 1; if (e.sh || f.pid > this.pid || e.son) continue; if (e.ben) { e.yok = 1; continue; } g.kapat(e); } /* iki kişi aynı müşteriye sipariş açtıysa kimliği küçük olan kalır */ const c = Math.round(sayi(q.c, 1, 40) || 1), n = g.ekle(k, c, sayi(q.d, 0, 200) || 0, sayi(q.T, 10, 600) || 60, !!q.m, tohum(id)); Object.assign(n, { id, sh: f.pid, ben: me.v[id] || 0, dig: 0, bt: b, t: (b - simdi) / 1000 }); } } }
    for (const o of g.orders) if (o.id) { if (o.sh && !acik.has(o.id)) o.yok = 1; let d = 0; for (const f of this.l) d += Math.floor(sayi(f.v_[o.id], 0, 40) || 0); if (o.son) continue; const art = d > o.dig; if (art && !o.son) g.dostVerdi(o, this.l.find(f => (f.v_[o.id] | 0) > (o.dv?.[f.pid] | 0))); o.dv = Object.fromEntries(this.l.map(f => [f.pid, f.v_[o.id] | 0])); o.dig = d; const n = Math.max(0, o.c0 - o.ben - d); if (n != o.n) { o.n = n; o.el.firstElementChild.textContent = n; } if (!n) o.son = 1; else if (art) this.uzat(o); }
    for (const id in me.v) if (!kasaMi(id) && !id.startsWith(this.pid) && !acik.has(id)) { delete me.v[id]; this.yaz('v/' + id, null); }
    // büyük sipariş: en erken başlayan geçerli
    let b = null; for (const q of [me.b, ...this.l.map(f => v[f.pid].b)]) if (q && typeof q.i == 'string' && !this.biten.has(q.i)) { const t = sayi(q.t, simdi - 1e6, simdi + 3000), d = sayi(q.d, 10, 120), n = sayi(q.n, 1, 200); if (t === null || !d || !n || t + d * 1000 < simdi + 3000) continue; if (!b || t < b.t || t == b.t && q.i < b.i) b = { i: q.i, k: TUR[q.k] || 'siparis', n: Math.round(n), t, d }; } if (b && this.b?.i != b.i) { this.b = b; g.olay().ortak(b); }
    g.kasa.esit(); g.olay().dostlar(); if (yeni) g.degisti();
  }
  yeniDost(pid, q) { const s = Math.round(sayi(q.m.s, 0, EN_COK - 1) || 0), el = document.createElement('div'); el.className = 'dost'; el.innerHTML = '<b></b><u></u><span></span>'; document.getElementById('sips').append(el); const f = { pid, s, id: 950 + s, x: 0, z: 0, h: 0, ph: 0, v: 0, n: 0, sal: 0, carry: true, el, l: look({ w: false, gozluk: false, kisaKol: false, des: 0, fat: .012, yur: 0, sleeve: 0xfaf6ea, apron: true, skirt: false, item: '', ...YUZ[s] }) }; f.kedi = this.g.kediYap(f, () => f.c); return f; }
  kunyeAl(f, m) { const ad = adTemiz(m.a) || Lg('Usta', 'Master'), s = Math.round(sayi(m.s, 0, EN_COK - 1) || 0), u = !!m.u, deg = ad != f.ad || s != f.s || u != f.u; f.ad = ad; f.s = s; f.u = u; f.t = Math.round(sayi(m.t, 0, 4) || 0); f.c = !!m.c; f.renk = RENKLER[s]; if (m.k != f.k) { f.k = m.k; Object.assign(f.l, (KIY.find(q => q.k == m.k) || KIY[0]).l); } if (deg) { f.el.style.setProperty('--c', f.renk); f.el.firstElementChild.textContent = ad + (u ? ' …' : ''); } return deg; }
  konumAl(f, x, ilk) { if (typeof x != 'string' || x == f.ham) return; f.ham = x; const a = x.split(',').map(Number); if (a.length != 5 || a.some(q => !isFinite(q)) || Math.abs(a[0]) > 200 || Math.abs(a[1]) > 200) return; [f.tx, f.tz, f.th, f.tv, f.n] = a; f.tv = Math.min(10, Math.max(0, f.tv)); f.n = Math.min(20, Math.max(0, Math.round(f.n))); f.yas = 0; if (ilk || Math.hypot(f.tx - f.x, f.tz - f.z) > 7) { f.x = f.tx; f.z = f.tz; f.h = f.th; } }
  adim(dt) {
    if (!this.on) return; const { P } = this.g; if (this.tekrar && (this.tT = (this.tT || 0) + dt) > .4) { this.tT = this.tekrar = 0; this.esle(this.son || {}); } if ((this.xT -= dt) < 0) { const x = this.konum(); if (x != this.me.x) { this.me.x = x; this.xT = .12; this.yaz('x', x); } }
    for (const f of this.l) { if (f.tx === undefined) continue; f.yas += dt; const e = f.yas < .5 ? Math.min(f.yas, .22) : 0, x0 = f.x, z0 = f.z, k = 1 - Math.exp(-dt * 9); f.x += (f.tx + Math.sin(f.th) * f.tv * e - f.x) * k; f.z += (f.tz + Math.cos(f.th) * f.tv * e - f.z) * k; const v = Math.min(8, Math.hypot(f.x - x0, f.z - z0) / dt); f.v += ((v < .12 ? 0 : v) - f.v) * Math.min(1, dt * 8); f.h += ang(f.th - f.h) * Math.min(1, dt * 10); f.ph += adimFaz(f.v, f.l.k) * dt; f.sal += (.008 + f.v * .016 - f.sal) * Math.min(1, dt * 3); f.look = Math.hypot(P.x - f.x, P.z - f.z) < 5 ? Math.max(-1, Math.min(1, ang(Math.atan2(P.x - f.x, P.z - f.z) - f.h))) : 0; if (f.lafT > 0 && (f.lafT -= dt) <= 0) f.el.classList.remove('der'); f.kedi.adim(dt); }
  }
}
