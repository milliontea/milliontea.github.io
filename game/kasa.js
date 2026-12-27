// Ortak kasa: odadaki herkesin kazancı tek kasada birikir, yükseltmeler oradan alınır. Oda sahibi olmadığı için herkes kendi defterini yazar, kasa bu defterlerin toplamıdır.
// Defter: k kazandırdığı, g harcadığı, d devir (ayrılanların kalanı), h çıkarken alacağı pay, e deftere yeniden başlama sayısı. Pay: sen odadayken kazanılan her paranın eşit bölümü.
// Odaya girerken cepteki para kenarda durur, karışmaz. st.para hep "şimdi çıksam cebimde ne olur" değeridir; sekme kapansa da kayıt doğru kalır.
const S = ['k', 'g', 'd', 'h', 'e'], AN = 'K_', yu = v => Math.round(v * 100) / 100, say = v => typeof v == 'number' && isFinite(v) ? Math.min(1e12, Math.max(-1e12, v)) : 0;
export class Kasa {
  // st: kayıt, g: { l: dostlar, kopuk, yaz(anahtar, değer), degisti() }
  constructor(st) { this.st = st; this.on = false; this.cep = 0; this.b = { k: 0, g: 0, d: 0, h: 0, e: 0 }; }
  basla(oda) { this.oda = oda; this.b = { k: 0, g: 0, d: 0, h: 0, e: 1 }; this.cep = this.st.para; this.on = true; for (const s of S) oda.me.v[AN + s] = this.b[s]; }
  // çıkış: pay cebe geçer
  bitir() { if (!this.on) return 0; const p = this.pay(); this.oda.yaz('v/' + AN + 'h', this.b.h); this.on = false; clearTimeout(this.t); this.t = 0; this.st.para = Math.max(0, Math.floor(this.cep + p)); return Math.floor(p); }
  static oku(v) { const o = {}; for (const s of S) o[s] = say(v?.[AN + s]); return o; }
  get kisi() { return this.oda.kopuk ? 1 : this.oda.l.length + 1; }
  toplam() { if (!this.on) return this.st.para; let t = this.b.k - this.b.g + this.b.d; for (const f of this.oda.l) if (f.ks) t += f.ks.k - f.ks.g + f.ks.d; return Math.max(0, t); }
  pay() { return Math.max(0, Math.min(this.b.h, this.toplam())); }
  // harcanabilecek para: kasa yetmezse cepten tamamlanır
  get var() { return this.on ? Math.floor(this.toplam()) + this.cep : this.st.para; }
  yaz(...l) { for (const s of l) { this.b[s] = yu(this.b[s]); this.oda.me.v[AN + s] = this.b[s]; if (s != 'h') this.oda.yaz('v/' + AN + s, this.b[s]); } this.t ||= setTimeout(() => { this.t = 0; if (this.on && this.oda.on) this.oda.yaz('v/' + AN + 'h', this.b.h); }, 700); this.esit(); }
  esit() { if (this.on) this.st.para = Math.max(0, Math.floor(this.cep + this.pay())); }
  kazan(m) { if (!this.on) { this.st.para += m; return; } this.b.k += m; this.b.h += m / this.kisi; this.yaz('k', 'h'); }
  harca(c) { if (!this.on) { this.st.para -= c; return; } const p = this.toplam(), x = p >= c ? c : this.cep >= c ? 0 : p; this.cep -= c - x; if (x) { this.b.h *= Math.max(0, 1 - x / p); this.b.g += x; this.yaz('g', 'h'); } this.esit(); }
  // dostun defteri değişti: kazandıysa payım artar, harcadıysa azalır. Dönen: { k, g } bu seferki kazanç ve harcama
  dost(f, v) {
    const y = Kasa.oku(v), o = f.ks; f.ks = y; if (!o) return; if (y.e != o.e) { f.ks = null; this.ayrildi(o, this.oda.l.length); f.ks = y; return; }
    const k = y.k - o.k, g = y.g - o.g; if (k > 0) this.b.h += k / (this.oda.l.length + 1); if (g > 0) { const p = this.toplam() + g; this.b.h *= p > 0 ? Math.max(0, 1 - g / p) : 0; } if (k || g) { this.b.h = yu(this.b.h); this.yaz('h'); } return { k: Math.max(0, k), g: Math.max(0, g) };
  }
  // ayrılan payını alıp gider, defterinde kalanı (ya da eksiği) kalan n kişi eşit üstlenir: kasa bozulmaz
  ayrildi(o, n) { const kalan = o.k - o.g + o.d - o.h; this.b.d += kalan / Math.max(1, n); this.yaz('d'); }
  // bağlantı koptuğu için düğümüm silindi: kalanlar beni ayrılmış saydı, payımla yeniden başlarım
  yenile() { const b = this.b; b.d = yu(this.pay()); b.h = b.d; b.k = b.g = 0; b.e++; for (const s of S) this.oda.me.v[AN + s] = b[s]; this.esit(); }
}
export const kasaMi = id => id[1] == '_'; // v içindeki defter ve olay kayıtları (K_, A_, P_...): sipariş kimlikleri 8 harfle başlar
