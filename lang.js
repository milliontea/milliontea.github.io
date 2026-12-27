// Dil: index.html içinde seçilir (?lang=, kayıtlı tercih, cihazın dili, saat dilimi). Metinler yerinde yazılır: Lg('Türkçe', 'English')
import * as C from './cloud-config.js?v=9361bec1';
export const PATCH = !!C.PATCH; // patch.gg sürümü (patch.sh)
export const EN = document.documentElement.lang == 'en', Lg = (tr, en) => EN ? en : tr, LOC = EN ? 'en-US' : 'tr-TR', PR = Lg('₺', '$'), yuzde = v => EN ? v + '%' : '%' + v;
export function setLang(v) { try { localStorage.setItem('bir-milyon-cay-dil', v); } catch (e) { } if (PATCH) return location.reload(); const o = /[?&]oda=(\w+)/.exec(location.search); location.replace(location.pathname + '?lang=' + v + (o ? '&oda=' + o[1] : '')); }
