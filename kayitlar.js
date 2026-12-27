// Kayıtlar: otomatik kaydın yanında oyuncunun kendi aldığı 3 kayıt. Cihazda durur; Patch'te giriş yapılmışsa hesaba da gider (kayit.js yuvaEsitle)
import { Lg, PR, kisa, LOC } from './lang.js?v=db4efe97'; import * as K from './kayit.js?v=db4efe97';
const $ = i => document.getElementById(i), KEY = 'bir-milyon-cay-yuva', SON = KEY + '-son';
const ad = i => Lg('Kayıt ', 'Save ') + (i + 1), saat = t => new Date(t).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }), tarih = t => new Date(t).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + saat(t);
export class Kayitlar {
  // g: { st, al(kayıt), fmt, oynuyor(), devam(), sec(), gonder() }
  constructor(g) { this.g = g; this.sor = null; try { this.l = K.yuvaTemiz(JSON.parse(localStorage.getItem(KEY))); } catch (e) { this.l = K.yuvaTemiz(); } try { this.son = +(localStorage.getItem(SON) ?? -1); } catch (e) { this.son = -1; } $('pnI').addEventListener('click', e => { const b = e.target.closest('[data-y]'); if (b) this[b.dataset.y](+b.dataset.n); }); }
  dolu(i) { return this.l[i]?.d ? K.coz(this.l[i].d) : null; }
  bos_() { return !(this.g.st.cay || this.g.st.para); }
  yaz() { try { localStorage.setItem(KEY, JSON.stringify(this.l)); localStorage.setItem(SON, this.son); return true; } catch (e) { return false; } }
  secili(i) { this.son = i; this.yaz(); }
  // Esc panosundaki Kaydet: son kullanılan yuvaya, yoksa ilk boşa yazar; hepsi doluysa oyuncu seçsin
  hizli() { if (this.bos_()) return this.not(Lg('Henüz kaydedilecek bir ilerleme yok.', 'There’s no progress to save yet.')); let i = this.dolu(this.son) ? this.son : [0, 1, 2].findIndex(i => !this.dolu(i)); if (i < 0) { this.g.sec(); this.not(Lg('Bütün kayıtlar dolu. Hangisinin üzerine yazılacağını seç.', 'All saves are full. Choose one to overwrite.')); return; } this.koy(i); }
  async koy(i) {
    const at = Date.now(); this.l[i] = { d: K.kodla(this.g.st), at }; this.son = i; const ok = this.yaz(); K.yaz(this.g.st, true); this.sor = null; this.ciz();
    if (!ok) return this.not(Lg('Kaydedilemedi. Tarayıcın bu sitenin kayıt tutmasına izin vermiyor olabilir.', 'Couldn’t save. Your browser may be blocking storage for this site.')); const t = Lg(`${ad(i)} kaydedildi, saat ${saat(at)}.`, `Saved to ${ad(i)} at ${saat(at)}.`); this.not(t);
    if (K.bulut.user) { await Promise.all([this.g.gonder(), this.esitle()]); if (K.bulut.hal == 'hata' || this.hata) this.not(t + Lg(' Hesabına şu an ulaşılamadı, kaydın bu cihazda güvende.', ' Your account can’t be reached right now, but the save is safe on this device.')); }
  }
  kaydet(i) { if (this.bos_()) return this.not(Lg('Henüz kaydedilecek bir ilerleme yok.', 'There’s no progress to save yet.')); if (this.dolu(i) && i != this.son && !(this.sor?.i == i && this.sor.y == 'kaydet')) return this.onay(i, 'kaydet'); this.koy(i); }
  yukle(i) { const o = this.dolu(i); if (!o) return; if (!this.bos_() && !(this.sor?.i == i && this.sor.y == 'yukle')) return this.onay(i, 'yukle'); this.sor = null; o.era = o.at = Date.now(); this.son = i; this.yaz(); this.g.al(o); this.g.gonder(); this.ciz(); this.not(Lg(`${ad(i)} yüklendi.`, `${ad(i)} loaded.`)); }
  sil(i) { if (!(this.sor?.i == i && this.sor.y == 'sil')) return this.onay(i, 'sil'); this.sor = null; this.l[i] = { d: '', at: Date.now() }; if (this.son == i) this.son = -1; this.yaz(); this.ciz(); this.not(Lg(`${ad(i)} silindi.`, `${ad(i)} deleted.`)); this.esitle(); }
  onay(i, y) { this.sor = { i, y }; this.ciz(); this.not(''); $('kyP')?.querySelector(`[data-y=${y}][data-n="${i}"]`)?.focus(); }
  vaz() { this.sor = null; this.ciz(); }
  devam() { this.g.devam(); }
  not(t) { const e = $('kyN'); if (e) e.textContent = t; }
  // başka hesap girince eskisinin kayıtları görünmesin
  temizle() { this.l = K.yuvaTemiz(); this.son = -1; this.yaz(); this.ciz(); }
  async esitle() { if (!K.bulut.user) return; try { const r = await K.yuvaEsitle(this.l); this.l = K.birles(this.l, r); this.hata = 0; this.yaz(); if (!this.sor) this.ciz(true); } catch (e) { this.hata = 1; console.warn('kayıtlar', e.code || e.message); } }
  ciz(sakin) {
    const e = $('kyP'); if (!e) return; const { st, fmt } = this.g, oz = o => `${fmt(o.cay)} ${Lg('çay', 'teas')}, ${PR}${kisa(o.para)}`, yazi = $('kyN')?.textContent, bos = this.bos_();
    const yuva = i => { const o = this.dolu(i), s = this.sor?.i == i && this.sor.y; return `<article class="yv${o ? '' : ' bos'}"><h3>${ad(i)}${o && i == this.son ? `<span>${Lg('son kullanılan', 'last used')}</span>` : ''}</h3>` + (o ? `<p>${oz(o)}</p><small>${tarih(this.l[i].at)}</small>` : `<p class="n">${Lg('Boş', 'Empty')}</p>`) +
      (s ? `<p class="soru">${s == 'yukle' ? Lg(`Şu anki oyunun (${oz(st)}) yerine bu kayıt açılacak.`, `This will replace your current game (${oz(st)}).`) : s == 'sil' ? Lg('Bu kayıt silinecek. Geri alınamaz.', 'This save will be deleted. This can’t be undone.') : Lg('Bu kaydın üzerine şu anki oyunun yazılacak.', 'Your current game will overwrite this save.')}</p><div class="yb"><button data-y="${s}" data-n="${i}" class="kir">${s == 'yukle' ? Lg('Evet, yükle', 'Yes, load it') : s == 'sil' ? Lg('Evet, sil', 'Yes, delete') : Lg('Evet, kaydet', 'Yes, save')}</button><button data-y="vaz" class="ince">${Lg('Vazgeç', 'Cancel')}</button></div>`
        : `<div class="yb">${o ? `<button data-y="yukle" data-n="${i}">${Lg('Yükle', 'Load')}</button>` : ''}<button data-y="kaydet" data-n="${i}" class="ince"${bos ? ' disabled' : ''}>${o ? Lg('Üzerine kaydet', 'Overwrite') : Lg('Buraya kaydet', 'Save here')}</button>${o ? `<button data-y="sil" data-n="${i}" class="ince">${Lg('Sil', 'Delete')}</button>` : ''}</div>`) + '</article>'; };
    e.innerHTML = `<h2>${Lg('Şu anki oyun', 'Current game')}</h2><article class="yv"><p><b>${bos ? Lg('Yeni oyun', 'New game') : oz(st)}</b></p><small>${bos ? Lg('Oynamaya başlayınca ilerlemen kendiliğinden kaydedilir.', 'Your progress saves automatically once you start.') : Lg('Kendiliğinden kaydediliyor', 'Saves automatically') + (st.at ? Lg('. Son kayıt: ', '. Last saved: ') + tarih(st.at) : '')}</small><div class="yb"><button data-y="devam">${this.g.oynuyor() ? Lg('Oyuna dön', 'Back to game') : bos ? Lg('Oyuna başla', 'Start playing') : Lg('Oyuna devam et', 'Continue game')}</button></div></article><h2>${Lg('Kayıtların', 'Your saves')}</h2><p class="n" id="kyN" role="status"></p>${[0, 1, 2].map(yuva).join('')}`; if (sakin && yazi) this.not(yazi);
  }
}
