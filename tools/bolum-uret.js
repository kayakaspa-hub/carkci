// Bölüm üretici ve doğrulayıcı.
// Kullanım: node tools/bolum-uret.js  -> js/levels.js dosyasını yeniden yazar.
//
// Her düzen için bütün durumların hamle grafiği çıkarılır, hedeften geriye BFS yapılır.
// Böylece her başlangıç durumunun hedefe en az kaç hamlede vardığı kesin olarak bilinir.
'use strict';
const fs = require('fs');
const path = require('path');
const E = require('../js/engine.js');

// t: diş sayısı, p: bağlı olduğu çark, a: açı (0 sağ, 90 aşağı), krank: oyuncunun çevirdiği çark,
// mandal: +1 (yalnızca saat yönünde döner) / -1 (yalnızca ters yönde), eksik: [ilk eksik diş, eksik diş sayısı]
// ikiYon: en kısa çözümde hem sağ hem sol gereksin
const DUZENLER = [
  { ad: 'Krank', hedefPar: 3, carklar: [{ t: 12, krank: true }, { t: 8, p: 0, a: 0 }] },
  { ad: 'Zincir', hedefPar: 4, carklar: [{ t: 10, krank: true }, { t: 8, p: 0, a: 0 }, { t: 10, p: 1, a: 60 }] },
  { ad: 'İlk mandal', hedefPar: 5, ikiYon: true, carklar: [{ t: 10, krank: true }, { t: 8, p: 0, a: 0, mandal: -1 }, { t: 10, p: 1, a: 0 }] },
  { ad: 'Çatal', hedefPar: 6, ikiYon: true, carklar: [{ t: 12, krank: true }, { t: 8, p: 0, a: -90, mandal: -1 }, { t: 8, p: 0, a: 90, mandal: 1 }] },
  { ad: 'Uzun kol', hedefPar: 7, ikiYon: true, carklar: [{ t: 10, krank: true }, { t: 8, p: 0, a: 0 }, { t: 10, p: 1, a: 60, mandal: 1 }, { t: 6, p: 2, a: 0 }, { t: 8, p: 0, a: 180, mandal: 1 }] },
  { ad: 'Eksik diş', hedefPar: 6, ikiYon: true, carklar: [{ t: 12, krank: true }, { t: 10, p: 0, a: 0, eksik: [0, 4] }, { t: 8, p: 1, a: 0 }] },
  { ad: 'Saat', hedefPar: 8, ikiYon: true, carklar: [{ t: 12, krank: true }, { t: 8, p: 0, a: -90, mandal: -1 }, { t: 10, p: 0, a: 30, eksik: [0, 3] }, { t: 6, p: 2, a: 30 }, { t: 8, p: 0, a: 150 }] },
  { ad: 'Merdiven', hedefPar: 9, ikiYon: true, carklar: [{ t: 10, krank: true }, { t: 8, p: 0, a: 0, mandal: 1 }, { t: 10, p: 1, a: 90, eksik: [2, 4] }, { t: 8, p: 2, a: 0 }, { t: 6, p: 0, a: 180, mandal: -1 }] },
  { ad: 'Örümcek', hedefPar: 10, ikiYon: true, carklar: [{ t: 12, krank: true }, { t: 8, p: 0, a: -90, eksik: [0, 3] }, { t: 8, p: 0, a: 30, mandal: -1 }, { t: 8, p: 0, a: 150, mandal: 1 }, { t: 6, p: 1, a: -90 }, { t: 6, p: 2, a: 30 }] },
  { ad: 'Usta işi', hedefPar: 11, ikiYon: true, carklar: [{ t: 10, krank: true }, { t: 10, p: 0, a: 0, eksik: [0, 5] }, { t: 8, p: 1, a: -60, mandal: 1 }, { t: 8, p: 1, a: 60 }, { t: 6, p: 3, a: 0, eksik: [0, 2] }, { t: 8, p: 0, a: 180, mandal: -1 }] },
];

function rng(tohum) {
  let s = tohum >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function kontrol(yapi, ad) {
  const c = yapi.carklar;
  for (let a = 0; a < c.length; a++) for (let b = a + 1; b < c.length; b++) {
    if (yapi.komsu[a].includes(b)) continue;
    const d = Math.hypot(c[a].x - c[b].x, c[a].y - c[b].y);
    if (d < c[a].r + c[b].r + 14) throw new Error(`${ad}: ${a} ve ${b} üst üste biniyor (mesafe ${d.toFixed(1)})`);
  }
  const kenar = yapi.komsu.reduce((s, k) => s + k.length, 0) / 2;
  if (kenar !== c.length - 1) throw new Error(`${ad}: çarklar ağaç gibi bağlı değil (halka var)`);
}

const cikti = [];
DUZENLER.forEach((d, no) => {
  const yapi = E.kur(d);
  kontrol(yapi, d.ad);
  const n = yapi.carklar.length;
  const taban = []; let N = 1;
  for (let i = 0; i < n; i++) { taban.push(N); N *= yapi.carklar[i].t; }
  const kodla = p => p.reduce((s, x, i) => s + x * taban[i], 0);
  const ac = kod => { const p = new Array(n); for (let j = n - 1; j >= 0; j--) { p[j] = Math.floor(kod / taban[j]); kod -= p[j] * taban[j]; } return p; };

  // İleri hamle grafiği ve ters kenarlar
  const sag = new Int32Array(N), sol = new Int32Array(N);
  const girenSay = new Int32Array(N + 1);
  for (let k = 0; k < N; k++) {
    const p = ac(k);
    sag[k] = kodla(E.uygula(yapi, p, 1)); sol[k] = kodla(E.uygula(yapi, p, -1));
    girenSay[sag[k] + 1]++; girenSay[sol[k] + 1]++;
  }
  for (let k = 0; k < N; k++) girenSay[k + 1] += girenSay[k];
  const doluluk = girenSay.slice(0, N), giren = new Int32Array(2 * N);
  for (let k = 0; k < N; k++) { giren[doluluk[sag[k]]++] = k; giren[doluluk[sol[k]]++] = k; }

  const r = rng(no * 7919 + 31);
  let sonuc = null;
  let enIyi = null;
  for (let deneme = 0; deneme < (d.ikiYon ? 25 : 1); deneme++) {
    sonuc = null;
    const hedef = yapi.carklar.map(c => Math.floor(r() * c.t));
    const hk = kodla(hedef);
    const mesafe = new Int16Array(N).fill(-1), q = new Int32Array(N);
    let qb = 0, qs = 0; mesafe[hk] = 0; q[qs++] = hk;
    while (qb < qs) {
      const k = q[qb++];
      for (let e = girenSay[k]; e < girenSay[k + 1]; e++) {
        const o = giren[e]; if (mesafe[o] !== -1) continue;
        mesafe[o] = mesafe[k] + 1; q[qs++] = o;
      }
    }
    const adaylar = [];
    for (let k = 0; k < N; k++) {
      if (mesafe[k] !== d.hedefPar) continue;
      const p = ac(k);
      if (p.some((x, i) => x === hedef[i])) continue;
      let donus = 0;
      if (d.ikiYon) {
        const c = E.coz(yapi, p, hedef);
        if (!(c.yol.includes(1) && c.yol.includes(-1))) continue;
        for (let i = 1; i < c.yol.length; i++) if (c.yol[i] !== c.yol[i - 1]) donus++;
      }
      adaylar.push({ k, donus });
      if (adaylar.length > 400) break;
    }
    if (adaylar.length) {
      // Yön değiştirmesi en çok olan başlangıçları tercih et: sadece saymakla çözülmesin
      const enCok = Math.max(...adaylar.map(a => a.donus));
      const iyiler = adaylar.filter(a => a.donus === enCok);
      sonuc = { hedef, bas: ac(iyiler[Math.floor(r() * iyiler.length)].k), donus: enCok };
      if (!enIyi || sonuc.donus > enIyi.donus) enIyi = sonuc;
    }
  }
  sonuc = enIyi;
  if (!sonuc) throw new Error(`${d.ad}: ${d.hedefPar} hamlelik uygun başlangıç bulunamadı`);

  // Bağımsız doğrulama: oyunun kendi çözücüsüyle ileri yönde çöz ve yolu oynat
  const c = E.coz(yapi, sonuc.bas, sonuc.hedef);
  if (c.mesafe !== d.hedefPar) throw new Error(`${d.ad}: doğrulama uyuşmadı (${c.mesafe})`);
  let p = sonuc.bas; for (const y of c.yol) p = E.uygula(yapi, p, y);
  if (!E.bitti(p, sonuc.hedef)) throw new Error(`${d.ad}: çözüm yolu hedefe varmadı`);

  cikti.push({ ad: d.ad, par: c.mesafe, carklar: d.carklar, baslangic: sonuc.bas, hedef: sonuc.hedef });
  const yolMetni = c.yol.map(y => (y > 0 ? 'S' : 'L')).join('');
  console.log(`${String(no + 1).padStart(2)}. ${d.ad.padEnd(12)} çark: ${n}  durum: ${String(N).padStart(7)}  en az: ${String(c.mesafe).padStart(2)}  çözüm: ${yolMetni}`);
});

fs.writeFileSync(path.join(__dirname, '..', 'js', 'levels.js'),
  '// Bu dosya tools/bolum-uret.js tarafından üretilir. Elle düzenlemeyin.\n' +
  'window.CARKCI_BOLUMLER = ' + JSON.stringify(cikti, null, 1) + ';\n');
console.log('js/levels.js yazıldı.');
