// Ebru Ustası bölüm tasarımı ve doğrulayıcı.
// Kullanım: node tools/bolum-uret.js  -> js/levels.js dosyasını yeniden yazar.
//
// Her bölüm elle tasarlanır: kartlar ve doğru sıralama (cozum). Hedef desen bu sıralamadan hesaplanır.
// Doğrulayıcı, çözümdeki kartların BÜTÜN sıralamalarını dener:
//  - 3 yıldız (%98+) veren sıralamaları "yollar" olarak kaydeder (ipucu ve sen çöz bunları kullanır),
//  - rastgele bir sıralamanın 3 yıldız verme olasılığını raporlar (düşük olmalı: sıra önemli olmalı),
//  - tuzak kartın, doğru sıralamanın herhangi bir yerine eklenince deseni bozduğunu kontrol eder.
'use strict';
const fs = require('fs');
const path = require('path');
const E = require('../js/engine.js');

const LAC = 1, KIR = 2, SAR = 3, YES = 4, TUR = 5, MOR = 6, SIY = 7;
const izgara = (xs, ys, r) => { const l = []; ys.forEach(y => xs.forEach(x => l.push([x, y, r]))); return l; };

const BOLUMLER = [
  {
    ad: 'Halka', not: 'Aynı yere ikinci damla düşünce ilkini halkaya çevirir.',
    kartlar: [
      { tip: 'damla', x: 0.5, y: 0.75, r: 0.2, renk: KIR },
      { tip: 'damla', x: 0.5, y: 0.75, r: 0.14, renk: LAC },
    ], cozum: [0, 1],
  },
  {
    ad: 'İlk lale', not: 'İğne, damlaları kendi yönüne doğru çeker.',
    kartlar: [
      { tip: 'damla', x: 0.5, y: 0.6, r: 0.22, renk: SAR },
      { tip: 'damla', x: 0.5, y: 0.6, r: 0.14, renk: KIR },
      { tip: 'igne', x1: 0.5, y1: 0.25, x2: 0.5, y2: 1.3, a: 0.45, l: 0.04 },
    ], cozum: [0, 1, 2],
  },
  {
    ad: 'Dalgalı deniz', not: 'Dalgadan sonra düşen damla yuvarlak kalır.',
    kartlar: [
      { tip: 'serpme', renk: LAC, noktalar: izgara([0.2, 0.5, 0.8], [0.3, 0.75, 1.2], 0.11) },
      { tip: 'dalga', yon: 'yatay', genlik: 0.07, boy: 0.4 },
      { tip: 'damla', x: 0.5, y: 0.75, r: 0.16, renk: SAR },
    ], cozum: [0, 1, 2],
  },
  {
    ad: 'Tarak izi', not: 'Her kartı kullanmak zorunda değilsin.',
    kartlar: [
      { tip: 'serpme', renk: KIR, noktalar: izgara([0.25, 0.75], [0.35, 0.85, 1.35], 0.14) },
      { tip: 'serpme', renk: LAC, noktalar: [[0.5, 0.6, 0.13], [0.5, 1.1, 0.13], [0.5, 0.12, 0.1]] },
      { tip: 'tarak', yon: 'dikey', aralik: 0.2, ofset: 0.1, a: 0.25, l: 0.03 },
      { tip: 'tarak', yon: 'yatay', aralik: 0.25, ofset: 0.125, a: 0.2, l: 0.03 },
    ], cozum: [0, 1, 2],
  },
  {
    ad: 'Gelgit', not: 'Gelgit tarağının dişleri sırayla bir ileri bir geri çeker.',
    kartlar: [
      { tip: 'damla', x: 0.5, y: 0.75, r: 0.34, renk: TUR },
      { tip: 'damla', x: 0.5, y: 0.75, r: 0.24, renk: SAR },
      { tip: 'damla', x: 0.5, y: 0.75, r: 0.13, renk: LAC },
      { tip: 'gelgit', yon: 'yatay', aralik: 0.15, a: 0.18, l: 0.03 },
      { tip: 'burgu', x: 0.5, y: 0.5, a: 2.5, l: 0.2 },
    ], cozum: [0, 1, 2, 3],
  },
  {
    ad: 'Burgu', not: 'Burgu, merkezine yakın boyayı daha çok döndürür.',
    kartlar: [
      { tip: 'damla', x: 0.33, y: 0.6, r: 0.15, renk: MOR },
      { tip: 'damla', x: 0.67, y: 0.6, r: 0.15, renk: SAR },
      { tip: 'damla', x: 0.5, y: 0.93, r: 0.15, renk: YES },
      { tip: 'burgu', x: 0.5, y: 0.72, a: 3, l: 0.22 },
      { tip: 'dalga', yon: 'dikey', genlik: 0.05, boy: 0.5 },
      { tip: 'damla', x: 0.5, y: 0.72, r: 0.08, renk: KIR },
    ], cozum: [0, 1, 2, 3, 5],
  },
  {
    ad: 'Bülbül yuvası', not: 'Klasik bir ebru motifi.',
    kartlar: [
      { tip: 'damla', x: 0.5, y: 0.75, r: 0.3, renk: KIR },
      { tip: 'damla', x: 0.5, y: 0.75, r: 0.22, renk: SAR },
      { tip: 'damla', x: 0.5, y: 0.75, r: 0.14, renk: LAC },
      { tip: 'igne', x1: 0.5, y1: 0.2, x2: 0.5, y2: 1.3, a: 0.3, l: 0.03 },
      { tip: 'burgu', x: 0.5, y: 0.75, a: 4, l: 0.18 },
      { tip: 'gelgit', yon: 'dikey', aralik: 0.2, a: 0.15, l: 0.03 },
    ], cozum: [0, 1, 2, 3, 4],
  },
  {
    ad: 'Hatip', not: 'Hatip ebrusu: taranmış zemin üstüne iç içe damlalar.',
    kartlar: [
      { tip: 'serpme', renk: TUR, noktalar: [[0.25, 0.4, 0.16], [0.75, 0.4, 0.16], [0.25, 1.1, 0.16], [0.75, 1.1, 0.16]] },
      { tip: 'serpme', renk: KIR, noktalar: [[0.25, 0.4, 0.09], [0.75, 0.4, 0.09], [0.25, 1.1, 0.09], [0.75, 1.1, 0.09]] },
      { tip: 'damla', x: 0.5, y: 0.75, r: 0.2, renk: LAC },
      { tip: 'damla', x: 0.5, y: 0.75, r: 0.12, renk: SAR },
      { tip: 'tarak', yon: 'dikey', aralik: 0.5, ofset: 0.25, a: 0.22, l: 0.05 },
      { tip: 'tarak', yon: 'yatay', aralik: 0.5, ofset: 0.0, a: 0.2, l: 0.05 },
      { tip: 'dalga', yon: 'yatay', genlik: 0.06, boy: 0.45 },
    ], cozum: [0, 1, 4, 2, 3],
  },
  {
    ad: 'Şal', not: 'Kumaş deseni gibi: önce zemin, sonra tarak, en son süs.',
    kartlar: [
      { tip: 'serpme', renk: LAC, noktalar: izgara([0.17, 0.5, 0.83], [0.2, 0.55, 0.9, 1.25], 0.12) },
      { tip: 'serpme', renk: SAR, noktalar: izgara([0.33, 0.67], [0.375, 0.725, 1.075], 0.1) },
      { tip: 'gelgit', yon: 'dikey', aralik: 0.17, a: 0.2, l: 0.03 },
      { tip: 'dalga', yon: 'yatay', genlik: 0.06, boy: 0.5 },
      { tip: 'damla', x: 0.5, y: 0.75, r: 0.12, renk: KIR },
      { tip: 'burgu', x: 0.5, y: 0.75, a: 3, l: 0.2 },
      { tip: 'igne', x1: 0.05, y1: 0.75, x2: 0.95, y2: 0.75, a: 0.25, l: 0.03 },
    ], cozum: [0, 1, 2, 3, 4],
  },
  {
    ad: 'Usta işi', not: 'Bütün araçlar sahnede. Hangileri gerçekten gerekli?',
    kartlar: [
      { tip: 'serpme', renk: YES, noktalar: izgara([0.2, 0.5, 0.8], [0.25, 0.75, 1.25], 0.13) },
      { tip: 'serpme', renk: SAR, noktalar: izgara([0.35, 0.65], [0.5, 1.0], 0.09) },
      { tip: 'damla', x: 0.5, y: 0.5, r: 0.18, renk: KIR },
      { tip: 'damla', x: 0.5, y: 0.5, r: 0.1, renk: LAC },
      { tip: 'tarak', yon: 'yatay', aralik: 0.25, ofset: 0.0, a: 0.15, l: 0.03 },
      { tip: 'dalga', yon: 'dikey', genlik: 0.05, boy: 0.4 },
      { tip: 'burgu', x: 0.5, y: 1.05, a: 3, l: 0.2 },
      { tip: 'igne', x1: 0.5, y1: 0.1, x2: 0.5, y2: 1.4, a: 0.3, l: 0.03 },
      { tip: 'gelgit', yon: 'yatay', aralik: 0.2, a: 0.15, l: 0.03 },
    ], cozum: [0, 1, 4, 2, 3, 6],
  },
];

function* permutasyonlar(a) {
  if (a.length <= 1) { yield a.slice(); return; }
  for (let i = 0; i < a.length; i++) {
    const kalan = a.slice(0, i).concat(a.slice(i + 1));
    for (const p of permutasyonlar(kalan)) yield [a[i]].concat(p);
  }
}

const cikti = [];
let sorun = 0;
BOLUMLER.forEach((b, no) => {
  const hedef = E.izgara(b.cozum.map(i => b.kartlar[i]));
  const yollar = [];
  let toplam = 0, ucYildiz = 0, enIyiYanlis = 0;
  for (const p of permutasyonlar(b.cozum)) {
    toplam++;
    const s = E.benzerlik(E.izgara(p.map(i => b.kartlar[i])), hedef);
    if (s >= 0.98) { ucYildiz++; if (yollar.length < 60) yollar.push(p); }
    else enIyiYanlis = Math.max(enIyiYanlis, s);
  }
  // Tuzak kartlar: doğru sıralamanın içine eklenince 3 yıldız bozulmalı.
  // (Boş tekneye uygulanan tarak/dalga/burgu hiçbir şey yapmaz; bu yüzden en başa ekleme sayılmaz.)
  const tuzaklar = b.kartlar.map((_, i) => i).filter(i => !b.cozum.includes(i));
  const tuzakSonuc = tuzaklar.map(t => {
    let enIyi = 0;
    for (let pos = 1; pos <= b.cozum.length; pos++) {
      const p = b.cozum.slice(0, pos).concat([t], b.cozum.slice(pos));
      enIyi = Math.max(enIyi, E.benzerlik(E.izgara(p.map(i => b.kartlar[i])), hedef));
    }
    return { t, enIyi };
  });
  const sansla = ucYildiz / toplam;
  const uyarilar = [];
  if (b.cozum.length > 2 && sansla > 0.34) uyarilar.push('sıra yeterince önemli değil');
  tuzakSonuc.forEach(t => { if (t.enIyi >= 0.98) uyarilar.push(`tuzak kart ${t.t} zararsız`); });
  if (uyarilar.length) sorun++;
  console.log(`${String(no + 1).padStart(2)}. ${b.ad.padEnd(14)} kart: ${b.kartlar.length}  çözüm: ${b.cozum.length}  sıralama: ${String(toplam).padStart(3)}  3 yıldızlı: ${String(ucYildiz).padStart(3)} (%${(sansla * 100).toFixed(1)})  en iyi yanlış: %${(enIyiYanlis * 100).toFixed(1)}  tuzak en iyi: ${tuzakSonuc.map(t => '%' + (t.enIyi * 100).toFixed(1)).join(' ') || '-'} ${uyarilar.length ? ' <<< ' + uyarilar.join(', ') : ''}`);
  cikti.push({ ad: b.ad, not: b.not, kartlar: b.kartlar, cozum: b.cozum, yollar });
});

fs.writeFileSync(path.join(__dirname, '..', 'js', 'levels.js'),
  '// Bu dosya tools/bolum-uret.js tarafından üretilir. Elle düzenlemeyin.\n' +
  'window.EBRU_BOLUMLER = ' + JSON.stringify(cikti) + ';\n');
console.log(sorun ? `${sorun} bölümde uyarı var.` : 'Bütün bölümler doğrulandı.');
console.log('js/levels.js yazıldı.');
