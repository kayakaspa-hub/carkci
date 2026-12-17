// İngilizce Telaffuz — müfredatın 5 ana bölümü ve her bölümün üniteleri (yalnızca düzen verisi).
// Dersler js/alfabe.js (harfler) ve js/mufredat.js (seviye numarasıyla) dosyalarından gelir;
// burada hangi dersin hangi bölümde ve hangi sırada gösterileceği tanımlanır.
//   harfler: true  → 26 harfin her biri ayrı ders (kimlik: h-A ... h-Z)
//   dersler: [...] → alfabe.js'teki ders kimlikleri (s1d6 alfabe tekrarı)
//   seviye: n      → mufredat.js'teki o seviyenin bütün dersleri
window.BOLUM_DUZENI = [
  { no: 1, ad: 'İngilizce Alfabesi', acik: '26 harfin adı, IPA gösterimi ve kelime içindeki sesleri.',
    uniteler: [
      { ad: 'Harfler', harfler: true },
      { ad: 'Alfabe tekrarı', dersler: ['s1d6'] },
      { ad: 'Harflerin kelime içindeki sesleri', seviye: 2 },
    ] },
  { no: 2, ad: 'Birleşik Harfler', acik: 'Yan yana gelip tek bir ses veren harfler: SH, CH, TH, PH, NG…',
    uniteler: [
      { ad: 'İki harf, tek ses', seviye: 5 },
      { ad: 'Üç ve dört harfli birleşimler', seviye: 6 },
    ] },
  { no: 3, ad: 'Okunmayan Harfler', acik: 'Yazılıp okunmayan harfler: KNIFE, WRITE, LAMB, HOUR, ISLAND…',
    uniteler: [
      { ad: 'Okunmayan harfler', seviye: 8 },
    ] },
  { no: 4, ad: 'Hece ve Ses Kalıpları', acik: 'Sesleri birleştirme, kısa-uzun sesliler, Silent E, kelime aileleri, hece ve vurgu.',
    uniteler: [
      { ad: 'Sesleri birleştirerek okuma', seviye: 3 },
      { ad: 'Kısa-uzun sesliler ve Silent E', seviye: 4 },
      { ad: 'Kelime aileleri', seviye: 13 },
      { ad: 'Heceleme ve vurgu', seviye: 7 },
    ] },
  { no: 5, ad: 'Kelime Analizi', acik: 'Kelimeyi harf, ses, hece ve vurgu bakımından çözümleme; zor kelimeler, aksanlar ve cümleler.',
    uniteler: [
      { ad: 'Kelime analizi', seviye: 14 },
      { ad: 'Zor kelimeler', seviye: 9 },
      { ad: 'Bağımsız okuma', seviye: 12 },
      { ad: 'Amerikan ve İngiliz telaffuzu', seviye: 10 },
      { ad: 'Cümle okuma', seviye: 11 },
    ] },
];
