// Kayıt: cihaz (iki kopya), taşınabilir kod ve isteğe bağlı bulut (Google girişi)
import { UP, KIY } from './dukkan.js?v=d33fabe5'; import { FIREBASE } from './cloud-config.js?v=d33fabe5';
const KEY = 'bir-milyon-cay-v1', BAK = KEY + '-yedek', UID = 'bir-milyon-cay-uid', PRE = 'CAY1.', num = (x, m = 1e15) => typeof x == 'number' && isFinite(x) && x > 0 ? Math.min(m, Math.floor(x)) : 0;
export const bos = () => ({ cay: 0, para: 0, up: {}, sahip: [], kiy: 'klasik', cirCay: 0, olay: 0, noel: 0, yil: 0, era: 0, at: 0 });
// dışarıdan gelen her kayıt buradan geçer: yalnız bilinen alanlar. era: son sıfırlama ya da kod yükleme anı, at: son değişiklik
export function temiz(o) { if (!o || typeof o != 'object' || Array.isArray(o)) return null; const s = bos(), up = o.up || {}; for (const k of ['cay', 'para', 'cirCay', 'olay', 'noel', 'yil', 'era']) s[k] = num(o[k]); s.at = Math.min(Date.now(), num(o.at)); for (const u of UP) { const l = num(up[u.k], u.c.length); if (l) s.up[u.k] = l; } if (Array.isArray(o.sahip)) s.sahip = KIY.filter(q => q.c && o.sahip.includes(q.k)).map(q => q.k); if (s.sahip.includes(o.kiy)) s.kiy = o.kiy; return s; }
export const ileri = (a, b) => a.era != b.era ? a.era > b.era : a.cay != b.cay ? a.cay > b.cay : a.at > b.at;
const ozet = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
export const kodla = s => { const t = btoa(JSON.stringify(temiz(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return PRE + t + '.' + ozet(t); };
export function coz(c) { try { c = c.replace(/\s+/g, ''); if (!c.startsWith(PRE)) return null; const [t, h] = c.slice(PRE.length).split('.'); return ozet(t) == h ? temiz(JSON.parse(atob(t.replace(/-/g, '+').replace(/_/g, '/')))) : null; } catch (e) { return null; } }
export function oku() { for (const k of [KEY, BAK]) try { const s = temiz(JSON.parse(localStorage.getItem(k))); if (s) return s; } catch (e) { } return bos(); }
let n = 0; export function yaz(s, hemen) { try { const j = JSON.stringify(temiz(s)); localStorage.setItem(KEY, j); if (hemen || n++ % 12 == 0) localStorage.setItem(BAK, j); } catch (e) { } }

// ---- bulut: cloud-config.js null ise hiç yüklenmez ----
export const bulut = { var: false, user: null, hal: '', son: 0, hata: '' }; let F, auth, db;
export async function basla(kim) { if (!FIREBASE) return; F = await import('./firebase.min.js?v=d33fabe5'); const { emu, ...cfg } = FIREBASE, app = F.initializeApp(cfg); auth = F.getAuth(app); db = F.getFirestore(app); if (emu) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); bulut.dene = t => F.signInWithCredential(auth, F.GoogleAuthProvider.credential(t)); } bulut.var = true; F.onAuthStateChanged(auth, u => { bulut.user = u; let yeni = false; if (u) try { const o = localStorage.getItem(UID); yeni = !!o && o != u.uid; localStorage.setItem(UID, u.uid); } catch (e) { } kim(u, yeni); }); }
export const gir = () => F.signInWithPopup(auth, new F.GoogleAuthProvider()); // tıklama içinden, beklemeden çağrılmalı
export const cik = () => F.signOut(auth);
// Buluttaki ileriyse onu döndürür, değilse eldekini yazar. Tek işlemde olduğu için iki cihaz birbirini ezmez.
export async function esitle(s) { if (!bulut.user) return null; const r = F.doc(db, 'cay', bulut.user.uid), ben = temiz(s); bulut.hal = 'mesgul'; try { const g = await F.runTransaction(db, async t => { const q = await t.get(r), o = q.exists() ? coz(q.data().d) : null; if (o && ileri(o, ben)) return o; if (!o || ileri(ben, o)) t.set(r, { d: kodla(ben), at: F.serverTimestamp() }); return null; }); bulut.hal = 'tamam'; bulut.hata = ''; bulut.son = Date.now(); return g; } catch (e) { bulut.hal = 'hata'; bulut.hata = String(e.code || e.message || '').replace('firestore/', '').slice(0, 60); console.warn('bulut kaydı', e.code || e.message); return null; } }
