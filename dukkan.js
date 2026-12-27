// Yükseltmeler: kazanılan para burada harcanır. st.up = seviyeler, st.sahip = alınan kıyafetler, st.kiy = giyilen
import { YIL } from './mevsim.js?v=d33fabe5';
const yz = v => '%' + Math.round(v * 100), SEK = [['sen', 'Sen', 0], ['cirak', 'Çıraklar', 1], ['carsi', 'Çarşı', 2], ['kiy', 'Kıyafet', 3]];
// g: sekme (yok: Sen, 1 Çıraklar, 2 Çarşı). Eski seviyelerin fiyatı ve kazancı değişmesin, yenileri sona eklenir.
export const UP = [
  { k: 'tepsi', ad: 'Tepsi', c: [300, 1200, 4000, 12000], v: l => [6, 8, 10, 16, 20][l], y: v => v + ' bardak', not: l => l == 2 ? 'İki katlı tepsiye geçersin' : 'Büyük siparişler de gelir' },
  { k: 'dem', ad: 'Dem', c: [200, 380, 700, 1400, 2600, 5000, 9500, 18000, 40000, 75000, 130000, 220000], v: l => [10, 14, 19, 25, 32, 40, 50, 62, 75, 80, 86, 92, 100][l], y: v => 'bardağı ₺' + v, not: () => 'Çay daha pahalıya gider' },
  { k: 'ayak', ad: 'Ayakkabı', c: [250, 700, 1800, 4500, 10000], v: l => 1 + l * .07, y: v => v == 1 ? 'normal hız' : yz(v - 1) + ' hızlı', not: () => 'Yürürken de koşarken de' },
  { k: 'bilek', ad: 'Bilek', c: [200, 600, 1500, 4000, 9000], v: l => 1 - l * .1, y: v => v == 1 ? 'acemi' : yz(1 - v) + ' sağlam', not: () => 'Koşarken tepsi daha az sallanır' },
  { k: 'guler', ad: 'Güler yüz', c: [150, 450, 1200, 3000, 7000], v: l => 1 + l * .12, y: v => v == 1 ? 'normal müşteri' : yz(v - 1) + ' daha sabırlı', not: () => 'Müşteri daha uzun bekler' },
  { k: 'el', ad: 'El çabukluğu', c: [1000, 3000, 9000, 25000, 60000], v: l => 1 + l * .3, y: v => v == 1 ? 'normal' : yz(v - 1) + ' çabuk', not: () => 'Hızlı doldurur, müşteriye uzaktan uzatırsın' },
  { k: 'termos', ad: 'Termos', c: [3000, 10000, 28000, 65000, 140000], v: l => [0, 14, 10, 7, 5, 3.5][l], y: v => v ? `${String(v).replace('.', ',')} saniyede bir çay` : 'termosun yok', not: () => 'Tepsi yürürken kendi kendine dolar' },
  { k: 'cirak', g: 1, ad: 'Çırak tut', c: [600, 4000, 16000, 50000, 120000], v: l => l, y: v => v ? v + ' çırak' : 'tek başınasın', not: l => ['Memo', 'Zeynep', 'Cemil', 'Elif', 'Hasan'][l] + ' işe başlar, kendi müşterisine çay taşır' },
  { k: 'egitim', g: 1, ad: 'Çırak eğitimi', c: [500, 1500, 4500, 12000, 25000], v: l => [3, 4, 5, 6, 7, 8][l], y: v => v + ' bardak', not: () => 'Daha çok taşır, daha hızlı yürür' },
  { k: 'kedi', g: 2, ad: 'Tekir', c: [5000, 15000, 35000, 75000, 150000], v: l => [0, 30, 24, 18, 13, 9][l], y: v => v ? v + ' saniyede bir bahşiş' : 'kedin yok', not: l => l ? 'Yerdeki bahşişleri daha sık bulur' : 'Peşinden gelir, yerde bahşiş bulur' },
  { k: 'mudavim', g: 2, ad: 'Müdavimler', c: [4000, 12000, 30000, 70000, 140000], v: l => l * .04, y: v => v ? yz(v) + ' ihtimal' : 'müdavimin yok', not: () => 'Altın balonlu müşteri iki kat öder' },
  { k: 'nazar', g: 2, ad: 'Nazar boncuğu', c: [2500, 8000, 24000, 60000, 130000], v: l => l * .12, y: v => v ? yz(v) + ' daha sık ve uzun' : 'normal şans', not: () => 'Sokak sürprizleri ve olaylar için' },
  { k: 'usta', g: 2, ad: 'Ustalık', c: Array.from({ length: 60 }, (_, i) => Math.round(60000 * 1.3 ** i / 5000) * 5000), v: l => 1 + l * .02, y: v => v == 1 ? 'yeni usta' : yz(v - 1) + ' fazla kazanç', not: () => 'Sonu yok, ustalığın hep artar' },
];
export const KIY = [
  { k: 'klasik', ad: 'Klasik', c: 0, l: { vest: 0x8c1d26, shirt: 0xfaf6ea, sleeve: 0xfaf6ea, pant: 0x262c3a, top: 'kasket', cap: 0x6b5a44, shoe: 0x2a1c14 } },
  { k: 'yilbasi', ad: 'Yılbaşı', c: 750, y: 1, l: { vest: 0xc8232a, shirt: 0xfaf6ea, sleeve: 0xfaf6ea, pant: 0x2a3a2e, top: 'noel', cap: 0xc8232a, shoe: 0x2a1c14 } }, // yalnız yılbaşında satılır, alan hep giyer
  { k: 'lacivert', ad: 'Lacivert', c: 500, l: { vest: 0x1f3f7a, shirt: 0xdfeaf5, sleeve: 0xdfeaf5, pant: 0x3a3f4a, top: 'kasket', cap: 0x1f3f7a, shoe: 0x2a1c14 } },
  { k: 'fesli', ad: 'Fesli', c: 1500, l: { vest: 0x1f7a5a, shirt: 0xfaf6ea, sleeve: 0xfaf6ea, pant: 0x4a2030, top: 'takke', cap: 0xb01c24, shoe: 0xb01c24 } },
  { k: 'cini', ad: 'Çini', c: 5000, l: { vest: 0x18a0a8, shirt: 0x1b4aa0, sleeve: 0xf2f5f5, pant: 0xf0ece0, top: 'takke', cap: 0x18a0a8, shoe: 0xb03020 } },
  { k: 'altin', ad: 'Altın usta', c: 25000, l: { vest: 0xf0b020, shirt: 0x1c1a20, sleeve: 0x1c1a20, pant: 0x1c1a20, top: 'kasket', cap: 0xf0b020, shoe: 0xf0b020 } },
  { k: 'kadife', ad: 'Kadife', c: 60000, l: { vest: 0x5a1f78, shirt: 0xf2dfb0, sleeve: 0xf2dfb0, pant: 0x241a34, top: 'kasket', cap: 0x5a1f78, shoe: 0xd8a030 } },
  { k: 'sultan', ad: 'Sultan', c: 150000, l: { vest: 0xa01020, shirt: 0xf0b020, sleeve: 0xf0b020, pant: 0xf6f0e0, top: 'takke', cap: 0xf6f0e0, shoe: 0xf0b020 } },
];
export const sev = (st, k) => Math.min(st.up?.[k] | 0, UP.find(u => u.k == k).c.length), deger = (st, k) => UP.find(u => u.k == k).v(sev(st, k));
export const fiyat = (st, u) => u.c[sev(st, u.k)], kapali = (st, u) => u.k == 'egitim' && !sev(st, 'cirak'), alinir = st => UP.some(u => !kapali(st, u) && fiyat(st, u) <= st.para);
const hex = c => '#' + c.toString(16).padStart(6, '0');
export class Dukkan {
  constructor(st, { fmt, degisti }) { this.st = st; this.fmt = fmt; this.degisti = degisti; this.sek = 'sen'; this.el = document.getElementById('dukkan'); this.li = document.getElementById('dl'); this.li.addEventListener('click', e => { const b = e.target.closest('button'); if (b) b.dataset.s ? this.sekme(b.dataset.s) : this.bas(b.dataset.k, b.dataset.t); }); }
  sekme(s) { this.sek = s; this.ciz(); this.li.scrollTop = 0; this.li.querySelector(`[data-s=${s}]`).focus({ preventScroll: true }); }
  bas(k, t) {
    const st = this.st; let ok = false;
    if (t == 'u') { const u = UP.find(u => u.k == k), c = fiyat(st, u); if (c <= st.para && !kapali(st, u)) { st.para -= c; (st.up ||= {})[k] = sev(st, k) + 1; ok = true; } }
    else { const q = KIY.find(q => q.k == k), var_ = !q.c || st.sahip.includes(k); if (var_) { st.kiy = k; this.degisti('giy'); } else if (q.c <= st.para) { st.para -= q.c; st.sahip.push(k); st.kiy = k; ok = true; } }
    if (ok) this.degisti('al'); this.ciz(); const b = this.li.querySelector(`[data-k="${k}"]`); b && b.focus({ preventScroll: true });
  }
  ciz() {
    const { st, fmt } = this; document.getElementById('dpara').textContent = '₺' + fmt(st.para);
    const sira = g => '<ul>' + UP.filter(u => (u.g | 0) == g).sort((a, b) => (fiyat(st, a) === undefined) - (fiyat(st, b) === undefined)).map(u => { const l = sev(st, u.k), c = fiyat(st, u), son = c === undefined, kp = kapali(st, u), az = !son && (kp || c > st.para); return `<li><div><h3>${u.ad}</h3><p>${son ? u.y(u.v(l)) : `${u.y(u.v(l))} <b>→ ${u.y(u.v(l + 1))}</b>`}</p><p class="n">${son ? 'En üst seviye' : kp ? 'Önce bir çırak tut' : u.not(l)}</p>${u.c.length > 12 ? `<span class="pip">${l}. seviye</span>` : `<span class="pip" aria-label="Seviye ${l}/${u.c.length}">${u.c.map((_, i) => `<i${i < l ? ' class="d"' : ''}></i>`).join('')}</span>`}</div>${son ? '<em>Tamam</em>' : `<button data-t="u" data-k="${u.k}"${az ? ' aria-disabled="true"' : ''} aria-label="${u.ad} yükselt, ₺${fmt(c)}">₺${fmt(c)}</button>`}</li>`; }).join('') + '</ul>'; const sek = SEK.map(([k, ad, g]) => `<button data-s="${k}" aria-pressed="${k == this.sek}"${UP.some(u => (u.g | 0) == g && !kapali(st, u) && fiyat(st, u) <= st.para) ? ' class="var"' : ''}>${ad}</button>`).join(''), g = SEK.find(s => s[0] == this.sek)[2];
    this.li.innerHTML = `<nav class="sek">${sek}</nav>` + (g < 3 ? (g == 1 && st.cirCay ? `<p>Çırakların bugüne kadar ${fmt(st.cirCay)} çay dağıttı.</p>` : '') + sira(g) : '<div class="kiy">' + KIY.filter(q => !q.y || YIL || st.sahip.includes(q.k)).map(q => { const v = !q.c || st.sahip.includes(q.k), g = st.kiy == q.k; return `<button data-t="k" data-k="${q.k}" aria-pressed="${g}"${!v && q.c > st.para ? ' aria-disabled="true"' : ''}><i style="background:linear-gradient(${hex(q.l.cap)} 28%,${hex(q.l.shirt)} 28% 42%,${hex(q.l.vest)} 42% 74%,${hex(q.l.pant)} 74%)"></i>${q.ad}<small>${g ? 'Üstünde' : v ? 'Giy' : '₺' + fmt(q.c)}</small></button>`; }).join('') + '</div>');
  }
}
