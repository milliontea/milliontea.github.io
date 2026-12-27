// Yılbaşı mevsimi: 20 Aralık - 7 Ocak. TARIH (ms) yalnız denemeler için saati kaydırır.
export const simdi = () => new Date(Date.now() + (window.TARIH || 0));
const d = simdi(); export const YIL = d.getMonth() == 11 && d.getDate() >= 20 || d.getMonth() == 0 && d.getDate() <= 7;
