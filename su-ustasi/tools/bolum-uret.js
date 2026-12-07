// Su Ustası bölüm üretici ve doğrulayıcı.
// Kullanım: node tools/bolum-uret.js  -> js/bolumler.js dosyasını yazar.
//
// Her bölüm için: depolar alt sırada dizilir, üstlerine kesişmeyen bir boru ağacı kurulur, borulara vana
// yuvaları eklenir, bazı depolar arasına taşma borusu konur. Rastgele bir "doğru dizilim" seçilir, akış
// hesaplanır ve depo hedefleri buna göre konur. Sonra bütün açık/kapalı dizilimleri denenerek bütün
// çözümler bulunur; az çözümlü (tercihen tek çözümlü) ağlar seçilir. Başlangıç, doğru dizilimin
// karıştırılmış hâlidir; en az hamle = en yakın çözüme kadar gereken yer değiştirme sayısı.
'use strict';
const fs = require('fs');
const path = require('path');
const M = require('../js/motor.js');

// depo: depo sayısı, vana: vanalı boru oranı, tasma: taşma borusu sayısı, kilit: kilitli vana sayısı,
// bos: hedefi 0 olan (su girmemesi gereken) en az depo sayısı, par: [en az, en çok] hamle, su: kaynak seçenekleri
const PLAN = [
  { ad: 'İlk damla', depo: 2, vana: 1, par: [1, 1], bos: 1 },
  { ad: 'Doğru yol', depo: 3, vana: 1, par: [1, 1], bos: 1 },
  { ad: 'İki yol', depo: 3, vana: 1, par: [1, 2], bos: 1 },
  { ad: 'Yarı yarıya', depo: 3, vana: 1, par: [2, 2], bos: 1, yari: true },
  { ad: 'Dört depo', depo: 4, vana: 0.9, par: [2, 2], bos: 1 },
  { ad: 'Çatal', depo: 4, vana: 1, par: [2, 3], bos: 1 },
  { ad: 'Kilitli vana', depo: 4, vana: 1, kilit: 1, par: [2, 3], bos: 1 },
  { ad: 'İnce ayar', depo: 4, vana: 1, par: [2, 3], bos: 1, yari: true },
  { ad: 'Taşma', depo: 4, vana: 0.9, tasma: 1, par: [2, 3], bos: 1 },
  { ad: 'Beşli', depo: 5, vana: 0.9, par: [2, 3], bos: 1 },
  { ad: 'Basınç', depo: 5, vana: 1, kilit: 1, par: [3, 3], bos: 1, yari: true },
  { ad: 'Şelale', depo: 5, vana: 0.9, tasma: 1, par: [3, 3], bos: 1 },
  { ad: 'Kanal', depo: 5, vana: 1, tasma: 1, kilit: 1, par: [3, 4], bos: 2 },
  { ad: 'Sulama', depo: 5, vana: 1, par: [3, 4], bos: 2, yari: true },
  { ad: 'Altılı', depo: 6, vana: 0.85, par: [3, 4], bos: 2 },
  { ad: 'Çifte taşma', depo: 6, vana: 0.9, tasma: 2, par: [3, 4], bos: 2 },
  { ad: 'Pompa evi', depo: 6, vana: 1, kilit: 2, par: [3, 4], bos: 2 },
  { ad: 'Fabrika', depo: 6, vana: 1, tasma: 1, par: [4, 4], bos: 2, yari: true },
  { ad: 'Barajın altı', depo: 6, vana: 1, tasma: 2, kilit: 1, par: [4, 5], bos: 2 },
  { ad: 'Yedili', depo: 7, vana: 0.85, par: [4, 5], bos: 2 },
  { ad: 'Arıtma', depo: 7, vana: 0.9, tasma: 1, kilit: 1, par: [4, 5], bos: 2 },
  { ad: 'Kaskad', depo: 7, vana: 0.9, tasma: 2, par: [4, 5], bos: 2 },
  { ad: 'Su kulesi', depo: 7, vana: 1, kilit: 2, par: [4, 5], bos: 3, yari: true },
  { ad: 'Kemer', depo: 7, vana: 1, tasma: 2, kilit: 1, par: [5, 5], bos: 2 },
  { ad: 'Sekizli', depo: 8, vana: 0.85, par: [4, 5], bos: 2 },
  { ad: 'Şehir şebekesi', depo: 8, vana: 0.9, tasma: 1, kilit: 2, par: [5, 6], bos: 3 },
  { ad: 'Çağlayan', depo: 8, vana: 0.9, tasma: 3, par: [5, 6], bos: 2 },
  { ad: 'Ana boru', depo: 8, vana: 1, tasma: 2, kilit: 2, par: [5, 6], bos: 3, yari: true },
  { ad: 'Usta işi', depo: 8, vana: 1, tasma: 2, kilit: 1, par: [6, 6], bos: 3 },
  { ad: 'Su Ustası', depo: 8, vana: 1, tasma: 3, kilit: 2, par: [6, 7], bos: 3, yari: true },
];

function rng(tohum) {
  let s = tohum >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function uret(plan, r) {
  const T = plan.depo;
  const dugumler = [], kenarlar = [];
  const ekle = d => { dugumler.push(d); return dugumler.length - 1; };
  // Depolar alt sırada; ağaç: bitişik depoları rastgele 2-3'lü gruplarla birleştir
  const depoX = []; for (let i = 0; i < T; i++) depoX.push(i * 2.0);
  let enDerin = 0;
  function kur(bas, son, derinlik) {          // [bas, son) depo aralığı için alt ağaç; düğüm listesi döner
    if (son - bas === 1) return { depo: bas, derinlik };
    const n = son - bas;
    let parca = n >= 3 && r() < 0.45 ? 3 : 2;
    if (parca > n) parca = n;
    // kesim noktaları
    const kesim = [bas];
    for (let k = 1; k < parca; k++) {
      const kalan = parca - k, enAz = kesim[k - 1] + 1, enCok = son - kalan;
      kesim.push(enAz + Math.floor(r() * (enCok - enAz + 1)));
    }
    kesim.push(son);
    const cocuk = [];
    for (let k = 0; k < parca; k++) cocuk.push(kur(kesim[k], kesim[k + 1], derinlik + 1));
    enDerin = Math.max(enDerin, derinlik);
    return { cocuk, derinlik };
  }
  const agac = kur(0, T, 0);
  const altY = enDerin + 1.6;
  // düğümleri oluştur
  function olustur(n) {
    if (n.depo !== undefined) {
      return ekle({ tip: 'depo', x: depoX[n.depo], y: altY + 0.9, kap: 0, hedef: 0, sira: n.depo });
    }
    const cocuklar = n.cocuk.map(olustur);
    const x = cocuklar.reduce((s, c) => s + dugumler[c].x, 0) / cocuklar.length;
    const id = ekle({ tip: 'kavsak', x, y: n.derinlik });
    cocuklar.forEach(c => kenarlar.push({ a: id, b: c, yuva: null, tasma: false }));
    return id;
  }
  const kok = olustur(agac);
  const kaynak = ekle({ tip: 'kaynak', x: dugumler[kok].x, y: -1.2 });
  kenarlar.push({ a: kaynak, b: kok, yuva: null, tasma: false });

  // Taşma boruları: bitişik depolar arasında (soldan sağa)
  const depolar = dugumler.map((d, i) => i).filter(i => dugumler[i].tip === 'depo').sort((a, b) => dugumler[a].sira - dugumler[b].sira);
  const tasmaAday = []; for (let i = 0; i + 1 < depolar.length; i++) tasmaAday.push(i);
  for (let k = 0; k < (plan.tasma || 0) && tasmaAday.length; k++) {
    const j = tasmaAday.splice(Math.floor(r() * tasmaAday.length), 1)[0];
    // aynı depodan iki taşma olmasın; zincir olabilir
    kenarlar.push({ a: depolar[j], b: depolar[j + 1], yuva: null, tasma: true });
  }

  // Vana yuvaları: kaynaktan çıkan ana boru hariç
  const yuvalar = [];
  kenarlar.forEach((e, i) => {
    if (e.a === kaynak) return;
    if (r() < plan.vana || e.tasma) { e.yuva = yuvalar.length; yuvalar.push({ kenar: i, kilit: false }); }
  });
  if (yuvalar.length < 2 || yuvalar.length > 16) return null;

  // Kapasiteler ve su miktarı
  const KAP = plan.yari ? [2, 4, 4, 6, 8] : [2, 3, 4, 6];
  depolar.forEach(i => { dugumler[i].kap = KAP[Math.floor(r() * KAP.length)]; });
  const SU = [4, 6, 8, 12];
  const bolum = { su: SU[Math.floor(r() * SU.length)], dugumler, kenarlar, yuvalar };

  // Doğru dizilim: rastgele; kilitli vanalar bunun içinden seçilir
  const dogru = yuvalar.map(() => r() < 0.55);
  const kilitler = [];
  for (let k = 0; k < (plan.kilit || 0); k++) {
    const aday = yuvalar.map((y, i) => i).filter(i => !yuvalar[i].kilit);
    const i = aday[Math.floor(r() * aday.length)];
    yuvalar[i].kilit = true; yuvalar[i].acik = dogru[i]; kilitler.push(i);
  }
  const dz = dogru.filter((_, i) => !yuvalar[i].kilit);
  // Hedefler bu dizilimin sonucu
  const s = M.akis(bolum, dz);
  if (Object.keys(s.tasan).length || Object.keys(s.tikanan).length) return null;
  let doluDepo = 0, bosDepo = 0, tamSayi = true;
  depolar.forEach(i => {
    const v = s.seviye[i];
    if (Math.abs(v - Math.round(v)) > 1e-9) tamSayi = false;
    dugumler[i].hedef = Math.round(v);
    if (v > 0) doluDepo++; else bosDepo++;
  });
  if (!tamSayi || doluDepo === 0 || bosDepo < (plan.bos || 0)) return null;
  if (plan.yari && !depolar.some(i => dugumler[i].hedef > 0 && dugumler[i].hedef < dugumler[i].kap)) return null;
  // Taşma borusu gerçekten kullanılmalı (taşma planlıysa)
  if (plan.tasma && !kenarlar.some((e, i) => e.tasma && s.kenarSu[i] > 0)) return null;
  // Her vana önemli olmalı: tek başına çevrilince sonuç değişmeli değil ama en azından doğru dizilimde suyu taşıyan ya da kesen yerde
  const acikSayisi = dz.filter(Boolean).length;
  if (acikSayisi === 0 || acikSayisi === dz.length) return null;
  const tum = M.cozumler(bolum, acikSayisi);
  if (!tum.length) return null;
  // Başlangıç: istenen hamle aralığında karıştırma
  for (let k = 0; k < 80; k++) {
    const bas = dz.slice();
    for (let i = bas.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bas[i], bas[j]] = [bas[j], bas[i]]; }
    const par = Math.min(...tum.map(c => M.farkSayisi(c, bas)));
    if (par < plan.par[0] || par > plan.par[1]) continue;
    if (M.degerlendir(bolum, M.akis(bolum, bas)).basari) continue;
    return Object.assign(bolum, { ad: plan.ad, baslangic: bas, cozumler: tum.slice(0, 64), cozumSayisi: tum.length, par });
  }
  return null;
}

const cikti = [];
PLAN.forEach((plan, no) => {
  const r = rng(no * 48271 + 5);
  let enIyi = null;
  for (let d = 0; d < 20000; d++) {
    const b = uret(plan, r);
    if (!b) continue;
    const puan = -b.cozumSayisi * 4 + b.yuvalar.length - Math.abs(b.par - plan.par[1]) * 2;
    if (!enIyi || puan > enIyi.puan) enIyi = Object.assign(b, { puan });
    if (enIyi.cozumSayisi === 1 && enIyi.par === plan.par[1] && d > 200) break;
  }
  if (!enIyi) throw new Error(plan.ad + ': bölüm üretilemedi');
  delete enIyi.puan;
  // Doğrulama: ipucunu takip ederek çöz
  let dz = enIyi.baslangic.slice(), adim = 0;
  while (true) {
    const ip = M.ipucu(enIyi, dz);
    if (!ip) break;
    [dz[ip.a], dz[ip.b]] = [dz[ip.b], dz[ip.a]]; adim++;
    if (adim > 20) throw new Error(plan.ad + ': ipucu döngüye girdi');
  }
  if (!M.degerlendir(enIyi, M.akis(enIyi, dz)).basari || adim !== enIyi.par) throw new Error(plan.ad + ': doğrulanamadı');
  cikti.push(enIyi);
  const depo = enIyi.dugumler.filter(d => d.tip === 'depo');
  console.log(`${String(no + 1).padStart(2)}. ${plan.ad.padEnd(15)} depo: ${depo.length}  vana: ${String(enIyi.yuvalar.length).padStart(2)} (kilitli ${enIyi.yuvalar.filter(y => y.kilit).length})  taşma: ${enIyi.kenarlar.filter(e => e.tasma).length}  su: ${String(enIyi.su).padStart(2)}  en az: ${enIyi.par}  çözüm: ${enIyi.cozumSayisi}  hedefler: ${depo.map(d => d.hedef + '/' + d.kap).join(' ')}`);
});
fs.writeFileSync(path.join(__dirname, '..', 'js', 'bolumler.js'),
  '// Bu dosya tools/bolum-uret.js tarafından üretilir. Elle düzenlemeyin.\n' +
  'window.SU_BOLUMLER = ' + JSON.stringify(cikti) + ';\n');
console.log('js/bolumler.js yazıldı.');
