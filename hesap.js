// Ayarlar'daki Kayıt bölümü: Google girişi, bulut durumu, kodla taşıma
import { Lg, PR, LOC } from './lang.js?v=12399904';
import * as K from './kayit.js?v=12399904';
const $ = i => document.getElementById(i), NEDEN = { 'permission-denied': Lg('Veritabanı kuralı izin vermiyor.', 'The database rules don’t allow it.'), unavailable: Lg('İnternet bağlantısı yok gibi görünüyor.', 'You seem to be offline.'), 'resource-exhausted': Lg('Bugünkü ücretsiz kota doldu, yarın kendiliğinden düzelir.', 'Today’s free quota is used up. It resets tomorrow.') };
const G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.2-3.100-.4-4.600H24v9h12.900c-.6 3-2.300 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
export class Hesap {
  // g: { st, al(kayıt, not), fmt, ipucu(yazı) }
  constructor(g) {
    this.g = g; this.gonderilen = -1; $('mnG').innerHTML = G + Lg('Google ile giriş yap', 'Sign in with Google'); $('mnG').onclick = () => this.gir(); setInterval(() => document.hidden || this.gonder(), 60000); document.addEventListener('visibilitychange', () => document.hidden && this.gonder());
    $('pnI').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b) this[b.dataset.h](b); });
  }
  basla() { return K.basla((u, yeni) => { if (yeni) this.g.al(K.bos()); this.ciz(); if (u) this.gonder(true); }).then(() => this.ciz()).catch(e => console.warn('bulut açılamadı', e.message)); }
  async gonder(hemen) {
    const { st } = this.g; if (!K.bulut.user || !hemen && st.at == this.gonderilen) return; if (this.mesgul) { this.tekrar = true; return; } this.mesgul = true; this.gonderilen = st.at; const w = K.esitle(st); this.durum(); const g = await w; this.mesgul = false; if (K.bulut.hal == 'hata') this.gonderilen = -1; this.durum();
    if (g && K.ileri(g, st)) { this.g.al(g, Lg('Hesabındaki kaydın yüklendi', 'Loaded the save from your account')); this.gonderilen = st.at; } if (this.tekrar) { this.tekrar = false; this.gonder(); }
  }
  gir() { K.gir().then(() => this.g.ipucu(Lg('Giriş yapıldı, kaydın artık hesabında', 'Signed in. Your save is now in your account'))).catch(e => { if (/popup-closed|cancelled/.test(e.code)) return; console.warn(e.code); this.not(e.code == 'auth/popup-blocked' ? Lg('Tarayıcı giriş penceresini engelledi. İzin verip tekrar dene.', 'Your browser blocked the sign-in window. Allow it and try again.') : Lg('Giriş yapılamadı, tekrar dene.', 'Couldn’t sign in, try again.')); }); }
  cik() { this.gonder(true)?.finally(() => K.cik().then(() => this.not(Lg('Çıkış yapıldı. Kaydın bu cihazda duruyor.', 'Signed out. Your save stays on this device.')))); }
  not(t) { const e = $('hsN'); if (e) e.textContent = t; else this.g.ipucu(t); }
  durum() { const e = $('hsD'); if (!e) return; const b = K.bulut; e.textContent = !b.user ? b.var ? Lg('Google ile gir, kaydın her cihazda kendiliğinden devam etsin.', 'Sign in with Google to continue on any device.') : Lg('İlerlemen bu cihazda kendiliğinden saklanıyor.', 'Your progress is saved on this device automatically.') : b.hal == 'hata' ? `${Lg('Hesap kaydı şu an çalışmıyor.', 'Account saving isn’t working right now.')} ${NEDEN[b.hata] || Lg('Birazdan yeniden denenecek.', 'It will try again soon.')} ${Lg('Kaydın bu cihazda güvende.', 'Your save is safe on this device.')}` : b.hal == 'tamam' ? `${Lg('Her şey hesabına kendiliğinden kaydediliyor. Son kayıt', 'Everything saves to your account automatically. Last saved')} ${new Date(b.son).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' })}.` : Lg('Kaydediliyor…', 'Saving…'); }
  ciz() {
    const b = K.bulut, u = b.user, e = $('hsp'); $('mnG').hidden = !b.var || !!u; if (!e) return;
    e.innerHTML = (u ? '<p id="hsU"></p>' : '') + `<p class="n" id="hsD" aria-live="polite"></p>${!b.var ? '' : u ? `<button data-h="cik" class="ince">${Lg('Hesaptan çık', 'Sign out')}</button>` : `<button data-h="gir" class="goo">${G}${Lg('Google ile giriş yap', 'Sign in with Google')}</button>`}<details><summary>${Lg('Kaydı kodla taşı', 'Move your save with a code')}</summary><label for="hsK">${Lg('Bu kaydın kodu', 'Code for this save')}</label><div class="kr"><input id="hsK" readonly><button data-h="kopya">${Lg('Kopyala', 'Copy')}</button></div><label for="hsG">${Lg('Başka yerden kod yükle', 'Load a code from elsewhere')}</label><div class="kr"><input id="hsG" placeholder="${Lg('Kodu buraya yapıştır', 'Paste the code here')}" autocomplete="off" autocapitalize="off" spellcheck="false"><button data-h="yukle">${Lg('Yükle', 'Load')}</button></div></details><p class="n" id="hsN" aria-live="polite"></p>`;
    if (u) $('hsU').textContent = u.email || Lg('Google hesabın bağlı', 'Google account connected'); $('hsK').value = K.kodla(this.g.st); this.durum();
  }
  async kopya() { const i = $('hsK'); i.value = K.kodla(this.g.st); i.select(); let k = false; try { await navigator.clipboard.writeText(i.value); k = true; } catch (e) { try { k = document.execCommand('copy'); } catch (x) { } } this.not(k ? Lg('Kod kopyalandı.', 'Code copied.') : Lg('Kopyalanamadı. Kodu seçip elle kopyala.', 'Couldn’t copy. Select the code and copy it yourself.')); }
  yukle(b) {
    const o = K.coz($('hsG').value), { st, fmt } = this.g; if (!o) { this.not($('hsG').value.trim() ? Lg('Bu kod eksik ya da hatalı.', 'This code is incomplete or wrong.') : Lg('Önce kodu yapıştır.', 'Paste the code first.')); return; }
    if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = Lg('Evet, yükle', 'Yes, load it'); this.not(Lg(`Koddaki kayıt: ${fmt(o.cay)} çay, ${PR}${fmt(o.para)}. Şu anki ${fmt(st.cay)} çaylık kaydın yerine geçecek.`, `This code holds ${fmt(o.cay)} teas and ${PR}${fmt(o.para)}. It will replace your current save of ${fmt(st.cay)} teas.`)); return; }
    o.era = Date.now(); this.g.al(o); this.ciz(); this.not(Lg('Kayıt yüklendi.', 'Save loaded.')); this.gonder(true);
  }
}
