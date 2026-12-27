// Ayarlar ve yenilikler. A: ayarlar, cihazda saklanır. Pano aynı anda tek şey gösterir ve oyunu durdurur.
import { Lg, EN, yuzde, setLang } from './lang.js?v=1d534784';
import { YENI } from './yenilik.js?v=1d534784';
const KEY = 'bir-milyon-cay-ayar', SKEY = 'bir-milyon-cay-surum', $ = i => document.getElementById(i), TOUCH = matchMedia('(pointer:coarse)').matches, oku = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
export const A = { ses: 70, ugul: 70, kam: 100, ters: false, gor: 'oto', el: 'sol' }; try { const o = JSON.parse(oku(KEY)) || {}; for (const k in A) if (typeof o[k] == typeof A[k]) A[k] = o[k]; } catch (e) { }
export const SURUM = YENI[0].v;
const surgu = (k, ad, a, b) => `<label class="ay"><span>${ad}</span><output>${yuzde(A[k])}</output><input type="range" data-k="${k}" min="${a}" max="${b}" step="5" value="${A[k]}" style="--v:${(A[k] - a) / (b - a)}"></label>`;
const anahtar = (k, ad, v) => `<div class="ay"><span id="l-${k}">${ad}</span><button class="anh" role="switch" data-a="${k}" aria-checked="${v}" aria-labelledby="l-${k}"><i></i></button></div>`;
const sec = (k, ad, l) => `<div class="ay"><span id="l-${k}">${ad}</span><div class="sec" role="group" aria-labelledby="l-${k}">${l.map(([v, t]) => `<button data-s="${k}" data-v="${v}" aria-pressed="${A[k] == v}">${t}</button>`).join('')}</div></div>`;
const GOR = { oto: Lg('Cihaz zorlanınca görüntü kendini ayarlar.', 'Adjusts itself when your device struggles.'), akici: Lg('Daha hızlı çalışır, uzaktaki ayrıntı azalır.', 'Runs faster with less detail in the distance.'), net: Lg('En keskin görüntü. Eski telefonlarda yavaşlayabilir.', 'The sharpest picture. May slow down older phones.') };
export class Pano {
  // g: { oynuyor(), degisti(k), durum(ac), menu(), sil(), ozet(), acildi(tur) }
  constructor(g) {
    this.g = g; this.el = $('panel'); this.ic = $('pnI'); this.tur = ''; $('pnK').onclick = () => this.kapat();
    this.ic.addEventListener('input', e => { const i = e.target, k = i.dataset.k; if (!k) return; A[k] = +i.value; i.style.setProperty('--v', (i.value - i.min) / (i.max - i.min)); i.previousElementSibling.textContent = yuzde(i.value); this.yaz(k); });
    this.ic.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.dil) { if ((d.dil == 'en') != EN) setLang(d.dil); return; } if (d.a == 'tam') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }); return; } if (d.a) { A[d.a] = !A[d.a]; b.setAttribute('aria-checked', A[d.a]); this.yaz(d.a); } else if (d.s) { A[d.s] = d.v; for (const q of b.parentNode.children) q.setAttribute('aria-pressed', q == b); if (d.s == 'gor') $('gorN').textContent = GOR[d.v]; this.yaz(d.s); } else if (d.i == 'menu') { this.kapat(); g.menu(); } else if (d.i == 'devam') this.kapat(); else if (d.i == 'oda') this.ac('oda'); else if (d.i == 'sor') { $('silB').innerHTML = `<p>${g.ozet()}${Lg(' silinecek. Bu geri alınamaz.', ' will be deleted. This can’t be undone.')}</p><div class="iki"><button data-i="vaz">${Lg('Vazgeç', 'Cancel')}</button><button data-i="sil" class="kir">${Lg('Evet, sil', 'Yes, delete')}</button></div>`; $('silB').querySelector('button').focus(); $('silB').scrollIntoView({ block: 'nearest' }); } else if (d.i == 'vaz') this.sor(); else if (d.i == 'sil') { this.kapat(); g.sil(); } });
    document.addEventListener('fullscreenchange', () => { const b = this.ic.querySelector('[data-a=tam]'); b && b.setAttribute('aria-checked', !!document.fullscreenElement); });
  }
  yaz(k) { yaz(KEY, JSON.stringify(A)); this.g.degisti(k); }
  sor() { $('silB').innerHTML = Lg('<button data-i="sor" class="ince">Baştan başla</button>', '<button data-i="sor" class="ince">Start over</button>'); }
  ac(tur, oto) { const ilk = !this.tur; if (ilk) this.once = document.activeElement; this.tur = tur; $('pnB').textContent = tur == 'ayar' ? Lg('Ayarlar', 'Settings') : tur == 'oda' ? Lg('Arkadaşınla oyna', 'Play with friends') : oto ? Lg('Oyun güncellendi', 'Game updated') : Lg('Yenilikler', 'What’s new'); this.ic.innerHTML = tur == 'ayar' ? this.ayar() : tur == 'oda' ? '<div id="odP"></div>' : this.yeni(oto); if (tur == 'ayar') this.sor(); this.g.acildi(tur); this.el.hidden = false; this.ic.scrollTop = 0; if (ilk) this.g.durum(true); $('pnK').focus({ preventScroll: true }); }
  kapat() { if (!this.tur) return; this.tur = ''; this.el.hidden = true; this.g.durum(false); const o = this.once; if (o && o != document.body && o.id != 'bAy') o.focus({ preventScroll: true }); else document.activeElement.blur(); }
  ayar() {
    const oy = this.g.oynuyor(), dil = `<h2>${Lg('Dil', 'Language')}</h2><div class="sec" role="group" aria-label="Dil, Language"><button data-dil="tr" lang="tr" aria-pressed="${!EN}">Türkçe</button><button data-dil="en" lang="en" aria-pressed="${EN}">English</button></div>`;
    return (oy ? `<div class="iki ust"><button data-i="devam">${Lg('Devam et', 'Resume')}</button><button data-i="menu" class="ince">${Lg('Ana menü', 'Main menu')}</button></div>${this.g.oda() ? `<button data-i="oda" class="ince tam">${Lg('Arkadaşınla oyna', 'Play with friends')}</button>` : ''}` : '') +
      `<h2>${Lg('Ses', 'Sound')}</h2>${surgu('ses', Lg('Oyun sesleri', 'Game sounds'), 0, 100)}${surgu('ugul', Lg('Çarşı uğultusu', 'Bazaar ambience'), 0, 100)}` +
      `<h2>${Lg('Kamera', 'Camera')}</h2>${surgu('kam', Lg('Dönüş hızı', 'Turn speed'), 40, 200)}${anahtar('ters', Lg('Yukarı ve aşağı ters', 'Invert up and down'), A.ters)}` +
      `<h2>${Lg('Görüntü', 'Graphics')}</h2>${sec('gor', Lg('Kalite', 'Quality'), [['oto', Lg('Otomatik', 'Auto')], ['akici', Lg('Akıcı', 'Smooth')], ['net', Lg('Net', 'Sharp')]])}<p class="n" id="gorN">${GOR[A.gor]}</p>${document.fullscreenEnabled ? anahtar('tam', Lg('Tam ekran', 'Full screen'), !!document.fullscreenElement) : ''}` +
      `<h2>${Lg('Kontroller', 'Controls')}</h2>${TOUCH ? sec('el', Lg('Yürüme çubuğu', 'Movement stick'), [['sol', Lg('Solda', 'Left')], ['sag', Lg('Sağda', 'Right')]]) + Lg('<p class="n">Parmağını halkanın dışına taşırsan koşarsın. Ekranın öbür yarısı kamerayı çevirir.</p>', '<p class="n">Drag past the ring to run. The other half of the screen turns the camera.</p>') : `<dl><dt><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></dt><dd>${Lg('Yürü (ok tuşları da olur)', 'Walk (arrow keys work too)')}</dd><dt><kbd>Shift</kbd></dt><dd>${Lg('Koş', 'Run')}</dd><dt><kbd>${Lg('Fare', 'Mouse')}</kbd></dt><dd>${Lg('Oynat, etrafa bak', 'Move to look around')}</dd><dt><kbd>E</kbd></dt><dd>${Lg('Yükseltmeler', 'Upgrades')}</dd><dt><kbd>Esc</kbd></dt><dd>${Lg('Durdur, imleci serbest bırak', 'Pause and free the cursor')}</dd></dl>`}` +
      dil + `<h2>${Lg('Kayıt', 'Save')}</h2><div id="hsp"></div><div id="silB"></div>`;
  }
  yeni(oto) {
    const eski = oto ? YENI.findIndex(n => n.v == oku(SKEY)) : 1, k = eski < 1 ? 1 : eski, bir = n => `<article class="nw"><h3>${n.t}<span>${n.v}</span></h3><small>${n.d}</small><ul>${n.l.map(x => `<li>${x}</li>`).join('')}</ul></article>`, r = YENI.slice(k); yaz(SKEY, SURUM);
    return YENI.slice(0, k).map(bir).join('') + (r.length ? `<h2>${Lg('Önceki güncellemeler', 'Earlier updates')}</h2>${r.map(bir).join('')}` : '');
  }
  // yeni sürümde ilk girişte açılır, yeni başlayana gösterilmez
  karsila(oynamis) { if (oku(SKEY) == SURUM) return; if (oynamis) this.ac('yeni', true); else yaz(SKEY, SURUM); }
}
