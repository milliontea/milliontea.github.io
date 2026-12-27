// Ayarlar'daki Kayıt bölümü: Google girişi, bulut durumu, kodla taşıma
import * as K from './kayit.js?v=d33fabe5';
const $ = i => document.getElementById(i), NEDEN = { 'permission-denied': 'Veritabanı kuralı izin vermiyor.', unavailable: 'İnternet bağlantısı yok gibi görünüyor.', 'resource-exhausted': 'Bugünkü ücretsiz kota doldu, yarın kendiliğinden düzelir.' };
const G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.2-3.100-.4-4.600H24v9h12.900c-.6 3-2.300 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
export class Hesap {
  // g: { st, al(kayıt, not), fmt, ipucu(yazı) }
  constructor(g) {
    this.g = g; this.gonderilen = -1; $('mnG').innerHTML = G + 'Google ile giriş yap'; $('mnG').onclick = () => this.gir(); setInterval(() => document.hidden || this.gonder(), 60000); document.addEventListener('visibilitychange', () => document.hidden && this.gonder());
    $('pnI').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b) this[b.dataset.h](b); });
  }
  basla() { return K.basla((u, yeni) => { if (yeni) this.g.al(K.bos()); this.ciz(); if (u) this.gonder(true); }).then(() => this.ciz()).catch(e => console.warn('bulut açılamadı', e.message)); }
  async gonder(hemen) {
    const { st } = this.g; if (!K.bulut.user || !hemen && st.at == this.gonderilen) return; if (this.mesgul) { this.tekrar = true; return; } this.mesgul = true; this.gonderilen = st.at; const w = K.esitle(st); this.durum(); const g = await w; this.mesgul = false; if (K.bulut.hal == 'hata') this.gonderilen = -1; this.durum();
    if (g && K.ileri(g, st)) { this.g.al(g, 'Hesabındaki kaydın yüklendi'); this.gonderilen = st.at; } if (this.tekrar) { this.tekrar = false; this.gonder(); }
  }
  gir() { K.gir().then(() => this.g.ipucu('Giriş yapıldı, kaydın artık hesabında')).catch(e => { if (/popup-closed|cancelled/.test(e.code)) return; console.warn(e.code); this.not(e.code == 'auth/popup-blocked' ? 'Tarayıcı giriş penceresini engelledi. İzin verip tekrar dene.' : 'Giriş yapılamadı, tekrar dene.'); }); }
  cik() { this.gonder(true)?.finally(() => K.cik().then(() => this.not('Çıkış yapıldı. Kaydın bu cihazda duruyor.'))); }
  not(t) { const e = $('hsN'); if (e) e.textContent = t; else this.g.ipucu(t); }
  durum() { const e = $('hsD'); if (!e) return; const b = K.bulut; e.textContent = !b.user ? b.var ? 'Google ile gir, kaydın her cihazda kendiliğinden devam etsin.' : 'İlerlemen bu cihazda kendiliğinden saklanıyor.' : b.hal == 'hata' ? `Hesap kaydı şu an çalışmıyor. ${NEDEN[b.hata] || 'Birazdan yeniden denenecek.'} Kaydın bu cihazda güvende.` : b.hal == 'tamam' ? `Her şey hesabına kendiliğinden kaydediliyor. Son kayıt ${new Date(b.son).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}.` : 'Kaydediliyor…'; }
  ciz() {
    const b = K.bulut, u = b.user, e = $('hsp'); $('mnG').hidden = !b.var || !!u; if (!e) return;
    e.innerHTML = (u ? '<p id="hsU"></p>' : '') + `<p class="n" id="hsD" aria-live="polite"></p>${!b.var ? '' : u ? '<button data-h="cik" class="ince">Hesaptan çık</button>' : `<button data-h="gir" class="goo">${G}Google ile giriş yap</button>`}<details><summary>Kaydı kodla taşı</summary><label for="hsK">Bu kaydın kodu</label><div class="kr"><input id="hsK" readonly><button data-h="kopya">Kopyala</button></div><label for="hsG">Başka yerden kod yükle</label><div class="kr"><input id="hsG" placeholder="Kodu buraya yapıştır" autocomplete="off" autocapitalize="off" spellcheck="false"><button data-h="yukle">Yükle</button></div></details><p class="n" id="hsN" aria-live="polite"></p>`;
    if (u) $('hsU').textContent = u.email || 'Google hesabın bağlı'; $('hsK').value = K.kodla(this.g.st); this.durum();
  }
  async kopya() { const i = $('hsK'); i.value = K.kodla(this.g.st); i.select(); let k = false; try { await navigator.clipboard.writeText(i.value); k = true; } catch (e) { try { k = document.execCommand('copy'); } catch (x) { } } this.not(k ? 'Kod kopyalandı.' : 'Kopyalanamadı. Kodu seçip elle kopyala.'); }
  yukle(b) {
    const o = K.coz($('hsG').value), { st, fmt } = this.g; if (!o) { this.not($('hsG').value.trim() ? 'Bu kod eksik ya da hatalı.' : 'Önce kodu yapıştır.'); return; }
    if (!b.dataset.emin) { b.dataset.emin = 1; b.textContent = 'Evet, yükle'; this.not(`Koddaki kayıt: ${fmt(o.cay)} çay, ₺${fmt(o.para)}. Şu anki ${fmt(st.cay)} çaylık kaydın yerine geçecek.`); return; }
    o.era = Date.now(); this.g.al(o); this.ciz(); this.not('Kayıt yüklendi.'); this.gonder(true);
  }
}
