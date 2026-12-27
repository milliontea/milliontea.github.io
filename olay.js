// Çarşı olayları: sokakta altın bardak (yılbaşında hediye) belirir, kapan rastgele bir olay başlatır. Arada kendiliğinden büyük sipariş gelir.
import { Lg, PR } from './lang.js?v=1d534784';
import * as T from './three.min.js?v=1d534784'; import { inside, nearest, hit } from './dunya.js?v=1d534784'; import { YIL, simdi } from './mevsim.js?v=1d534784'; import { RENK } from './efekt.js?v=1d534784';
const $ = i => document.getElementById(i), rnd = (a, b) => a + Math.random() * (b - a), M = new T.Matrix4(), Q = new T.Vector3();
// ad, süre, açıklama, renk
export const EV = {
  iki: [Lg('İki kat para', 'Double money'), 45, Lg('Tepsin doldu, her çay iki katını kazandırıyor', 'Tray filled, every tea pays double'), '#ffc94d'],
  ruzgar: [Lg('Rüzgâr gibi', 'Like the wind'), 35, Lg('Tepsin doldu, çok hızlısın ve çay dökülmüyor', 'Tray filled, you’re super fast and never spill'), '#6fd0ff'],
  akin: [Lg('Çay saati', 'Tea time'), 45, Lg('Tepsin doldu, bütün mahalle aynı anda çay istiyor', 'Tray filled, the whole street wants tea at once'), '#ff7a4d'],
  yagmur: [Lg('Bahşiş yağmuru', 'Raining tips'), 20, Lg('Paraların üstünden geç, hepsini topla', 'Run over the coins to grab them all'), '#ffc94d'],
  siparis: [Lg('Büyük sipariş', 'Big order'), 80, '', '#ff9d5c'],
  yil: [Lg('Yılbaşı telaşı', 'New Year rush'), 80, '', '#ff5a5a'],
};
export class Olaylar {
  // g: { st, P, W, crowd, snd, ef, float, fmt, kazan(₺), birim(), kap(), yaw(), doldur(), sans(), oda }
  constructor(g) { this.g = g; this.sifir(); this.yT = 2; this.sayac = 0; }
  sifir() { this.ev = this.bek = null; this.alt = null; this.para = []; this.altT = 24; this.buyT = 115; this.gec = 0; this.goster(); $('duyuru').hidden = true; }
  is(k) { return !!this.ev && this.ev.k == k; }
  get kat() { return this.is('iki') ? 2 : 1; } get hiz() { return this.is('ruzgar') ? 1.35 : 1; } get saglam() { return this.is('ruzgar'); }
  duyur(ad, not, renk = '#ffc94d') { const d = $('duyuru'); d.style.setProperty('--c', renk); d.firstElementChild.textContent = ad; d.lastElementChild.textContent = not || ''; d.hidden = true; void d.offsetWidth; d.hidden = false; clearTimeout(this.dT); this.dT = setTimeout(() => d.hidden = true, 3400); }
  // b: odadakilerle ortak büyük sipariş
  ortak(b) { this.buyT = rnd(150, 230); if (this.ev && !this.ev.ort) this.bek = b; else this.basla(b.k, b); }
  basla(k, b) {
    const g = this.g, [ad, d0, not, renk] = EV[k], hedef = k == 'siparis' || k == 'yil'; if (hedef && !b && g.oda.on) return g.oda.buyuk(k); const gec = b ? Math.max(0, (g.oda.simdi() - b.t) / 1000) : 0, d = b ? b.d : Math.round(d0 * (1 + g.sans())), n = b ? b.n : Math.round(g.kap() * 1.3); this.bek = null; this.ev = { k, ad, d, t: gec, ort: !!b, renk, n: hedef ? n : 0, g: 0, top: 0, dus: 0, odul: Math.round(g.birim() * 8 / 10) * 10 }; this.alt = null; this.son = k; this.v = 0; this.vT = 0; if (k != 'yagmur') g.doldur();
    this.duyur(ad, hedef ? (k == 'yil' ? Lg(`Saat on ikiyi vurmadan ${n} çay dağıt: ${PR}${g.fmt(this.ev.odul)}`, `Serve ${n} teas before midnight: ${PR}${g.fmt(this.ev.odul)}`) : Lg(`${d} saniyede ${n} çay dağıt: ${PR}${g.fmt(this.ev.odul)}`, `Serve ${n} teas in ${d} seconds: ${PR}${g.fmt(this.ev.odul)}`)) : not, renk); k == 'yil' ? g.snd.can() : g.snd.olay(); g.ef.konfeti(g.P.x, 1.6, g.P.z, 46); this.goster();
  }
  bitir(sus) {
    const e = this.ev, g = this.g; this.ev = null; if (e && e.ort) g.oda.buyukBitti(); this.goster(); this.altT = rnd(38, 65); if (!e || sus) return;
    if (e.n) { this.buyT = rnd(150, 230); if (e.g < e.n) { g.snd.kac(); g.float(e.k == 'yil' ? Lg('Saat on ikiyi vurdu, bir dahakine', 'Midnight struck, maybe next time') : Lg('Büyük sipariş yetişmedi', 'Missed the big order'), g.P.x, 2.4, g.P.z, 'kotu'); } } else if (e.k == 'yagmur') { this.para.length = 0; if (e.top) this.duyur(`+${PR}${g.fmt(e.top)}`, Lg(`${e.g} bahşiş topladın`, `You grabbed ${e.g} tips`)); } else g.float(e.ad + Lg(' bitti', ' is over'), g.P.x, 2.4, g.P.z, 'kucuk'); g.snd.dol();
  }
  // oyuncu bir bardak verdi
  cay() { const e = this.ev; this.g.oda.katki(); if (!e || !e.n || e.ort) return; if (++e.g >= e.n) this.tamam(e); this.goster(); }
  tamam(e) { const g = this.g; { g.kazan(e.odul); this.duyur(`+${PR}${g.fmt(e.odul)}`, e.k == 'yil' ? Lg('Yetiştin, mutlu yıllar!', 'You made it, happy New Year!') : Lg('Büyük sipariş tamam!', 'Big order done!'), e.renk); g.snd.zafer(); g.ef.konfeti(g.P.x, 1.6, g.P.z, 90); if (e.k == 'yil') this.fisekler(7); e.k = 'tamam'; this.bitir(true); this.buyT = rnd(150, 230); } }
  // açık, düz görüş hattında bir nokta: oyuncu ışık sütununu görsün
  yer(a, b, gor) { const { P, W } = this.g, d = W.d; for (let i = 0; i < 90; i++) { const q = rnd(0, 6.283), r = rnd(a, b), x = P.x + Math.sin(q) * r, z = P.z + Math.cos(q) * r; if (!inside(d.walk, x, z)) continue; const n = nearest(d.walk, x, z); if (Math.hypot(n[0] - x, n[1] - z) < .9 || d.obs.some(([u, v, k]) => Math.hypot(u - x, v + z) < k + .8)) continue; if ((gor && i < 70) && hit(d.S, P.x, P.z, x, z) < 1) continue; return { x, z }; } return null; }
  cik() { const y = this.yer(8, 19, true); if (!y) { this.altT = 4; return; } this.alt = { ...y, t: 0, d: 34 * (1 + this.g.sans()) }; this.g.snd.pirilti(); if (!this.g.st.olay) this.duyur(YIL ? Lg('Sokakta bir hediye var!', 'There’s a gift in the street!') : Lg('Altın bardak çıktı!', 'A golden glass appeared!'), Lg('Kaybolmadan yetiş, içinden ne çıkacağı belli olmaz', 'Reach it before it’s gone, anything could be inside')); }
  kap() {
    const g = this.g, a = this.alt; this.alt = null; g.st.olay = (g.st.olay | 0) + 1; g.ef.parla(a.x, 1, a.z, 40, RENK.altin, 4, .2); const c = ['iki', 'iki', 'iki', 'ruzgar', 'ruzgar', 'akin', 'akin', 'yagmur', 'yagmur', 'kasa'].filter(k => g.st.olay > 1 ? k != this.son : k == 'iki'); /* ilk sürpriz hep iki kat para */ const k = c[Math.random() * c.length | 0];
    if (k == 'kasa') { this.son = k; const m = Math.round(g.birim() * 3 / 10) * 10; g.kazan(m); this.duyur(`+${PR}${g.fmt(m)}`, Lg('Esnaf aralarında bahşiş toplamış', 'The shopkeepers pooled a tip for you')); g.snd.zafer(); g.ef.konfeti(g.P.x, 1.6, g.P.z, 60); this.altT = rnd(35, 55); } else this.basla(k);
  }
  adim(dt) {
    const g = this.g, { P, st } = g, e = this.ev; this.saat(dt); if (this.fT > 0 && (this.fZ -= dt) < 0) { this.fT--; this.fZ = rnd(.25, .5); g.ef.fisek(P.x, P.z, g.yaw()); g.snd.patla(); }
    if (this.bek) { const b = this.bek, od = g.oda; if (!od.on || od.b?.i != b.i) this.bek = null; else if (od.say() >= b.n) { this.bek = null; od.buyukBitti(); const m = Math.round(g.birim() * 8 / 10) * 10; g.kazan(m); this.duyur(`+${PR}${g.fmt(m)}`, Lg('Büyük sipariş tamam!', 'Big order done!'), EV[b.k][3]); g.snd.zafer(); } else if (od.simdi() > b.t + b.d * 1000) { this.bek = null; od.buyukBitti(); } else if (!e) { this.basla(b.k, b); return; } }
    if (!e) { if (this.alt) { this.alt.t += dt; if (Math.hypot(P.x - this.alt.x, P.z - this.alt.z) < 1.4) this.kap(); else if (this.alt.t > this.alt.d) { this.alt = null; this.altT = rnd(30, 50); } } else { if (st.cay >= 2) this.altT -= dt * (1 + g.sans()); this.buyT -= dt; if (this.buyT < 0 && st.cay > 8) this.basla(this.sonB = YIL && this.sonB != 'yil' ? 'yil' : 'siparis'); else if (this.altT < 0) this.cik(); } return; }
    e.t += dt; if (e.ort) { if (!g.oda.on) return this.bitir(true); e.g = g.oda.say(); if (e.g >= e.n) return this.tamam(e); } const kal = e.d - e.t; if (kal <= 0) return this.bitir();
    if ((this.vT -= dt) < 0) { this.vT += kal < 6 ? .115 : .15; g.snd.vurus(this.v++, kal < 6); } if (kal < 5 && Math.ceil(kal) != this.tk) { this.tk = Math.ceil(kal); g.snd.tik(); }
    if (e.k == 'yagmur') { if ((e.dus -= dt) < 0 && kal > 5) { e.dus = .55; const y = this.yer(1.5, 7.5); if (y) this.para.push({ ...y, y: 7, v: 0, a: rnd(0, 6), t: 0 }); } for (let i = this.para.length; i--;) { const q = this.para[i]; q.t += dt; q.a += dt * 4; if (q.y > .55) { q.v -= 14 * dt; q.y += q.v * dt; if (q.y <= .55) { q.y = .55; if (q.v < -2) { q.v *= -.35; q.y = .56; } else q.v = 0; } } if (q.y < 1.9 && Math.hypot(P.x - q.x, P.z - q.z) < 1.15) { this.para.splice(i, 1); const m = Math.max(5, Math.round(g.birim() * .3 / 5) * 5); g.kazan(m); e.top += m; g.snd.para(e.g++); g.ef.parla(q.x, .8, q.z, 12, RENK.altin, 2.6); g.float(`+${PR}${g.fmt(m)}`, q.x, 1.7, q.z, 'iyi'); this.goster(); } } }
    if (e.k == 'ruzgar' && P.v > 3 && Math.random() < dt * 40) g.ef.ekle(P.x + rnd(-.3, .3), rnd(.2, 1.6), P.z + rnd(-.3, .3), { b: rnd(.05, .12), d: .5, c: RENK.mavi }); if (e.k == 'iki' && P.v > 1 && Math.random() < dt * 16) g.ef.ekle(P.x + rnd(-.3, .3), rnd(.1, 1.4), P.z + rnd(-.3, .3), { vy: .5, b: rnd(.05, .11), d: .8 });
    if ((this.gec -= dt) < 0) { this.gec = .1; $('olay').style.setProperty('--o', kal / e.d); $('olS').textContent = e.n ? `${e.g} / ${e.n}` : Math.ceil(kal); }
  }
  goster() { const e = this.ev, o = $('olay'), k = $('kenar'); o.hidden = k.hidden = !e; if (!e) return; o.style.setProperty('--c', e.renk); k.style.setProperty('--c', e.renk); $('olA').textContent = e.ad; $('olS').textContent = e.n ? `${e.g} / ${e.n}` : Math.ceil(e.d - e.t); }
  fisekler(n) { this.fT = n; this.fZ = 0; }
  // yılbaşı saati: ilk girişte karşılama, 31 Aralık gece yarısı geri sayım, ocakta ilk girişte hediye
  saat(dt) {
    if (!YIL || (this.yT -= dt) > 0) return; this.yT = .2; const g = this.g, st = g.st, d = simdi(), Y = d.getFullYear(), ocak = d.getMonth() == 0;
    if (ocak) { if (st.yil != Y) { st.yil = Y; const m = Math.round(g.birim() * 15 / 10) * 10; g.kazan(m); this.duyur(Lg(`Mutlu yıllar, ${Y}!`, `Happy New Year ${Y}!`), Lg(`Çarşının hediyesi: ${PR}${g.fmt(m)}`, `A gift from the bazaar: ${PR}${g.fmt(m)}`), '#ff5a5a'); g.snd.can(); g.ef.konfeti(g.P.x, 1.6, g.P.z, 120); this.fisekler(16); } return; }
    if (st.noel != Y) { st.noel = Y; this.duyur(Lg('Çarşıya yılbaşı geldi', 'New Year is here'), Lg('Süsler, hediyeler ve yılbaşı telaşı 7 Ocak’a kadar', 'Lights, gifts and New Year rushes until January 7'), '#ff5a5a'); g.snd.can(); }
    if (d.getDate() == 31 && d.getHours() == 23 && d.getMinutes() == 59) { const k = 60 - d.getSeconds(); if (k <= 10 && k != this.sayac) { this.sayac = k; this.duyur(k, Lg('Yeni yıla', 'Until the New Year'), '#ff5a5a'); g.snd.tik(); } else if (k > 10 && !this.dk) { this.dk = 1; this.duyur(Lg('Yeni yıla bir dakika', 'One minute to midnight'), Lg('Havai fişekleri kaçırma', 'Don’t miss the fireworks'), '#ff5a5a'); } }
  }
  ciz(dt, time, cam, yuk, oran) {
    const { crowd, W, ef } = this.g, a = this.alt; ef.altin(a, cam, time); if (a) { const s = Math.min(1, a.t * 3) * (a.d - a.t < 5 ? .85 + .15 * Math.sin(time * 14) : 1) * (YIL ? 1 : 1.6); M.makeRotationY(time * 1.8).scale(Q.set(s, s, s)).setPosition(a.x, .62 + Math.sin(time * 2.4) * .12, a.z); crowd.put(YIL ? 'hediye' : 'altinbardak', M, 0xffffff, [1, 1]); }
    for (const q of this.para) { M.makeRotationY(q.a).scale(Q.set(1.35, 1.35, 1.35)).setPosition(q.x, q.y + Math.sin(time * 3 + q.a) * .04, q.z); crowd.put('para', M, 0xffffff, [1, 1]); } ef.ciz(dt, cam, yuk, oran);
  }
}
