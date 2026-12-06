// Halka Çöz bölüm üretici ve doğrulayıcı.
// Kullanım: node tools/bolum-uret.js  -> js/levels.js dosyasını yeniden yazar.
//
// Halkalar petek düzeninde rastgele büyütülen bir küme olarak yerleştirilir. Komşu halkalar arasına
// kelepçeler konur; her kelepçenin sahibi rastgele bir sıraya göre belirlenir. Bu sıra sayesinde
// kilitlenme döngüsü oluşmaz ve her bölüm kesin çözülebilir. Açıklıklar hep iki kelepçe yönünün
// arasında başlar (tek adımlarda), yani hiçbir halka başlangıçta kendiliğinden düşmez.
'use strict';
const fs = require('fs');
const path = require('path');
const H = require('../js/engine.js');

const BOYUTLAR = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 45, 48];
const ADLAR = ['İlk düğüm', 'Üçlü', 'Zincir', 'Çiçek', 'Kolye', 'Bilezik', 'Salkım', 'Örgü', 'Petek', 'Yumak',
  'Ağ', 'Kafes', 'Dantel', 'Halat', 'Kilim', 'Örümcek', 'Çember', 'Takı kutusu', 'Gerdanlık', 'Labirent',
  'Kale', 'Mozaik', 'Kervan', 'Çarşı', 'Bahçe', 'Saray', 'Galaksi', 'Okyanus', 'Usta', 'Efsane'];
const RENK_SAYISI = 7;

function rng(tohum) {
  let s = tohum >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const karistir = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function uret(no, n, r) {
  const zorluk = no / (BOYUTLAR.length - 1); // 0..1
  // 1) Petekte küme büyüt (zor bölümler daha toplu)
  const hucre = new Map([['0,0', { q: 0, r: 0 }]]);
  while (hucre.size < n) {
    const adaylar = [];
    for (const h of hucre.values()) for (const k of H.KOMSU) {
      const q = h.q + k[0], rr = h.r + k[1], a = q + ',' + rr;
      if (hucre.has(a)) continue;
      let komsu = 0; for (const k2 of H.KOMSU) if (hucre.has((q + k2[0]) + ',' + (rr + k2[1]))) komsu++;
      adaylar.push({ q, r: rr, a, agirlik: Math.pow(komsu, 1 + zorluk * 2) });
    }
    let t = r() * adaylar.reduce((s, c) => s + c.agirlik, 0);
    const sec = adaylar.find(c => (t -= c.agirlik) <= 0) || adaylar[adaylar.length - 1];
    hucre.set(sec.a, { q: sec.q, r: sec.r });
  }
  const halkalar = [...hucre.values()].map(h => ({ q: h.q, r: h.r }));
  const indeks = new Map(halkalar.map((h, i) => [h.q + ',' + h.r, i]));

  // 2) Komşu çiftler; rastgele yayılan ağaç + ekstra bağlar
  const ciftler = [];
  halkalar.forEach((h, i) => H.KOMSU.forEach(k => {
    const j = indeks.get((h.q + k[0]) + ',' + (h.r + k[1]));
    if (j !== undefined && j > i) ciftler.push([i, j]);
  }));
  karistir(ciftler, r);
  const ata = halkalar.map((_, i) => i);
  const bul = x => (ata[x] === x ? x : (ata[x] = bul(ata[x])));
  const secilen = [];
  for (const [a, b] of ciftler) if (bul(a) !== bul(b)) { ata[bul(a)] = bul(b); secilen.push([a, b]); }
  const ekstraOlasilik = 0.15 + zorluk * 0.45;
  for (const [a, b] of ciftler) if (!secilen.some(s => (s[0] === a && s[1] === b))) if (r() < ekstraOlasilik) secilen.push([a, b]);

  // 3) Sahiplik: rastgele sıra; sırada sonra gelen halka kelepçenin sahibidir (döngü olmaz)
  const sira = karistir(halkalar.map((_, i) => i), r);
  const sirasi = []; sira.forEach((h, k) => { sirasi[h] = k; });
  const baglar = secilen.map(([a, b]) => (sirasi[a] > sirasi[b] ? { sahip: a, tutulan: b } : { sahip: b, tutulan: a }));

  // 4) Kapalı halkalar: hiç tutulmayan (bütün kelepçeleri kendine ait) halkalardan bazıları
  halkalar.forEach((h, i) => {
    const tutuluyor = baglar.some(b => b.tutulan === i);
    if (!tutuluyor && no >= 3 && r() < 0.5) h.kapali = true;
  });
  // 5) Açıklık: tek adımda (iki kelepçe yönünün arası), renk: komşusundan farklı
  halkalar.forEach((h, i) => {
    if (!h.kapali) h.g = 1 + 2 * Math.floor(r() * 6);
    const yasak = new Set();
    H.KOMSU.forEach(k => { const j = indeks.get((h.q + k[0]) + ',' + (h.r + k[1])); if (j !== undefined && j < i) yasak.add(halkalar[j].renk); });
    let renk; do { renk = Math.floor(r() * RENK_SAYISI); } while (yasak.has(renk) && yasak.size < RENK_SAYISI);
    h.renk = renk;
  });
  return { halkalar, baglar };
}

function degerlendir(bolum) {
  const yapi = H.kur(bolum);
  const d = H.baslangic(yapi);
  const yol = H.coz(yapi, d);
  if (!yol) return null;
  // Zorluk: başlangıçta serbest halka oranı az, kilit zinciri uzun olmalı
  const serbest = bolum.halkalar.filter((_, i) => H.serbest(yapi, d, i)).length;
  const derinlik = {};
  const hesap = i => {
    if (derinlik[i] !== undefined) return derinlik[i];
    derinlik[i] = 0;
    const alt = yapi.baglar.filter(b => b.sahip === i).map(b => hesap(b.tutulan) + 1);
    return (derinlik[i] = alt.length ? Math.max(...alt) : 0);
  };
  const enDerin = Math.max(...bolum.halkalar.map((_, i) => hesap(i)));
  return { yol, serbest, enDerin, puan: enDerin * 2 - serbest / bolum.halkalar.length * 10 };
}

const cikti = [];
BOYUTLAR.forEach((n, no) => {
  const r = rng(no * 7349 + 11);
  let enIyi = null;
  for (let k = 0; k < 120; k++) {
    const b = uret(no, n, r);
    const s = degerlendir(b);
    if (!s || s.serbest === 0) continue;
    if (!enIyi || s.puan > enIyi.s.puan) enIyi = { b, s };
  }
  if (!enIyi) throw new Error(`${no + 1}. bölüm üretilemedi`);
  const { b, s } = enIyi;
  // Doğrulama: çözüm yolu oynatılınca bütün halkalar gitmeli, hiçbir halka başta kendiliğinden düşmemeli
  const yapi = H.kur(b);
  let d = H.baslangic(yapi);
  for (const i of s.yol) d = H.dokun(yapi, d, i).durum;
  if (!H.bitti(d)) throw new Error(`${no + 1}. bölüm doğrulanamadı`);
  cikti.push({ ad: ADLAR[no], halkalar: b.halkalar, baglar: b.baglar, hamle: s.yol.length });
  console.log(`${String(no + 1).padStart(2)}. ${ADLAR[no].padEnd(12)} halka: ${String(n).padStart(2)}  kelepçe: ${String(b.baglar.length).padStart(2)}  kapalı: ${b.halkalar.filter(h => h.kapali).length}  başta serbest: ${s.serbest}  kilit derinliği: ${s.enDerin}`);
});

fs.writeFileSync(path.join(__dirname, '..', 'js', 'levels.js'),
  '// Bu dosya tools/bolum-uret.js tarafından üretilir. Elle düzenlemeyin.\n' +
  'window.HALKA_BOLUMLER = ' + JSON.stringify(cikti) + ';\n');
console.log('js/levels.js yazıldı.');
