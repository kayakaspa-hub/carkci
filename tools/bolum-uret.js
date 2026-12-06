// Bölüm üretici ve doğrulayıcı.
// Kullanım: node tools/bolum-uret.js  -> js/levels.js dosyasını yeniden yazar.
//
// Her bölüm için hedef durumdan geriye doğru BFS yapılır; böylece her başlangıç durumunun
// hedefe en az kaç hamlede ulaştığı kesin olarak bilinir. Başlangıç, istenen en az hamle
// sayısına sahip durumlar arasından seçilir (hepsi inik, hiçbir ibre hedefte değil).
'use strict';
const fs = require('fs');
const path = require('path');
const E = require('../js/engine.js');

// t = diş sayısı, p = bağlı olduğu çark, a = açı (derece; 0 sağ, 90 aşağı), sabit = kaldırılamaz
const DUZENLER = [
  { ad: 'İlk tur', hedefPar: 2, kaldirmaYok: true, carklar: [{ t: 12 }, { t: 12, p: 0, a: 0 }] },
  { ad: 'Ayır ve çevir', hedefPar: 4, carklar: [{ t: 12 }, { t: 8, p: 0, a: 0 }] },
  { ad: 'Üçlü zincir', hedefPar: 5, carklar: [{ t: 10 }, { t: 8, p: 0, a: 0 }, { t: 10, p: 1, a: 60 }] },
  { ad: 'Dirsek', hedefPar: 6, carklar: [{ t: 12 }, { t: 6, p: 0, a: -30 }, { t: 10, p: 1, a: 30 }] },
  { ad: 'Dörtgen', hedefPar: 7, carklar: [{ t: 10 }, { t: 8, p: 0, a: 0 }, { t: 10, p: 1, a: 90 }, { t: 8, p: 2, a: 180 }] },
  { ad: 'Yıldız', hedefPar: 8, carklar: [{ t: 12 }, { t: 8, p: 0, a: -90 }, { t: 8, p: 0, a: 30 }, { t: 8, p: 0, a: 150 }] },
  { ad: 'Kelebek', hedefPar: 9, carklar: [{ t: 10 }, { t: 8, p: 0, a: 0 }, { t: 8, p: 0, a: 180 }, { t: 6, p: 1, a: -90 }, { t: 6, p: 2, a: 90 }] },
  { ad: 'Sabit köprü', hedefPar: 9, carklar: [{ t: 12 }, { t: 8, p: 0, a: 0, sabit: true }, { t: 12, p: 1, a: 0 }, { t: 6, p: 0, a: -120 }, { t: 6, p: 2, a: 60 }] },
  { ad: 'Haç', hedefPar: 10, carklar: [{ t: 10 }, { t: 6, p: 0, a: -90 }, { t: 6, p: 0, a: 0 }, { t: 6, p: 0, a: 90 }, { t: 6, p: 0, a: 180 }] },
  { ad: 'Saat kulesi', hedefPar: 11, carklar: [{ t: 12, sabit: true }, { t: 6, p: 0, a: -90 }, { t: 6, p: 0, a: 30 }, { t: 6, p: 0, a: 150 }, { t: 6, p: 1, a: -90 }] },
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
  // Hepsi inikken zincir dönebilmeli (tek sayılı halka olmamalı)
  if (!E.donusVektoru(yapi, c.map(() => false), 0)) throw new Error(`${ad}: çarklar sıkışıyor (tek halka)`);
}

// Hedeften geriye BFS: her durumun hedefe uzaklığı
function geriBFS(yapi, hedef, kaldirmaYok) {
  const n = yapi.carklar.length;
  const taban = []; let carpim = 1;
  for (let i = 0; i < n; i++) { taban.push(carpim); carpim *= yapi.carklar[i].t; }
  const toplam = carpim * (1 << n);
  const kodla = d => { let k = 0, m = 0; for (let i = 0; i < n; i++) { k += d.p[i] * taban[i]; if (d.k[i]) m |= 1 << i; } return k + m * carpim; };
  const ac = kod => { const m = Math.floor(kod / carpim); let r = kod - m * carpim; const p = [], k = []; for (let j = n - 1; j >= 0; j--) { p[j] = Math.floor(r / taban[j]); r -= p[j] * taban[j]; k[j] = !!(m & (1 << j)); } return { p, k }; };
  const mesafe = new Int16Array(toplam).fill(-1);
  const q = new Int32Array(toplam); let qb = 0, qs = 0;
  const h0 = kodla({ p: hedef, k: new Array(n).fill(false) });
  mesafe[h0] = 0; q[qs++] = h0;
  while (qb < qs) {
    const kod = q[qb++]; const d = ac(kod);
    for (const h of E.hamleler(yapi, d.k)) {
      if (kaldirmaYok && h.tur !== 'cevir') continue;
      // Geri adım: çevirme ters yönde uygulanır; kaldır ve indir birbirinin tersidir ve listede ikisi de var
      const y = E.uygula(yapi, d, h, h.tur === 'cevir' ? -1 : 1);
      if (!y) continue;
      const yk = kodla(y);
      if (mesafe[yk] !== -1) continue;
      mesafe[yk] = mesafe[kod] + 1; q[qs++] = yk;
    }
  }
  return { mesafe, ac, carpim, toplam };
}

const cikti = [];
DUZENLER.forEach((d, no) => {
  const yapi = E.kur(d);
  kontrol(yapi, d.ad);
  const n = yapi.carklar.length;
  const r = rng(no * 7919 + 17);
  const hedef = yapi.carklar.map(c => Math.floor(r() * c.t));
  const { mesafe, ac, carpim } = geriBFS(yapi, hedef, d.kaldirmaYok);
  // Sadece çevirerek çözülebilen başlangıçlar (kaldırmayı öğretmek için bunları eleriz)
  const sadeceCevir = d.kaldirmaYok ? null : geriBFS(yapi, hedef, true).mesafe;
  // Adaylar: hepsi inik (maske 0), hiçbir ibre hedefte değil
  let adaylar = [], enYakin = null;
  for (let kod = 0; kod < carpim; kod++) {
    const m = mesafe[kod]; if (m <= 0) continue;
    const s = ac(kod);
    if (s.p.some((p, i) => p === hedef[i])) continue;
    if (sadeceCevir && sadeceCevir[kod] !== -1) continue;
    if (m === d.hedefPar) adaylar.push(kod);
    if (!enYakin || Math.abs(m - d.hedefPar) < Math.abs(enYakin.m - d.hedefPar)) enYakin = { kod, m };
  }
  const secilen = adaylar.length ? adaylar[Math.floor(r() * adaylar.length)] : enYakin.kod;
  const bas = ac(secilen);
  // Bağımsız doğrulama: oyunun kendi çözücüsüyle ileri yönde çöz
  const coz = E.coz(yapi, bas, hedef);
  if (coz.mesafe !== mesafe[secilen]) throw new Error(`${d.ad}: doğrulama uyuşmadı (${coz.mesafe} / ${mesafe[secilen]})`);
  let s = bas; for (const h of coz.yol) s = E.uygula(yapi, s, h);
  if (!E.bitti(s, hedef)) throw new Error(`${d.ad}: çözüm yolu hedefe varmadı`);
  const kaldirma = coz.yol.filter(h => h.tur === 'kaldir').length;
  cikti.push({ ad: d.ad, par: coz.mesafe, carklar: d.carklar, baslangic: bas.p, hedef });
  console.log(`${String(no + 1).padStart(2)}. ${d.ad.padEnd(14)} çark: ${n}  durum: ${String(E.durumSayisi(yapi)).padStart(8)}  en az hamle: ${coz.mesafe}  (kaldırma: ${kaldirma})`);
});

fs.writeFileSync(path.join(__dirname, '..', 'js', 'levels.js'),
  '// Bu dosya tools/bolum-uret.js tarafından üretilir. Elle düzenlemeyin.\n' +
  'window.CARKCI_BOLUMLER = ' + JSON.stringify(cikti, null, 1) + ';\n');
console.log('js/levels.js yazıldı.');
