// Bölüm kontrolü: node tools/kontrol.js
// - Her kelime yalnızca Türkçe büyük harflerden oluşmalı, 2-6 harf
// - Bir bölümde aynı kelime iki kez olmamalı
// - Her bölüm 4-6 kelime, toplam harf sayısı ekrana sığmalı (en çok 34)
'use strict';
global.window = {};
require('../js/levels.js');
const B = window.KELIME_BOLUMLER;
const HARF = /^[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]+$/;
let hata = 0;
B.forEach((b, i) => {
  const sorun = [];
  if (b.kelimeler.length < 4 || b.kelimeler.length > 6) sorun.push('kelime sayısı ' + b.kelimeler.length);
  b.kelimeler.forEach(k => {
    if (!HARF.test(k)) sorun.push(k + ': geçersiz harf');
    if (k.length < 2 || k.length > 6) sorun.push(k + ': uzunluk ' + k.length);
  });
  if (new Set(b.kelimeler).size !== b.kelimeler.length) sorun.push('tekrar eden kelime');
  const toplam = b.kelimeler.join('').length;
  if (toplam > 34) sorun.push('çok fazla harf: ' + toplam);
  // Aynı harflerden oluşan (anagram) kelime çiftleri: oyun ikisini de doğru kabul eder, bilgi için yazdırılır
  const ana = {};
  b.kelimeler.forEach(k => { const s = [...k].sort().join(''); (ana[s] = ana[s] || []).push(k); });
  const anagram = Object.values(ana).filter(l => l.length > 1).map(l => l.join('/'));
  if (sorun.length) hata++;
  console.log(`${String(i + 1).padStart(2)}. ${b.tema.padEnd(20)} ${b.kelimeler.length} kelime, ${String(toplam).padStart(2)} harf  ${anagram.length ? 'anagram: ' + anagram.join(', ') : ''}${sorun.length ? '  <<< ' + sorun.join('; ') : ''}`);
});
console.log(hata ? hata + ' bölümde sorun var.' : 'Bütün bölümler geçerli.');
process.exit(hata ? 1 : 0);
