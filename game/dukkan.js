// Yükseltmeler: kazanılan para burada harcanır. st.up = seviyeler, st.sahip = alınan kıyafetler, st.kiy = giyilen
import { YIL } from './mevsim.js';
const yz = v => '%' + Math.round(v * 100);
export const UP = [
  { k: 'tepsi', ad: 'Tepsi', c: [300, 1200, 4000, 12000], v: l => [6, 8, 10, 16, 20][l], y: v => v + ' bardak', not: l => l == 2 ? 'İki katlı tepsiye geçersin' : 'Büyük siparişler de gelir' },
  { k: 'dem', ad: 'Dem', c: [200, 380, 700, 1400, 2600, 5000, 9500, 18000], v: l => [10, 14, 19, 25, 32, 40, 50, 62, 75][l], y: v => 'bardağı ₺' + v, not: () => 'Çay daha pahalıya gider' },
  { k: 'ayak', ad: 'Ayakkabı', c: [250, 700, 1800, 4500, 10000], v: l => 1 + l * .07, y: v => v == 1 ? 'normal hız' : yz(v - 1) + ' hızlı', not: () => 'Yürürken de koşarken de' },
  { k: 'bilek', ad: 'Bilek', c: [200, 600, 1500, 4000, 9000], v: l => 1 - l * .1, y: v => v == 1 ? 'acemi' : yz(1 - v) + ' sağlam', not: () => 'Koşarken tepsi daha az sallanır' },
  { k: 'guler', ad: 'Güler yüz', c: [150, 450, 1200, 3000, 7000], v: l => 1 + l * .12, y: v => v == 1 ? 'normal müşteri' : yz(v - 1) + ' daha sabırlı', not: () => 'Müşteri daha uzun bekler' },
  { k: 'cirak', g: 1, ad: 'Çırak tut', c: [600, 4000, 16000], v: l => l, y: v => v ? v + ' çırak' : 'tek başınasın', not: l => ['Memo', 'Zeynep', 'Cemil'][l] + ' işe başlar, kendi müşterisine çay taşır' },
  { k: 'egitim', g: 1, ad: 'Çırak eğitimi', c: [500, 1500, 4500, 12000, 25000], v: l => [3, 4, 5, 6, 7, 8][l], y: v => v + ' bardak', not: () => 'Daha çok taşır, daha hızlı yürür' },
];
export const KIY = [
  { k: 'klasik', ad: 'Klasik', c: 0, l: { vest: 0x8c1d26, shirt: 0xfaf6ea, sleeve: 0xfaf6ea, pant: 0x262c3a, top: 'kasket', cap: 0x6b5a44, shoe: 0x2a1c14 } },
  { k: 'yilbasi', ad: 'Yılbaşı', c: 750, y: 1, l: { vest: 0xc8232a, shirt: 0xfaf6ea, sleeve: 0xfaf6ea, pant: 0x2a3a2e, top: 'noel', cap: 0xc8232a, shoe: 0x2a1c14 } }, // yalnız yılbaşında satılır, alan hep giyer
  { k: 'lacivert', ad: 'Lacivert', c: 500, l: { vest: 0x1f3f7a, shirt: 0xdfeaf5, sleeve: 0xdfeaf5, pant: 0x3a3f4a, top: 'kasket', cap: 0x1f3f7a, shoe: 0x2a1c14 } },
  { k: 'fesli', ad: 'Fesli', c: 1500, l: { vest: 0x1f7a5a, shirt: 0xfaf6ea, sleeve: 0xfaf6ea, pant: 0x4a2030, top: 'takke', cap: 0xb01c24, shoe: 0xb01c24 } },
  { k: 'cini', ad: 'Çini', c: 5000, l: { vest: 0x18a0a8, shirt: 0x1b4aa0, sleeve: 0xf2f5f5, pant: 0xf0ece0, top: 'takke', cap: 0x18a0a8, shoe: 0xb03020 } },
  { k: 'altin', ad: 'Altın usta', c: 25000, l: { vest: 0xf0b020, shirt: 0x1c1a20, sleeve: 0x1c1a20, pant: 0x1c1a20, top: 'kasket', cap: 0xf0b020, shoe: 0xf0b020 } },
];
export const sev = (st, k) => Math.min(st.up?.[k] | 0, UP.find(u => u.k == k).c.length), deger = (st, k) => UP.find(u => u.k == k).v(sev(st, k));
export const fiyat = (st, u) => u.c[sev(st, u.k)], kapali = (st, u) => u.k == 'egitim' && !sev(st, 'cirak'), alinir = st => UP.some(u => !kapali(st, u) && fiyat(st, u) <= st.para);
const hex = c => '#' + c.toString(16).padStart(6, '0');
export class Dukkan {
  constructor(st, { fmt, degisti }) { this.st = st; this.fmt = fmt; this.degisti = degisti; this.el = document.getElementById('dukkan'); this.li = document.getElementById('dl'); this.li.addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.bas(b.dataset.k, b.dataset.t); }); }
  bas(k, t) {
    const st = this.st; let ok = false;
    if (t == 'u') { const u = UP.find(u => u.k == k), c = fiyat(st, u); if (c <= st.para && !kapali(st, u)) { st.para -= c; (st.up ||= {})[k] = sev(st, k) + 1; ok = true; } }
    else { const q = KIY.find(q => q.k == k), var_ = !q.c || st.sahip.includes(k); if (var_) { st.kiy = k; this.degisti('giy'); } else if (q.c <= st.para) { st.para -= q.c; st.sahip.push(k); st.kiy = k; ok = true; } }
    if (ok) this.degisti('al'); this.ciz(); const b = this.li.querySelector(`[data-k="${k}"]`); b && b.focus({ preventScroll: true });
  }
  ciz() {
    const { st, fmt } = this; document.getElementById('dpara').textContent = '₺' + fmt(st.para);
    const sira = g => '<ul>' + UP.filter(u => !u.g == !g).map(u => { const l = sev(st, u.k), c = fiyat(st, u), son = c === undefined, kp = kapali(st, u), az = !son && (kp || c > st.para); return `<li><div><h3>${u.ad}</h3><p>${son ? u.y(u.v(l)) : `${u.y(u.v(l))} <b>→ ${u.y(u.v(l + 1))}</b>`}</p><p class="n">${son ? 'En üst seviye' : kp ? 'Önce bir çırak tut' : u.not(l)}</p><span class="pip" aria-label="Seviye ${l}/${u.c.length}">${u.c.map((_, i) => `<i${i < l ? ' class="d"' : ''}></i>`).join('')}</span></div>${son ? '<em>Tamam</em>' : `<button data-t="u" data-k="${u.k}"${az ? ' aria-disabled="true"' : ''} aria-label="${u.ad} yükselt, ₺${fmt(c)}">₺${fmt(c)}</button>`}</li>`; }).join('') + '</ul>'; this.li.innerHTML = `<h2>Çıraklar</h2>${st.cirCay ? `<p>Çırakların bugüne kadar ${fmt(st.cirCay)} çay dağıttı.</p>` : ''}` + sira(1) + '<h2>Sen</h2>' + sira(0) + '<h2>Kıyafet</h2><div class="kiy">' + KIY.filter(q => !q.y || YIL || st.sahip.includes(q.k)).map(q => { const v = !q.c || st.sahip.includes(q.k), g = st.kiy == q.k; return `<button data-t="k" data-k="${q.k}" aria-pressed="${g}"${!v && q.c > st.para ? ' aria-disabled="true"' : ''}><i style="background:linear-gradient(${hex(q.l.cap)} 28%,${hex(q.l.shirt)} 28% 42%,${hex(q.l.vest)} 42% 74%,${hex(q.l.pant)} 74%)"></i>${q.ad}<small>${g ? 'Üstünde' : v ? 'Giy' : '₺' + fmt(q.c)}</small></button>`; }).join('') + '</div>';
  }
}
