// Birlikte oynamanın patch.gg hâli: Firebase yerine Patch odası. Düğümün x dışındaki her şeyi oyuncunun koltuğunda (setMyData, en çok 2 KB) durur, konum hızlı yoldan (stream) gider.
import { Oda, EN_COK, rasgele } from './oda.js?v=2e083968';
const yz = new TextEncoder(), oy = new TextDecoder();
export class OdaPatch extends Oda {
  constructor(g) { super(g); this.var = !!window.patch; this.xs = new Map(); }
  simdi() { return this.r ? this.r.now() : Date.now(); }
  async baglan(kod) {
    const name = this.g.kunye().a || undefined; let r; try { r = kod ? await patch.rooms.join(kod, { name }) : await patch.rooms.create({ max: EN_COK, keep: 10, name }); } catch (e) { throw e.code == 'room_full' ? new Error('dolu') : e; }
    this.r = r; this.kod = r.code; this.pid = rasgele(8, 'abcdefghijkmnpqrstuvwxyz23456789'); this.xs.clear(); return this.dugum();
  }
  izle() {
    const r = this.r, bak = () => { if (this.on && this.r == r) try { this.esle(this.dugum()); } catch (e) { console.error(e); } }, l = [['player', bak], ['leave', q => { this.xs.delete(q?.id); bak(); }], ['join', () => { bak(); this.xT = 0; this.me.x = ''; }],
      ['stream', (b, kim) => { if (!kim || b.byteLength > 60) return; const x = oy.decode(b), f = this.l.find(f => f.oid == kim); this.xs.set(kim, x); if (f) this.konumAl(f, x); }],
      ['status', () => { const k = r.status != 'connected'; if (k == !!this.kopuk) return; this.kopuk = k; if (!k) { this.hepsi(); bak(); } this.g.degisti(); }],
      ['close', e => { if (this.r != r || !this.on) return; this.r = null; this.cik(); this.g.koptu?.(e?.code); }], ['error', e => console.warn('oda', e?.code)]];
    for (const [t, f] of l) r.on(t, f); this.nab = setInterval(() => { this.me.x = ''; }, 3000); setTimeout(bak); return [() => { clearInterval(this.nab); for (const [t, f] of l) r.off(t, f); }]; // nab: duran oyuncu da arada yerini söyler
  }
  // odadaki herkesin düğümü. Kimlik olarak koltuktaki kısa ad kullanılır, aynı adı ikinci kez alan sayılmaz
  dugum() { const v = {}; if (this.on) v[this.pid] = this.me; for (const p of this.r.players) { const d = p.data; if (p.id == this.r.me.id || !d || typeof d != 'object' || !/^[a-z2-9]{8}$/.test(d.p) || v[d.p] || !d.m || typeof d.m != 'object') continue; v[d.p] = { ...d, m: p.connected === false ? { ...d.m, u: 1 } : d.m, x: this.xs.get(p.id) || d.x, oid: p.id }; } return v; }
  yeniDost(p, q) { const f = super.yeniDost(p, q); f.oid = q.oid; return f; }
  yaz(yer, v) { if (!this.on || !this.r) return; if (yer == 'x') this.r.stream(yz.encode(v)); else this.kt ||= setTimeout(() => this.hepsi(), 70); } // art arda yazılanlar tek seferde gider
  hepsi() { clearTimeout(this.kt); this.kt = 0; this.sonHepsi = Date.now(); if (this.on && this.r) try { this.r.setMyData(JSON.parse(JSON.stringify({ ...this.me, x: this.konum(), p: this.pid }))); } catch (e) { console.warn('oda', e.code || e.message); } }
  kapandi(o) { if (this.on && !o.sh && this.kt) this.hepsi(); super.kapandi(o); } // son bardak kapanıştan önce gitsin, yoksa ötekiler siparişi yarım sanıp bahşişi vermez
  birak() { clearTimeout(this.kt); this.kt = 0; const r = this.r; this.r = null; r?.leave(); }
  kop() { if (this.r) this.birak(); }
  sakla() { } // sayfa yenilenince Patch aynı odaya geri getirir
}
