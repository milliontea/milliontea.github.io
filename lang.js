// Dil: index.html içinde seçilir (?lang=, kayıtlı tercih, cihazın dili, saat dilimi). Metinler yerinde yazılır: Lg('Türkçe', 'English')
import * as C from './cloud-config.js?v=2e083968';
export const PATCH = !!C.PATCH; // patch.gg sürümü (patch.sh)
export const EN = document.documentElement.lang == 'en', Lg = (tr, en) => EN ? en : tr, LOC = EN ? 'en-US' : 'tr-TR', PR = Lg('₺', '$'), yuzde = v => EN ? v + '%' : '%' + v;
// büyük para: 1,25 Mn / 1.25M. Aşağı yuvarlar ki alınamayan şey alınır görünmesin
export const kisa = v => { v = Math.floor(v); if (v < 1e6) return v.toLocaleString(LOC); const [b, a] = v < 1e9 ? [1e6, Lg(' Mn', 'M')] : v < 1e12 ? [1e9, Lg(' Mr', 'B')] : [1e12, Lg(' Tn', 'T')], x = v / b, k = x < 10 ? 100 : x < 100 ? 10 : 1; return (Math.floor(x * k + 1e-6) / k).toLocaleString(LOC) + a; };
export function setLang(v) { try { localStorage.setItem('bir-milyon-cay-dil', v); } catch (e) { } if (PATCH) return location.reload(); const o = /[?&]oda=(\w+)/.exec(location.search); location.replace(location.pathname + '?lang=' + v + (o ? '&oda=' + o[1] : '')); }
