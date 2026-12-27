// "Arkadaşınla oyna" penceresi: oda aç, koda gir, paylaş
import { Lg, PR, PATCH } from './lang.js?v=9361bec1'; import { kodTemiz, adTemiz, RENKLER, LAFLAR, EN_COK } from './oda.js?v=9361bec1';
const $ = i => document.getElementById(i), AD = 'bir-milyon-cay-ad', TOUCH = matchMedia('(pointer:coarse)').matches;
const adres = k => { const u = new URL(location.href); k ? u.searchParams.set('oda', k) : u.searchParams.delete('oda'); return u; };
let dv = ''; // Patch'te davet adresle değil getLaunch ile gelir; sayfa yenilenince içinde olunan oda da böyle döner
export const davetOku = async () => { if (PATCH && window.patch) try { dv = kodTemiz((await patch.getLaunch())?.room); } catch (e) { } };
const adresle = k => PATCH ? dv = k ? dv : '' : history.replaceState(null, '', adres(k));
export const davet = () => PATCH ? dv : kodTemiz(new URLSearchParams(location.search).get('oda'));
export const adim = () => { try { return adTemiz(localStorage.getItem(AD)); } catch (e) { return ''; } };
export class OdaPano {
  // g: { oda, girdi(), hesapAd() }
  constructor(g) {
    this.g = g; $('mnO').hidden = !g.oda.var; $('pnI').addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b) this[b.dataset.o](b); }); $('pnI').addEventListener('keydown', e => { if (e.key == 'Enter' && e.target.id == 'odG') this.katil(); });
  }
  ciz() {
    const e = $('odP'), o = this.g.oda, c = $('odaC'); c.hidden = !o.on; document.documentElement.classList.toggle('oda', o.on); if (o.on) { c.lastElementChild.textContent = `${o.l.length + 1}/${EN_COK}`; c.classList.toggle('kop', !!o.kopuk); } if (!e) return;
    if (!o.on) {
      const d = davet(), ad = adim() || adTemiz((this.g.hesapAd() || '').split(' ')[0]);
      e.innerHTML = `<p>${d ? Lg('Bir arkadaşın seni odasına çağırıyor.', 'A friend is inviting you to their room.') : Lg('Aynı çarşıda birlikte çay dağıtın, 2 ile 4 kişi. Müşteriler, sürprizler ve kazanılan para ortak. Cebindeki para sende durur, çıkarken kasadaki payını alırsın.', 'Serve tea together in the same bazaar, 2 to 4 players. Customers, surprises and earnings are shared. The money you already have stays yours, and you take your share of the till when you leave.')}</p><label for="odA">${Lg('Arkadaşlarının göreceği ad', 'Name your friends will see')}</label><div class="kr"><input id="odA" maxlength="12" autocomplete="off" spellcheck="false" placeholder="${Lg('Usta', 'Master')}"></div>` +
        (d ? `<button data-o="katil" class="tam">${Lg('Odaya katıl', 'Join the room')}</button><input id="odG" type="hidden"><button data-o="kur" class="ince tam">${Lg('Kendi odamı aç', 'Open my own room')}</button>` : `<button data-o="kur" class="tam">${Lg('Oda aç', 'Open a room')}</button><h2>${Lg('Arkadaşın oda açtıysa', 'Friend already has a room?')}</h2><label for="odG">${Lg('6 harfli oda kodu', '6-letter room code')}</label><div class="kr"><input id="odG" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false"><button data-o="katil">${Lg('Katıl', 'Join')}</button></div>`) + '<p class="n" id="odN" aria-live="polite"></p>';
      $('odA').value = ad; $('odG').value = d;
    } else {
      e.innerHTML = `<p>${Lg('Oda kodu', 'Room code')}</p><output id="odK">${o.kod}</output><button data-o="paylas" class="tam">${TOUCH && navigator.share && !PATCH ? Lg('Linki gönder', 'Send the link') : Lg('Linki kopyala', 'Copy the link')}</button><p class="n" id="odN" aria-live="polite">${o.kopuk ? Lg('Bağlantı koptu, yeniden bağlanıyor…', 'Connection lost, reconnecting…') : o.l.length ? '' : Lg('Linki arkadaşına gönder. Bastığı an çarşıda yanında belirir.', 'Send the link to a friend. They appear in the bazaar as soon as they open it.')}</p><h2>${Lg('Ortak kasa', 'Shared till')}</h2><p class="kasa"><b id="odT"></b><span id="odH"></span></p><h2>${Lg('Çarşıdakiler', 'In the bazaar')}</h2><ul id="odL"></ul><h2>${Lg('Seslen', 'Call out')}</h2><div class="laf">${LAFLAR.map((t, i) => `<button data-o="seslen" data-n="${i}" class="ince">${TOUCH ? '' : `<kbd>${i + 1}</kbd>`}${t}</button>`).join('')}</div><button data-o="ayril" class="ince tam">${Lg('Odadan ayrıl', 'Leave the room')}</button>`;
      for (const f of [{ ad: (o.me.m.a || Lg('Usta', 'Master')) + Lg(' (sen)', ' (you)'), s: o.me.m.s }, ...o.l]) { const li = document.createElement('li'); li.textContent = f.ad + (f.u ? Lg(', birazdan döner', ', away') : ''); li.style.setProperty('--c', RENKLER[f.s]); $('odL').append(li); }
      this.kasa();
    }
  }
  kasa() { const k = this.g.kasa, e = $('odT'); if (!e || !k.on) return; e.textContent = PR + this.g.fmt(k.toplam()); $('odH').textContent = Lg(`Payın ${PR}${this.g.fmt(k.pay())}, cebinde ${PR}${this.g.fmt(k.cep)}`, `Your share ${PR}${this.g.fmt(k.pay())}, in your pocket ${PR}${this.g.fmt(k.cep)}`); }
  not(t) { const e = $('odN'); if (e) e.textContent = t; }
  async baglan(kod) {
    const ad = adTemiz($('odA').value); try { localStorage.setItem(AD, ad); } catch (e) { } this.ad = ad; const l = [...$('odP').querySelectorAll('button')]; l.forEach(b => b.disabled = true); this.not(Lg('Bağlanıyor…', 'Connecting…'));
    try { await this.g.oda.gir(kod); adresle(this.g.oda.kod); this.ciz(); this.g.girdi(!kod); } catch (e) { console.warn('oda', e.code || e.message); l.forEach(b => b.disabled = false); this.not(e.message == 'dolu' ? Lg('Bu oda dolu, en çok 4 kişi oynayabilir.', 'This room is full. Up to 4 people can play.') : e.code == 'room_not_found' ? Lg('Bu oda artık yok. Yeni bir oda açabilirsin.', 'This room is gone. You can open a new one.') : e.code == 'room_needs_update' ? Lg('Oyunun yeni sürümü var. Sayfayı yenileyip tekrar dene.', 'There’s a newer version of the game. Refresh the page and try again.') : Lg('Bağlanamadı. İnternetini kontrol edip tekrar dene.', 'Couldn’t connect. Check your internet and try again.')); }
  }
  kur() { this.baglan(''); }
  katil() { const k = kodTemiz($('odG').value); k ? this.baglan(k) : this.not(Lg('Kod 6 harf ya da rakam olmalı.', 'The code has 6 letters or digits.')); }
  async paylas() { if (PATCH) { try { const { link, copied } = await this.g.oda.r.invite(); this.not(copied ? Lg('Link kopyalandı, arkadaşına yapıştır.', 'Link copied, paste it to your friend.') : link); } catch (e) { this.not(Lg('Link alınamadı. Arkadaşın oda koduyla da girebilir.', 'Couldn’t get the link. Your friend can also use the room code.')); } return; } const url = adres(this.g.oda.kod); url.searchParams.delete('lang'); const text = Lg('Bir Milyon Çay’da çarşıda bekliyorum, gel!', 'I’m in the One Million Teas bazaar, join me!'); if (TOUCH && navigator.share) { try { await navigator.share({ text, url: url.href }); return; } catch (e) { if (e.name == 'AbortError') return; } } try { await navigator.clipboard.writeText(url.href); this.not(Lg('Link kopyalandı, arkadaşına yapıştır.', 'Link copied, paste it to your friend.')); } catch (e) { this.not(url.href); } }
  seslen(b) { this.g.seslen(+b.dataset.n); }
  ayril() { this.g.oda.cik(); adresle(''); this.ciz(); }
}
