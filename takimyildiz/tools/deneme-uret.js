// Gizli takımyıldız denemesi: gerçek takımyıldızın yıldızları bölümün içine özel (altın-beyaz) renkte yerleştirilir.
// Kullanım: node tools/deneme-uret.js  -> js/deneme-bolumler.js
'use strict';
const fs = require('fs');
const path = require('path');
const G = require('../js/geometri.js');
global.window = {};
require('../js/sekiller.js');
const SEKIL = window.GERCEK_SEKILLER;

const OZEL = 8; // takımyıldız rengi (oyunda RENKLER[8])
const DENEME = [
  { sekil: 1, ad: 'Büyük Ayı', bilgi: 'En parlak yedi yıldızı, "Büyük Kepçe" adıyla bilinen tanıdık bir şekil oluşturur.', renk: 4, yildiz: [3, 3], tohum: 11 },
  { sekil: 3, ad: 'Avcı', bilgi: 'Kemerindeki yan yana üç yıldızla tanınır. Omzundaki Betelgeuse dev bir kırmızı yıldızdır.', renk: 5, yildiz: [3, 3], tohum: 23 },
];

function rng(t) { let s = t >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// Gök koordinatlarını düzleme izdüşür (oyun.js ile aynı yöntem): doğu solda, kuzey yukarıda
function izdusur(sk) {
  const v = sk.y.map(p => { const a = p[0] * 15 * Math.PI / 180, d = p[1] * Math.PI / 180; return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)]; });
  let c = [0, 0, 0]; v.forEach(q => { c[0] += q[0]; c[1] += q[1]; c[2] += q[2]; });
  const L = Math.hypot(...c); c = c.map(x => x / L);
  let e = [-c[1], c[0], 0]; const Le = Math.hypot(e[0], e[1]) || 1; e = [e[0] / Le, e[1] / Le, 0];
  const n = [c[1] * e[2] - c[2] * e[1], c[2] * e[0] - c[0] * e[2], c[0] * e[1] - c[1] * e[0]];
  return v.map(q => { const t = q[0] * c[0] + q[1] * c[1] + q[2] * c[2]; const p = q.map(x => x / t);
    return { x: -(p[0] * e[0] + p[1] * e[1] + p[2] * e[2]), y: -(p[0] * n[0] + p[1] * n[1] + p[2] * n[2]) }; });
}
// Kutunun içine sığdır: x ∈ [x0, x1], y ∈ [y0, y1]
function sigdir(nok, x0, x1, y0, y1) {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  nok.forEach(p => { a = Math.min(a, p.x); b = Math.min(b, p.y); c = Math.max(c, p.x); d = Math.max(d, p.y); });
  const o = Math.min((x1 - x0) / (c - a), (y1 - y0) / (d - b));
  const ox = x0 + ((x1 - x0) - (c - a) * o) / 2, oy = y0 + ((y1 - y0) - (d - b) * o) / 2;
  return nok.map(p => ({ x: ox + (p.x - a) * o, y: oy + (p.y - b) * o }));
}

function agaclar(yildizlar, uyeler, izinli) {
  const adaylar = [];
  for (let a = 0; a < uyeler.length; a++) for (let b = a + 1; b < uyeler.length; b++) {
    const i = uyeler[a], j = uyeler[b];
    if (izinli && !izinli.some(e => (e[0] === i && e[1] === j) || (e[0] === j && e[1] === i))) continue;
    if (G.yildizEngeli(yildizlar, i, j) < 0) adaylar.push([i, j]);
  }
  const n = uyeler.length, sonuc = [];
  const sec = (bas, secilen) => {
    if (secilen.length === n - 1) { if (G.renkBagli(yildizlar, secilen, yildizlar[uyeler[0]].r)) sonuc.push(secilen.slice()); return; }
    for (let k = bas; k < adaylar.length; k++) {
      const e = adaylar[k];
      if (secilen.some(f => G.kesisir(yildizlar[e[0]], yildizlar[e[1]], yildizlar[f[0]], yildizlar[f[1]]))) continue;
      secilen.push(e); sec(k + 1, secilen); secilen.pop();
    }
  };
  sec(0, []);
  return sonuc;
}
function enKisa(yildizlar, uyeler) {
  const kenar = [];
  for (let a = 0; a < uyeler.length; a++) for (let b = a + 1; b < uyeler.length; b++) {
    const i = uyeler[a], j = uyeler[b];
    if (G.yildizEngeli(yildizlar, i, j) >= 0) continue;
    kenar.push([i, j, Math.hypot(yildizlar[i].x - yildizlar[j].x, yildizlar[i].y - yildizlar[j].y)]);
  }
  kenar.sort((p, q) => p[2] - q[2]);
  const ata = {}; uyeler.forEach(i => { ata[i] = i; });
  const bul = x => (ata[x] === x ? x : (ata[x] = bul(ata[x])));
  const l = [];
  kenar.forEach(([i, j]) => { if (bul(i) !== bul(j)) { ata[bul(i)] = bul(j); l.push([i, j]); } });
  return l;
}

function dene(d, r) {
  const sk = SEKIL[d.sekil];
  // Takımyıldızı kutunun ortasına, biraz rastgele boyut ve konumla yerleştir
  const pay = 0.1 + r() * 0.06, ust = 0.15 + r() * 0.15, alt = 1.35 - r() * 0.15;
  const nok = sigdir(izdusur(sk), pay, 1 - pay, ust, alt);
  const yildizlar = nok.map(p => ({ x: p.x, y: p.y, r: OZEL, b: 1 }));
  const gercekC = sk.c.map(c => c.slice());
  // Gerçek çizgiler kendi aralarında kesişmemeli ve yıldız üstünden geçmemeli
  for (const c of gercekC) if (G.yildizEngeli(yildizlar, c[0], c[1]) >= 0) return null;
  for (let a = 0; a < gercekC.length; a++) for (let b = a + 1; b < gercekC.length; b++)
    if (G.kesisir(yildizlar[gercekC[a][0]], yildizlar[gercekC[a][1]], yildizlar[gercekC[b][0]], yildizlar[gercekC[b][1]])) return null;
  const ozelSayi = yildizlar.length;
  // Diğer renkler: gerçek yıldızlara ve gerçek çizgilere değmeyecek şekilde dağıt
  for (let renk = 0; renk < d.renk; renk++) {
    const sayi = d.yildiz[0] + Math.floor(r() * (d.yildiz[1] - d.yildiz[0] + 1));
    const mx = 0.1 + r() * 0.8, my = 0.1 + r() * 1.3, yay = 0.3 + r() * 0.25;
    for (let k = 0; k < sayi; k++) {
      let ok = false;
      for (let deneme = 0; deneme < 300 && !ok; deneme++) {
        const x = mx + (r() * 2 - 1) * yay, y = my + (r() * 2 - 1) * yay * 1.3;
        if (x < 0.09 || x > 0.91 || y < 0.09 || y > 1.41) continue;
        if (!yildizlar.every(s => Math.hypot(s.x - x, s.y - y) > 0.1)) continue;
        const aday = { x, y };
        if (gercekC.some(c => { const t = [yildizlar[c[0]], yildizlar[c[1]]]; return uzaklik(aday, t[0], t[1]) < 0.05; })) continue;
        yildizlar.push({ x, y, r: renk, b: r() < 0.3 ? 1 : 0 }); ok = true;
      }
      if (!ok) return null;
    }
  }
  const renkler = [OZEL].concat([...Array(d.renk).keys()]);
  const uye = renkler.map(rk => yildizlar.map((s, i) => i).filter(i => yildizlar[i].r === rk));
  // Özel renk: yalnız gerçek çizgilerden oluşan ağaçlar; diğerleri: gerçek çizgileri kesmeyen ağaçlar
  const gercekKesisir = A => A.some(e => gercekC.some(f => G.kesisir(yildizlar[e[0]], yildizlar[e[1]], yildizlar[f[0]], yildizlar[f[1]])));
  const secenek = uye.map((u, k) => k === 0 ? agaclar(yildizlar, u, gercekC) : agaclar(yildizlar, u).filter(A => !gercekKesisir(A)));
  if (secenek.some(l => !l.length)) return null;
  const kesisir = (A, B) => A.some(e => B.some(f => G.kesisir(yildizlar[e[0]], yildizlar[e[1]], yildizlar[f[0]], yildizlar[f[1]])));
  let ilk = null; const secili = [];
  const ara = dd => {
    if (ilk) return;
    if (dd === uye.length) { ilk = secili.slice(); return; }
    for (const t of secenek[dd]) { if (secili.some(s => kesisir(s, t))) continue; secili.push(t); ara(dd + 1); secili.pop(); if (ilk) return; }
  };
  ara(0);
  if (!ilk) return null;
  // Biraz zorluk: diğer renklerin en kısa bağlantılarından en az biri bir şeyi kessin
  const kisa = uye.slice(1).map(u => enKisa(yildizlar, u));
  let tuzak = false;
  for (let a = 0; a < kisa.length && !tuzak; a++) {
    if (gercekKesisir(kisa[a])) tuzak = true;
    for (let b = a + 1; b < kisa.length && !tuzak; b++) if (kesisir(kisa[a], kisa[b])) tuzak = true;
  }
  if (!tuzak) return null;
  return { yildizlar, cozum: [].concat(...ilk), gercek: { renk: OZEL, cizgiler: gercekC, adet: ozelSayi } };
}
function uzaklik(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

const cikti = DENEME.map(d => {
  const r = rng(d.tohum * 7919);
  let s = null;
  for (let k = 0; k < 20000 && !s; k++) s = dene(d, r);
  if (!s) throw new Error(d.ad + ' üretilemedi');
  // Doğrulama
  const cz = [];
  s.cozum.forEach(([i, j]) => { const k = G.cizgiKontrol(s.yildizlar, cz, i, j); if (!k.tamam) throw new Error(d.ad + ': ' + k.sebep); cz.push([i, j]); });
  if (!G.bitti(s.yildizlar, cz)) throw new Error(d.ad + ': bitmiyor');
  console.log(d.ad, 'yıldız:', s.yildizlar.length, 'takımyıldız yıldızı:', s.gercek.adet);
  return { ad: d.ad, bilgi: d.bilgi, yildizlar: s.yildizlar.map(y => ({ x: +y.x.toFixed(4), y: +y.y.toFixed(4), r: y.r, b: y.b })), cozum: s.cozum, gercek: s.gercek };
});
fs.writeFileSync(path.join(__dirname, '..', 'js', 'deneme-bolumler.js'),
  '// Bu dosya tools/deneme-uret.js tarafından üretilir. Elle düzenlemeyin.\n' +
  'window.YILDIZ_BOLUMLER = ' + JSON.stringify(cikti) + ';\n');
console.log('js/deneme-bolumler.js yazıldı.');
