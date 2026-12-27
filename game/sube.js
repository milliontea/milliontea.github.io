// Şubeler: oyun açıkken her saniye, kapalıyken müdürün seviyesine göre daha yavaş (en çok 8 saat) çay satar.
export const YOK_SAAT = 8, KEY = 'bir-milyon-cay-yok';
export class Subeler {
  // g: { st, hiz() dakikada çay, yok() kapalıyken hız oranı, sat(çay, yokken) }
  constructor(g) { this.g = g; this.son = 0; this.kal = 0; this.yT = 0; }
  damga(n) { if (n - this.yT < 1e4) return; this.yT = n; try { localStorage.setItem(KEY, n); } catch (e) { } }
  // oyuna girince: son oynanıştan bu yana satılanlar. Eski kayıt yüklenince bu cihazda oynanan süre yeniden sayılmaz
  basla() { const n = Date.now(); let y = 0; try { y = +localStorage.getItem(KEY) || 0; } catch (e) { } const b = Math.max(y, this.son, this.g.st.at || 0); this.son = n; this.yT = 0; this.damga(n); if (b && b < n) this.yokken((n - b) / 1000); }
  yokken(sn) { const c = Math.floor(this.g.hiz() * this.g.yok() * Math.min(sn, YOK_SAAT * 3600) / 60); if (c > 0) this.g.sat(c, sn > 60); }
  adim(aralik = 1) { const n = Date.now(), sn = (n - this.son) / 1000; if (sn < aralik) return; this.son = n; this.damga(n); if (sn > 30) return this.yokken(sn); this.kal += this.g.hiz() * sn / 60; const c = Math.floor(this.kal); if (c) { this.kal -= c; this.g.sat(c); } }
}
