// Bölüm üretici ve doğrulayıcı.
// Kullanım: node tools/bolum-uret.js  -> js/levels.js dosyasını yeniden yazar.
// Her bölüm "çözülmüş durumdan geriye karıştırılarak" kurulur, bu yüzden her zaman çözülebilir.
// En az hamle (par) BFS ile hesaplanır.
'use strict';
const fs = require('fs');
const path = require('path');
const E = require('../js/engine.js');

// Düzenler: t = diş sayısı, p = bağlı olduğu çark, a = açı (derece, 0 = sağ, 90 = aşağı)
const DUZENLER = [
  { ad: 'İlk tık', hedefPar: 1, carklar: [{ t: 12 }, { t: 12, p: 0, a: 0 }] },
  { ad: 'Küçük ve büyük', hedefPar: 2, carklar: [{ t: 12 }, { t: 8, p: 0, a: 0 }] },
  { ad: 'Üçlü zincir', hedefPar: 3, carklar: [{ t: 10 }, { t: 8, p: 0, a: 0 }, { t: 10, p: 1, a: 60 }] },
  { ad: 'Dirsek', hedefPar: 3, carklar: [{ t: 12 }, { t: 6, p: 0, a: -30 }, { t: 10, p: 1, a: 30 }] },
  { ad: 'Dörtgen', hedefPar: 4, carklar: [{ t: 10 }, { t: 8, p: 0, a: 0 }, { t: 10, p: 1, a: 90 }, { t: 8, p: 2, a: 180 }] },
  { ad: 'Yıldız', hedefPar: 5, carklar: [{ t: 12 }, { t: 8, p: 0, a: -90 }, { t: 8, p: 0, a: 30 }, { t: 8, p: 0, a: 150 }] },
  { ad: 'Kelebek', hedefPar: 6, carklar: [{ t: 10 }, { t: 8, p: 0, a: 0 }, { t: 8, p: 0, a: 180 }, { t: 6, p: 1, a: -90 }, { t: 6, p: 2, a: 90 }] },
  { ad: 'Kilitli köprü', hedefPar: 6, carklar: [{ t: 12 }, { t: 8, p: 0, a: 0, kilit: true }, { t: 12, p: 1, a: 0 }, { t: 6, p: 0, a: -120 }, { t: 6, p: 2, a: 60 }] },
  { ad: 'Haç', hedefPar: 7, carklar: [{ t: 12 }, { t: 8, p: 0, a: -90 }, { t: 8, p: 0, a: 0 }, { t: 8, p: 0, a: 90 }, { t: 8, p: 0, a: 180 }, { t: 6, p: 2, a: -45 }] },
  { ad: 'Saat kulesi', hedefPar: 8, carklar: [{ t: 12, kilit: true }, { t: 8, p: 0, a: -90 }, { t: 8, p: 0, a: 30 }, { t: 8, p: 0, a: 150 }, { t: 6, p: 1, a: -90 }, { t: 6, p: 2, a: 30 }] },
];

// Basit tohumlu rastgele sayı üretici (her çalıştırmada aynı bölümler çıksın diye).
function rng(tohum) {
  let s = tohum >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function cakismaKontrol(yapi, ad) {
  const c = yapi.carklar;
  for (let a = 0; a < c.length; a++) for (let b = a + 1; b < c.length; b++) {
    if (yapi.komsu[a].includes(b)) continue;
    const d = Math.hypot(c[a].x - c[b].x, c[a].y - c[b].y);
    if (d < c[a].r + c[b].r + 14) throw new Error(`${ad}: ${a} ve ${b} numaralı çarklar üst üste biniyor (mesafe ${d.toFixed(1)})`);
  }
}

const cikti = [];
DUZENLER.forEach((d, no) => {
  const yapi = E.kur(d);
  cakismaKontrol(yapi, d.ad);
  const tappable = E.dokunulabilir(yapi);
  let enIyi = null;
  for (let tohum = 1; tohum < 4000; tohum++) {
    const r = rng(tohum * 7919 + no);
    const hedef = yapi.carklar.map(c => Math.floor(r() * c.t));
    let bas = hedef.slice();
    const adim = 2 + Math.floor(r() * (d.hedefPar * 2 + 2));
    for (let k = 0; k < adim; k++) bas = E.uygula(yapi, bas, tappable[Math.floor(r() * tappable.length)], -1);
    // Hiçbir çark başlangıçta hedefinde olmasın (ilk bölüm hariç hepsi karışık görünsün).
    if (bas.some((p, i) => p === hedef[i]) && no > 0) continue;
    const sonuc = E.coz(yapi, bas, hedef);
    if (sonuc.mesafe <= 0) continue;
    const fark = Math.abs(sonuc.mesafe - d.hedefPar);
    if (!enIyi || fark < enIyi.fark) enIyi = { fark, bas, hedef, par: sonuc.mesafe };
    if (fark === 0) break;
  }
  if (!enIyi) throw new Error(`${d.ad}: uygun başlangıç bulunamadı`);
  cikti.push({ ad: d.ad, par: enIyi.par, carklar: d.carklar, baslangic: enIyi.bas, hedef: enIyi.hedef });
  console.log(`${String(no + 1).padStart(2)}. ${d.ad.padEnd(14)} çark: ${d.carklar.length}  en az hamle: ${enIyi.par}`);
});

const dosya = '// Bu dosya tools/bolum-uret.js tarafından üretilir. Elle düzenlemeyin.\n' +
  'window.CARKCI_BOLUMLER = ' + JSON.stringify(cikti, null, 1) + ';\n';
fs.writeFileSync(path.join(__dirname, '..', 'js', 'levels.js'), dosya);
console.log('js/levels.js yazıldı.');
