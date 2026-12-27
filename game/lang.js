// Dil: index.html içinde seçilir (?lang=, kayıtlı tercih, cihazın dili, saat dilimi). Metinler yerinde yazılır: Lg('Türkçe', 'English')
export const EN = document.documentElement.lang == 'en', Lg = (tr, en) => EN ? en : tr, LOC = EN ? 'en-US' : 'tr-TR', PR = Lg('₺', '$'), yuzde = v => EN ? v + '%' : '%' + v;
export function setLang(v) { try { localStorage.setItem('bir-milyon-cay-dil', v); } catch (e) { } location.replace(location.pathname + '?lang=' + v); }
