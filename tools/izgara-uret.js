// Çapraz bulmaca yerleştirici.
// Kullanım: node tools/izgara-uret.js  -> js/levels.js dosyasını yazar.
//
// Her bölümün kelimeleri, ortak harflerinden kesişecek şekilde tek parça bir ızgaraya yerleştirilir.
// Kurallar (klasik çapraz bulmaca): kelimeler yalnızca kesişim noktalarında temas eder, yan yana
// yapışmaz, bir kelimenin hemen önü ve arkası boş kalır. Izgara telefona sığmalı (en çok 8 sütun, 10 satır).
// Çok sayıda rastgele deneme yapılır; en sıkı (küçük alan, çok kesişim) yerleşim seçilir.
'use strict';
const fs = require('fs');
const path = require('path');
const BOLUMLER = require('./kelimeler.js');
const HARF = /^[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]+$/;
const EN_W = 8, EN_H = 10;

function rng(tohum) {
  let s = tohum >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function dene(kelimeler, r) {
  const izgara = new Map();                 // "x,y" -> { h: harf, yon: Set('y','d') }
  const yer = [];
  const al = (x, y) => izgara.get(x + ',' + y);
  const sigar = (k, x, y, yon) => {
    const dx = yon === 'y' ? 1 : 0, dy = yon === 'd' ? 1 : 0;
    let kesisim = 0;
    if (al(x - dx, y - dy) || al(x + dx * k.length, y + dy * k.length)) return -1;   // önü/arkası boş
    for (let i = 0; i < k.length; i++) {
      const cx = x + dx * i, cy = y + dy * i, c = al(cx, cy);
      if (c) {
        if (c.h !== k[i] || c.yon.has(yon)) return -1;
        kesisim++;
      } else {
        // kesişim olmayan hücrenin yanları boş olmalı (paralel yapışma yok)
        if (al(cx + dy, cy + dx) || al(cx - dy, cy - dx)) return -1;
      }
    }
    return kesisim;
  };
  const koy = (k, x, y, yon) => {
    const dx = yon === 'y' ? 1 : 0, dy = yon === 'd' ? 1 : 0;
    for (let i = 0; i < k.length; i++) {
      const a = (x + dx * i) + ',' + (y + dy * i);
      const c = izgara.get(a) || { h: k[i], yon: new Set() };
      c.yon.add(yon); izgara.set(a, c);
    }
    yer.push({ kelime: k, x, y, yon });
  };
  const sinir = () => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const a of izgara.keys()) { const [x, y] = a.split(',').map(Number); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return { x0, x1, y0, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  };

  // Sıra: uzun kelimeler önce, biraz rastgelelik
  const sira = kelimeler.slice().sort((a, b) => b.length - a.length + (r() - 0.5) * 2.5);
  koy(sira[0], 0, 0, r() < 0.5 ? 'y' : 'd');
  let kalan = sira.slice(1);
  let ilerleme = true;
  while (kalan.length && ilerleme) {
    ilerleme = false;
    for (let ki = 0; ki < kalan.length; ki++) {
      const k = kalan[ki], adaylar = [];
      for (const [a, c] of izgara) {
        if (c.yon.size > 1) continue;
        const [cx, cy] = a.split(',').map(Number);
        const yon = c.yon.has('y') ? 'd' : 'y';
        for (let i = 0; i < k.length; i++) {
          if (k[i] !== c.h) continue;
          const x = yon === 'y' ? cx - i : cx, y = yon === 'd' ? cy - i : cy;
          const kes = sigar(k, x, y, yon);
          if (kes < 1) continue;
          // sınır kontrolü
          koy(k, x, y, yon); const s = sinir();
          // geri al
          yer.pop();
          const dx = yon === 'y' ? 1 : 0, dy = yon === 'd' ? 1 : 0;
          for (let j = 0; j < k.length; j++) {
            const aa = (x + dx * j) + ',' + (y + dy * j), cc = izgara.get(aa);
            cc.yon.delete(yon); if (!cc.yon.size) izgara.delete(aa);
          }
          if (s.w > EN_W || s.h > EN_H) continue;
          adaylar.push({ x, y, yon, puan: kes * 10 - s.w * s.h * 0.4 - Math.abs(s.w - s.h * 0.8) + r() * 3 });
        }
      }
      if (adaylar.length) {
        adaylar.sort((a, b) => b.puan - a.puan);
        const s = adaylar[Math.floor(r() * Math.min(3, adaylar.length))]; // en iyi üç aday arasından
        koy(k, s.x, s.y, s.yon);
        kalan.splice(ki, 1); ki--;
        ilerleme = true;
      }
    }
  }
  if (kalan.length) return { eksik: kalan };
  const s = sinir();
  let kesisim = 0; for (const c of izgara.values()) if (c.yon.size > 1) kesisim++;
  return {
    w: s.w, h: s.h, kesisim,
    yerlesim: yer.map(p => ({ kelime: p.kelime, x: p.x - s.x0, y: p.y - s.y0, yon: p.yon })),
    hucre: izgara.size,
  };
}

const cikti = [];
let hata = 0;
BOLUMLER.forEach((b, no) => {
  const sorun = [];
  b.kelimeler.forEach(k => { if (!HARF.test(k)) sorun.push(k + ': geçersiz harf'); if (k.length < 2 || k.length > 7) sorun.push(k + ': uzunluk'); });
  if (new Set(b.kelimeler).size !== b.kelimeler.length) sorun.push('tekrar eden kelime');
  const r = rng(no * 9973 + 3);
  let enIyi = null, eksikler = {};
  for (let d = 0; d < 3000; d++) {
    const s = dene(b.kelimeler, r);
    if (s.eksik) { s.eksik.forEach(k => { eksikler[k] = (eksikler[k] || 0) + 1; }); continue; }
    // Telefon dikey: genişlik 7-8'i geçmesin; puan: kesişim çok, alan küçük
    const puan = s.kesisim * 6 - s.w * s.h - Math.max(0, s.w - 7) * 8;
    if (!enIyi || puan > enIyi.puan) enIyi = Object.assign(s, { puan });
  }
  if (!enIyi) {
    const zor = Object.entries(eksikler).sort((a, c) => c[1] - a[1]).map(e => e[0]);
    sorun.push('bağlanamadı, en zor kelimeler: ' + zor.slice(0, 3).join(', '));
  }
  if (sorun.length) { hata++; console.log(`${String(no + 1).padStart(2)}. ${b.tema.padEnd(20)} <<< ${sorun.join('; ')}`); return; }
  delete enIyi.puan;
  cikti.push({ tema: b.tema, w: enIyi.w, h: enIyi.h, yerlesim: enIyi.yerlesim });
  // Küçük önizleme
  const satirlar = Array.from({ length: enIyi.h }, () => Array(enIyi.w).fill('·'));
  enIyi.yerlesim.forEach(p => { for (let i = 0; i < p.kelime.length; i++) satirlar[p.y + (p.yon === 'd' ? i : 0)][p.x + (p.yon === 'y' ? i : 0)] = p.kelime[i]; });
  console.log(`${String(no + 1).padStart(2)}. ${b.tema.padEnd(20)} ${enIyi.w}x${enIyi.h}  kesişim: ${enIyi.kesisim}  harf taşı: ${enIyi.hucre}`);
  if (process.argv.includes('--goster')) satirlar.forEach(s => console.log('      ' + s.join(' ')));
});

if (hata) { console.log(hata + ' bölüm yerleştirilemedi; levels.js yazılmadı.'); process.exit(1); }
fs.writeFileSync(path.join(__dirname, '..', 'js', 'levels.js'),
  '// Bu dosya tools/izgara-uret.js tarafından üretilir. Kelimeleri değiştirmek için tools/kelimeler.js dosyasını düzenleyin.\n' +
  'window.KELIME_BOLUMLER = ' + JSON.stringify(cikti) + ';\n');
console.log('Bütün bölümler yerleştirildi. js/levels.js yazıldı.');
