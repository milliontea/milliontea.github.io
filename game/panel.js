// Ayarlar ve yenilikler. A: ayarlar, cihazda saklanır. Pano aynı anda tek şey gösterir ve oyunu durdurur.
import { YENI } from './yenilik.js';
const KEY = 'bir-milyon-cay-ayar', SKEY = 'bir-milyon-cay-surum', $ = i => document.getElementById(i), TOUCH = matchMedia('(pointer:coarse)').matches, oku = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
export const A = { ses: 70, ugul: 70, kam: 100, ters: false, gor: 'oto', el: 'sol' }; try { const o = JSON.parse(oku(KEY)) || {}; for (const k in A) if (typeof o[k] == typeof A[k]) A[k] = o[k]; } catch (e) { }
export const SURUM = YENI[0].v;
const surgu = (k, ad, a, b) => `<label class="ay"><span>${ad}</span><output>%${A[k]}</output><input type="range" data-k="${k}" min="${a}" max="${b}" step="5" value="${A[k]}" style="--v:${(A[k] - a) / (b - a)}"></label>`;
const anahtar = (k, ad, v) => `<div class="ay"><span id="l-${k}">${ad}</span><button class="anh" role="switch" data-a="${k}" aria-checked="${v}" aria-labelledby="l-${k}"><i></i></button></div>`;
const sec = (k, ad, l) => `<div class="ay"><span id="l-${k}">${ad}</span><div class="sec" role="group" aria-labelledby="l-${k}">${l.map(([v, t]) => `<button data-s="${k}" data-v="${v}" aria-pressed="${A[k] == v}">${t}</button>`).join('')}</div></div>`;
const GOR = { oto: 'Cihaz zorlanınca görüntü kendini ayarlar.', akici: 'Daha hızlı çalışır, uzaktaki ayrıntı azalır.', net: 'En keskin görüntü. Eski telefonlarda yavaşlayabilir.' };
export class Pano {
  // g: { oynuyor(), degisti(k), durum(ac), menu(), sil(), ozet() }
  constructor(g) {
    this.g = g; this.el = $('panel'); this.ic = $('pnI'); this.tur = ''; $('pnK').onclick = () => this.kapat();
    this.ic.addEventListener('input', e => { const i = e.target, k = i.dataset.k; if (!k) return; A[k] = +i.value; i.style.setProperty('--v', (i.value - i.min) / (i.max - i.min)); i.previousElementSibling.textContent = '%' + i.value; this.yaz(k); });
    this.ic.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.a == 'tam') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }); return; } if (d.a) { A[d.a] = !A[d.a]; b.setAttribute('aria-checked', A[d.a]); this.yaz(d.a); } else if (d.s) { A[d.s] = d.v; for (const q of b.parentNode.children) q.setAttribute('aria-pressed', q == b); if (d.s == 'gor') $('gorN').textContent = GOR[d.v]; this.yaz(d.s); } else if (d.i == 'menu') { this.kapat(); g.menu(); } else if (d.i == 'devam') this.kapat(); else if (d.i == 'sor') { $('silB').innerHTML = `<p>${g.ozet()} silinecek. Bu geri alınamaz.</p><div class="iki"><button data-i="vaz">Vazgeç</button><button data-i="sil" class="kir">Evet, sil</button></div>`; $('silB').querySelector('button').focus(); $('silB').scrollIntoView({ block: 'nearest' }); } else if (d.i == 'vaz') this.sor(); else if (d.i == 'sil') { this.kapat(); g.sil(); } });
    document.addEventListener('fullscreenchange', () => { const b = this.ic.querySelector('[data-a=tam]'); b && b.setAttribute('aria-checked', !!document.fullscreenElement); });
  }
  yaz(k) { yaz(KEY, JSON.stringify(A)); this.g.degisti(k); }
  sor() { $('silB').innerHTML = '<button data-i="sor" class="ince">Baştan başla</button>'; }
  ac(tur, oto) { const ilk = !this.tur; if (ilk) this.once = document.activeElement; this.tur = tur; $('pnB').textContent = tur == 'ayar' ? 'Ayarlar' : oto ? 'Oyun güncellendi' : 'Yenilikler'; this.ic.innerHTML = tur == 'ayar' ? this.ayar() : this.yeni(oto); if (tur == 'ayar') this.sor(); this.el.hidden = false; this.ic.scrollTop = 0; if (ilk) this.g.durum(true); $('pnK').focus({ preventScroll: true }); }
  kapat() { if (!this.tur) return; this.tur = ''; this.el.hidden = true; this.g.durum(false); const o = this.once; if (o && o != document.body && o.id != 'bAy') o.focus({ preventScroll: true }); else document.activeElement.blur(); }
  ayar() {
    const oy = this.g.oynuyor();
    return (oy ? '<div class="iki ust"><button data-i="devam">Devam et</button><button data-i="menu" class="ince">Ana menü</button></div>' : '') +
      `<h2>Ses</h2>${surgu('ses', 'Oyun sesleri', 0, 100)}${surgu('ugul', 'Çarşı uğultusu', 0, 100)}` +
      `<h2>Kamera</h2>${surgu('kam', 'Dönüş hızı', 40, 200)}${anahtar('ters', 'Yukarı ve aşağı ters', A.ters)}` +
      `<h2>Görüntü</h2>${sec('gor', 'Kalite', [['oto', 'Otomatik'], ['akici', 'Akıcı'], ['net', 'Net']])}<p class="n" id="gorN">${GOR[A.gor]}</p>${document.fullscreenEnabled ? anahtar('tam', 'Tam ekran', !!document.fullscreenElement) : ''}` +
      `<h2>Kontroller</h2>${TOUCH ? sec('el', 'Yürüme çubuğu', [['sol', 'Solda'], ['sag', 'Sağda']]) + '<p class="n">Parmağını halkanın dışına taşırsan koşarsın. Ekranın öbür yarısı kamerayı çevirir.</p>' : '<dl><dt><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></dt><dd>Yürü (ok tuşları da olur)</dd><dt><kbd>Shift</kbd></dt><dd>Koş</dd><dt><kbd>Fare</kbd></dt><dd>Basılı tutup sürükle, etrafa bak</dd><dt><kbd>E</kbd></dt><dd>Yükseltmeler</dd><dt><kbd>Esc</kbd></dt><dd>Durdur ve ayarlar</dd></dl>'}` +
      '<h2>Kayıt</h2><p class="n">İlerlemen bu cihazda kendiliğinden saklanıyor.</p><div id="silB"></div>';
  }
  yeni(oto) {
    const eski = oto ? YENI.findIndex(n => n.v == oku(SKEY)) : 1, k = eski < 1 ? 1 : eski, bir = n => `<article class="nw"><h3>${n.t}<span>${n.v}</span></h3><small>${n.d}</small><ul>${n.l.map(x => `<li>${x}</li>`).join('')}</ul></article>`, r = YENI.slice(k); yaz(SKEY, SURUM);
    return YENI.slice(0, k).map(bir).join('') + (r.length ? `<h2>Önceki güncellemeler</h2>${r.map(bir).join('')}` : '');
  }
  // yeni sürümde ilk girişte açılır, yeni başlayana gösterilmez
  karsila(oynamis) { if (oku(SKEY) == SURUM) return; if (oynamis) this.ac('yeni', true); else yaz(SKEY, SURUM); }
}
