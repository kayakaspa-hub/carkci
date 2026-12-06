// Işık Ustası bölüm üretici ve doğrulayıcı.
// Kullanım: node tools/bolum-uret.js  -> js/levels.js dosyasını yeniden yazar.
//
// Yöntem: aynalar rastgele bir "çözüm" yönelimiyle yerleştirilir, ışınlar izlenir ve kristaller
// ışığın geçtiği yerlere, oradaki renk karışımıyla konur. Sonra aynaların bir kısmı çevrilerek
// başlangıç oluşturulur. Bütün yönelim kombinasyonları denenerek her çözüm bulunur;
// en az hamle (par) başlangıçtan en yakın çözüme olan dokunuş sayısıdır.
'use strict';
const fs = require('fs');
const path = require('path');
const M = require('../js/engine.js');
const R = 1, B = 2, Y = 4;

// w×h ızgara; kaynaklar: renkler; ayna, bolucu, kristal, duvar, sabit: adetler;
// karisim: en az bir kristal karışık renk olsun; par: [en az, en çok]
const PLAN = [
  { ad: 'İlk ışık', w: 5, h: 6, kaynaklar: [R], ayna: 1, kristal: 1, par: [1, 1] },
  { ad: 'Köşe', w: 5, h: 6, kaynaklar: [R], ayna: 2, kristal: 1, par: [2, 2] },
  { ad: 'Zikzak', w: 5, h: 7, kaynaklar: [R], ayna: 3, kristal: 2, par: [2, 3] },
  { ad: 'İki renk', w: 6, h: 7, kaynaklar: [R, B], ayna: 3, kristal: 2, par: [3, 3] },
  { ad: 'Duvarlar', w: 6, h: 7, kaynaklar: [R, B], ayna: 4, kristal: 2, duvar: 2, par: [3, 4] },
  { ad: 'Mor', w: 6, h: 8, kaynaklar: [R, B], ayna: 4, kristal: 2, karisim: true, par: [3, 4] },
  { ad: 'Kesişme', w: 6, h: 8, kaynaklar: [R, B], ayna: 5, kristal: 3, karisim: true, duvar: 2, par: [4, 5] },
  { ad: 'Yeşil', w: 6, h: 8, kaynaklar: [B, Y], ayna: 5, kristal: 3, karisim: true, duvar: 3, par: [4, 5] },
  { ad: 'Kilitli ayna', w: 6, h: 8, kaynaklar: [R, Y], ayna: 6, sabit: 1, kristal: 3, karisim: true, duvar: 3, par: [4, 5] },
  { ad: 'Üç renk', w: 6, h: 8, kaynaklar: [R, B, Y], ayna: 6, kristal: 3, karisim: true, duvar: 2, par: [5, 6] },
  { ad: 'Bölücü cam', w: 6, h: 8, kaynaklar: [R], ayna: 3, bolucu: 1, kristal: 3, par: [3, 4] },
  { ad: 'Çatal ışık', w: 6, h: 8, kaynaklar: [R, B], ayna: 4, bolucu: 1, kristal: 3, karisim: true, duvar: 2, par: [4, 5] },
  { ad: 'Gökkuşağı', w: 6, h: 8, kaynaklar: [R, B, Y], ayna: 6, bolucu: 1, kristal: 4, karisim: true, duvar: 3, par: [5, 6] },
  { ad: 'Labirent', w: 6, h: 9, kaynaklar: [R, B], ayna: 6, bolucu: 2, kristal: 4, karisim: true, duvar: 5, par: [5, 6] },
  { ad: 'Fener', w: 7, h: 9, kaynaklar: [R, B, Y], ayna: 7, bolucu: 1, kristal: 4, karisim: true, duvar: 4, sabit: 1, par: [6, 7] },
  { ad: 'Kale', w: 7, h: 9, kaynaklar: [R, B, Y], ayna: 8, bolucu: 1, kristal: 4, karisim: true, duvar: 5, par: [6, 7] },
  { ad: 'Prizma', w: 7, h: 9, kaynaklar: [R, B, Y], ayna: 7, bolucu: 2, kristal: 5, karisim: true, duvar: 4, par: [6, 8] },
  { ad: 'Gece', w: 7, h: 9, kaynaklar: [R, B, Y], ayna: 9, bolucu: 1, kristal: 5, karisim: true, duvar: 6, sabit: 2, par: [7, 8] },
  { ad: 'Ayna salonu', w: 7, h: 9, kaynaklar: [R, B, Y], ayna: 10, bolucu: 2, kristal: 5, karisim: true, duvar: 5, par: [7, 9] },
  { ad: 'Usta işi', w: 7, h: 9, kaynaklar: [R, B, Y], ayna: 10, bolucu: 2, kristal: 6, karisim: true, duvar: 6, sabit: 2, par: [8, 10] },
];

function rng(tohum) {
  let s = tohum >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const karistir = (dizi, r) => { for (let i = dizi.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [dizi[i], dizi[j]] = [dizi[j], dizi[i]]; } return dizi; };

function dene(plan, r) {
  const { w, h } = plan;
  const dolu = {}, parcalar = [];
  const koy = p => { dolu[p.x + ',' + p.y] = true; parcalar.push(p); };
  const bos = (x, y) => !dolu[x + ',' + y];
  const rastgeleBos = ic => {
    for (let k = 0; k < 200; k++) {
      const x = ic ? 1 + Math.floor(r() * (w - 2)) : Math.floor(r() * w);
      const y = ic ? 1 + Math.floor(r() * (h - 2)) : Math.floor(r() * h);
      if (bos(x, y)) return [x, y];
    }
    return null;
  };

  // Kaynaklar kenarda, içe bakar
  for (const renk of plan.kaynaklar) {
    let ok = false;
    for (let k = 0; k < 100 && !ok; k++) {
      const kenar = Math.floor(r() * 4);
      let x, y, yon;
      if (kenar === 0) { x = 0; y = 1 + Math.floor(r() * (h - 2)); yon = 'D'; }
      else if (kenar === 1) { x = w - 1; y = 1 + Math.floor(r() * (h - 2)); yon = 'B'; }
      else if (kenar === 2) { y = 0; x = 1 + Math.floor(r() * (w - 2)); yon = 'G'; }
      else { y = h - 1; x = 1 + Math.floor(r() * (w - 2)); yon = 'K'; }
      if (bos(x, y)) { koy({ tip: 'kaynak', x, y, yon, renk }); ok = true; }
    }
    if (!ok) return null;
  }
  // Aynalar ve bölücüler, çözüm yönelimiyle
  const cozum = [];
  const toplam = (plan.ayna || 0) + (plan.bolucu || 0);
  for (let k = 0; k < toplam; k++) {
    const yer = rastgeleBos(true); if (!yer) return null;
    koy({ tip: k < (plan.ayna || 0) ? 'ayna' : 'bolucu', x: yer[0], y: yer[1] });
    cozum.push(Math.floor(r() * 2));
  }
  for (let k = 0; k < (plan.duvar || 0); k++) {
    const yer = rastgeleBos(false); if (!yer) return null;
    koy({ tip: 'duvar', x: yer[0], y: yer[1] });
  }
  const seviye = { w, h, parcalar };
  const s = M.isle(seviye, cozum);
  const d = M.dokunulabilir(seviye);
  if (d.some(i => !s.isabet[i])) return null; // her ayna çözümde ışık almalı

  // Işığın geçtiği boş hücreler ve oradaki renk karışımı (lazerin ilk düz yolu hariç)
  const hucre = {};
  const kaynaklar = parcalar.filter(p => p.tip === 'kaynak');
  s.isinlar.forEach((isin, ki) => {
    let yansidi = false;
    isin.parcalar.forEach(([, , x2, y2]) => {
      if (!Number.isInteger(x2) || !Number.isInteger(y2)) return;
      const anahtar = x2 + ',' + y2;
      if (dolu[anahtar]) { yansidi = true; return; }
      if (!yansidi) return;
      hucre[anahtar] = (hucre[anahtar] || 0) | kaynaklar[ki].renk;
    });
  });
  const adaylar = karistir(Object.keys(hucre).map(k => ({ k, m: hucre[k], bit: [1, 2, 4].filter(b => hucre[k] & b).length })), r);
  if (adaylar.length < plan.kristal) return null;
  const secilen = [];
  if (plan.karisim) {
    const karisik = adaylar.find(a => a.bit >= 2);
    if (!karisik) return null;
    secilen.push(karisik);
  }
  for (const a of adaylar) { if (secilen.length >= plan.kristal) break; if (!secilen.includes(a)) secilen.push(a); }
  secilen.forEach(a => { const [x, y] = a.k.split(',').map(Number); koy({ tip: 'kristal', x, y, renk: a.m }); });

  // Sabit aynalar: çözüm yönelimiyle kilitlenir
  let yonler = cozum.slice();
  if (plan.sabit) {
    const tumu = M.dokunulabilir(seviye);
    const kilit = karistir(tumu.filter(i => parcalar[i].tip === 'ayna'), r).slice(0, plan.sabit);
    kilit.forEach(i => { parcalar[i].sabit = true; parcalar[i].o = cozum[tumu.indexOf(i)]; });
    yonler = tumu.filter(i => !kilit.includes(i)).map(i => cozum[tumu.indexOf(i)]);
  }
  if (!M.tamamMi(seviye, M.isle(seviye, yonler))) return null;

  // Bütün çözümler
  const n = yonler.length;
  if (n > 16) return null;
  const cozumler = [];
  for (let m = 0; m < (1 << n); m++) {
    const y = []; for (let i = 0; i < n; i++) y.push((m >> i) & 1);
    if (M.tamamMi(seviye, M.isle(seviye, y))) cozumler.push(y);
  }
  const mesafe = (a, b) => a.reduce((t, x, i) => t + (x !== b[i] ? 1 : 0), 0);
  const kristaller = parcalar.map((p, i) => i).filter(i => parcalar[i].tip === 'kristal');
  for (let k = 0; k < 60; k++) {
    const bas = yonler.map(x => (r() < 0.5 ? x : 1 - x));
    const par = Math.min(...cozumler.map(c => mesafe(c, bas)));
    if (par < plan.par[0] || par > plan.par[1]) continue;
    const ilk = M.isle(seviye, bas);
    const dogru = kristaller.filter(i => ilk.kristal[i] === parcalar[i].renk).length;
    if (kristaller.length === 1 ? dogru > 0 : dogru * 2 >= kristaller.length) continue;
    return { ad: plan.ad, w, h, par, parcalar, baslangic: bas, cozumler: cozumler.slice(0, 64), cozumSayisi: cozumler.length };
  }
  return null;
}

const cikti = [];
PLAN.forEach((plan, no) => {
  const r = rng(no * 104729 + 7);
  let enIyi = null;
  for (let k = 0; k < 6000; k++) {
    const sv = dene(plan, r);
    if (!sv) continue;
    const puan = -sv.cozumSayisi * 10 + sv.par; // az çözümlü bölüm daha iyi bulmacadır
    if (!enIyi || puan > enIyi.puan) enIyi = Object.assign(sv, { puan });
    if (enIyi.cozumSayisi === 1 && k > 400) break;
  }
  if (!enIyi) throw new Error(plan.ad + ': uygun bölüm üretilemedi');
  delete enIyi.puan;
  // Doğrulama
  if (M.tamamMi(enIyi, M.isle(enIyi, enIyi.baslangic))) throw new Error(plan.ad + ': başlangıç zaten çözülmüş');
  const yakin = M.enYakinCozum(enIyi, enIyi.baslangic);
  if (yakin.fark.length !== enIyi.par) throw new Error(plan.ad + ': par uyuşmadı');
  const bitis = enIyi.baslangic.slice(); yakin.fark.forEach(k => { bitis[k] = 1 - bitis[k]; });
  if (!M.tamamMi(enIyi, M.isle(enIyi, bitis))) throw new Error(plan.ad + ': çözüm doğrulanamadı');
  cikti.push(enIyi);
  const say = t => enIyi.parcalar.filter(p => p.tip === t).length;
  console.log(`${String(no + 1).padStart(2)}. ${plan.ad.padEnd(12)} ${enIyi.w}x${enIyi.h}  ayna:${String(say('ayna')).padStart(2)} bölücü:${say('bolucu')} kristal:${say('kristal')}  en az: ${String(enIyi.par).padStart(2)}  çözüm sayısı: ${enIyi.cozumSayisi}`);
});

fs.writeFileSync(path.join(__dirname, '..', 'js', 'levels.js'),
  '// Bu dosya tools/bolum-uret.js tarafından üretilir. Elle düzenlemeyin.\n' +
  'window.ISIK_BOLUMLER = ' + JSON.stringify(cikti) + ';\n');
console.log('js/levels.js yazıldı.');
