// Su Ustası bölüm üretici ve doğrulayıcı.
// Kullanım: node tools/bolum-uret.js  -> js/bolumler.js dosyasını yazar.
//
// Her bölüm için: depolar alt sırada dizilir, üstlerine kesişmeyen bir boru ağacı kurulur, borulara vanalar,
// bazı kavşaklara üç yollu vanalar, bazı depolar arasına taşma boruları eklenir. Rastgele bir doğru durum
// seçilir; akış hesaplanır ve depo hedefleri buna göre konur. Sonra vanaların BÜTÜN açık/kapalı
// kombinasyonları denenir; çözümü az (tercihen tek) olan ağlar seçilir. Başlangıç durumu, doğru çözümden
// yeterince uzak ve başarısız bir durumdur.
'use strict';
const fs = require('fs');
const path = require('path');
const M = require('../js/motor.js');

// depo: depo sayısı, vana: vanalı boru oranı, uc: üç yollu vana sayısı, tasma: taşma borusu sayısı,
// pas: paslı (dönmeyen) vana sayısı, bos: hedefi 0 olan en az depo sayısı, yari: yarım dolu hedef olsun
const PLAN = [
  { ad: 'İnce ve kalın', depo: 2, vana: 1, bos: 0 },
  { ad: 'Oran', depo: 3, vana: 1, bos: 1 },
  { ad: 'Çift boru', depo: 2, vana: 1, cift: 1, bos: 0 },
  { ad: 'Yarım depo', depo: 3, vana: 0.8, cift: 1, bos: 1, yari: true },
  { ad: 'Dört depo', depo: 4, vana: 1, bos: 1 },
  { ad: 'Üç yollu vana', depo: 4, vana: 0.7, uc: 1, bos: 1 },
  { ad: 'Paslı vana', depo: 4, vana: 0.9, pas: 1, cift: 1, bos: 1, yari: true },
  { ad: 'İnce ayar', depo: 4, vana: 0.8, cift: 2, bos: 1, yari: true },
  { ad: 'Taşma', depo: 4, vana: 0.9, tasma: 1, bos: 1 },
  { ad: 'Beşli', depo: 5, vana: 0.9, uc: 1, cift: 1, bos: 1 },
  { ad: 'Basınç', depo: 5, vana: 0.9, pas: 1, cift: 1, bos: 1, yari: true },
  { ad: 'Şelale', depo: 5, vana: 0.9, tasma: 1, bos: 1 },
  { ad: 'Kanal', depo: 5, vana: 0.9, tasma: 1, uc: 1, bos: 2 },
  { ad: 'Sulama', depo: 5, vana: 0.8, pas: 1, cift: 2, bos: 2, yari: true },
  { ad: 'Altılı', depo: 6, vana: 0.9, uc: 1, cift: 1, bos: 2 },
  { ad: 'Çifte taşma', depo: 6, vana: 0.8, tasma: 2, bos: 2 },
  { ad: 'Pompa evi', depo: 6, vana: 0.9, pas: 2, uc: 1, cift: 1, bos: 2 },
  { ad: 'Fabrika', depo: 6, vana: 0.8, tasma: 1, cift: 2, bos: 2, yari: true },
  { ad: 'Barajın altı', depo: 6, vana: 0.8, tasma: 2, uc: 1, bos: 2 },
  { ad: 'Yedili', depo: 7, vana: 0.8, uc: 1, cift: 1, bos: 2, yari: true },
  { ad: 'Arıtma', depo: 7, vana: 0.8, tasma: 1, pas: 1, cift: 1, bos: 2 },
  { ad: 'Kaskad', depo: 7, vana: 0.8, tasma: 2, uc: 1, bos: 2 },
  { ad: 'Su kulesi', depo: 7, vana: 0.8, pas: 2, uc: 2, cift: 1, bos: 3, yari: true },
  { ad: 'Kemer', depo: 7, vana: 0.8, tasma: 2, uc: 1, cift: 1, bos: 2 },
  { ad: 'Sekizli', depo: 8, vana: 0.75, uc: 2, cift: 1, bos: 2 },
  { ad: 'Şehir şebekesi', depo: 8, vana: 0.75, tasma: 1, pas: 2, uc: 1, cift: 1, bos: 3 },
  { ad: 'Çağlayan', depo: 8, vana: 0.75, tasma: 2, uc: 1, cift: 1, bos: 2 },
  { ad: 'Ana boru', depo: 8, vana: 0.75, tasma: 2, pas: 1, uc: 2, cift: 1, bos: 3, yari: true },
  { ad: 'Usta işi', depo: 8, vana: 0.65, tasma: 2, uc: 2, cift: 2, bos: 3 },
  { ad: 'Su Ustası', depo: 8, vana: 0.6, tasma: 2, pas: 2, uc: 2, cift: 2, bos: 3, yari: true },
];

function rng(tohum) {
  let s = tohum >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function uret(plan, r) {
  const T = plan.depo;
  const dugumler = [], kenarlar = [];
  const ekle = d => { dugumler.push(d); return dugumler.length - 1; };
  const depoX = []; for (let i = 0; i < T; i++) depoX.push(i * 2.0);
  let enDerin = 0;
  function kur(bas, son, derinlik) {
    if (son - bas === 1) return { depo: bas, derinlik };
    const n = son - bas;
    let parca = n >= 3 && r() < 0.4 ? 3 : 2;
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
  function olustur(n) {
    if (n.depo !== undefined) return ekle({ tip: 'depo', x: depoX[n.depo], y: altY + 0.9, kap: 0, hedef: 0, sira: n.depo });
    const cocuklar = n.cocuk.map(olustur);
    const x = cocuklar.reduce((s, c) => s + dugumler[c].x, 0) / cocuklar.length;
    const id = ekle({ tip: 'kavsak', x, y: n.derinlik });
    cocuklar.forEach(c => kenarlar.push({ a: id, b: c, yuva: null, tasma: false }));
    return id;
  }
  const kok = olustur(agac);
  // Çift giriş: bazı depolara, hemen üstündeki bir dağıtıcıdan farklı kalınlıkta iki boru iner
  const tumDepo = dugumler.map((d, i) => i).filter(i => dugumler[i].tip === 'depo');
  for (let k = 0; k < (plan.cift || 0); k++) {
    const aday = tumDepo.filter(i => !dugumler[i].cift);
    if (!aday.length) return null;
    const t = aday[Math.floor(r() * aday.length)];
    const giren = kenarlar.findIndex(e => e.b === t);
    const dag = ekle({ tip: 'kavsak', x: dugumler[t].x, y: altY - 0.45, dagitici: true });
    dugumler[t].cift = true;
    kenarlar[giren].b = dag;
    const kal = [[1, 2], [1, 3], [2, 3]][Math.floor(r() * 3)];
    if (r() < 0.5) kal.reverse();
    kenarlar.push({ a: dag, b: t, yuva: null, tasma: false, ofset: -0.36, kal: kal[0], ciftGiris: true });
    kenarlar.push({ a: dag, b: t, yuva: null, tasma: false, ofset: 0.36, kal: kal[1], ciftGiris: true });
  }
  const kaynak = ekle({ tip: 'kaynak', x: dugumler[kok].x, y: -1.2 });
  kenarlar.push({ a: kaynak, b: kok, yuva: null, tasma: false });

  const depolar = dugumler.map((d, i) => i).filter(i => dugumler[i].tip === 'depo').sort((a, b) => dugumler[a].sira - dugumler[b].sira);
  const tasmaAday = []; for (let i = 0; i + 1 < depolar.length; i++) tasmaAday.push(i);
  for (let k = 0; k < (plan.tasma || 0) && tasmaAday.length; k++) {
    const j = tasmaAday.splice(Math.floor(r() * tasmaAday.length), 1)[0];
    kenarlar.push({ a: depolar[j], b: depolar[j + 1], yuva: null, tasma: true });
  }

  // Boru kalınlıkları: ince 1, orta 2, kalın 3 (çift girişlerinki yukarıda verildi)
  kenarlar.forEach(e => { if (!e.kal) e.kal = e.a === kaynak ? 3 : 1 + Math.floor(r() * 3); });
  const yuvalar = [];
  // Üç yollu vanalar: tam iki çıkışlı kavşaklarda (dağıtıcılar hariç)
  const ikili = dugumler.map((d, i) => i).filter(i => dugumler[i].tip === 'kavsak' && !dugumler[i].dagitici && M.altCikislar({ dugumler, kenarlar }, i).length === 2);
  for (let k = 0; k < (plan.uc || 0); k++) {
    if (!ikili.length) return null;
    const i = ikili.splice(Math.floor(r() * ikili.length), 1)[0];
    dugumler[i].uc = true;
    yuvalar.push({ dugum: i, uc: true });
  }
  // Boru vanaları (kaynaktan çıkan ana boru hariç; taşma boruları hep vanalı)
  kenarlar.forEach((e, i) => {
    if (e.a === kaynak) return;
    if (dugumler[e.a].uc && r() < 0.5) return; // üç yollu vananın çıkışlarında daha az vana
    if (r() < plan.vana || e.tasma || e.ciftGiris) { e.yuva = yuvalar.length; yuvalar.push({ kenar: i }); }
  });
  if (yuvalar.length < 2 || yuvalar.length > 16) return null;

  const buyuk = plan.depo >= 7;
  const KAP = plan.yari ? [6, 8, 9, 12, 16, 18, 24].concat(buyuk ? [32, 36] : []) : [3, 4, 6, 8, 9, 12, 16].concat(buyuk ? [18, 24] : []);
  depolar.forEach(i => { dugumler[i].kap = KAP[Math.floor(r() * KAP.length)]; });
  const SU = buyuk ? [24, 36, 36, 48, 72] : [6, 12, 12, 18, 24, 24, 36];
  const bolum = { su: SU[Math.floor(r() * SU.length)], dugumler, kenarlar, yuvalar };

  // Doğru durum ve paslı vanalar
  const dogru = yuvalar.map(() => r() < 0.55);
  for (let k = 0; k < (plan.pas || 0); k++) {
    const aday = yuvalar.map((y, i) => i).filter(i => !yuvalar[i].pasli && !yuvalar[i].uc);
    if (!aday.length) return null;
    const i = aday[Math.floor(r() * aday.length)];
    yuvalar[i].pasli = true; yuvalar[i].acik = dogru[i];
  }
  const dz = dogru.filter((_, i) => !yuvalar[i].pasli);
  if (dz.length > 15) return null;
  const s = M.akis(bolum, dz);
  if (Object.keys(s.tasan).length || Object.keys(s.tikanan).length) return null;
  let dolu = 0, bos = 0, tam = true;
  depolar.forEach(i => {
    const v = s.seviye[i];
    if (Math.abs(v - Math.round(v)) > 1e-9) tam = false;
    dugumler[i].hedef = Math.round(v);
    if (v > 0) dolu++; else bos++;
  });
  if (!tam || dolu === 0 || bos < (plan.bos || 0)) return null;
  if (plan.yari && !depolar.some(i => dugumler[i].hedef > 0 && dugumler[i].hedef < dugumler[i].kap)) return null;
  if (plan.tasma && !kenarlar.some((e, i) => e.tasma && s.kenarSu[i] > 0)) return null;
  // Oran hesabı gereksin: bir kavşakta su farklı kalınlıktaki açık borulara bölünmeli
  const oranli = dugumler.some((d, n) => {
    const akan = M.cikislar(bolum, n).filter(i => !kenarlar[i].tasma && s.kenarSu[i] > 0);
    return akan.length >= 2 && new Set(akan.map(i => kenarlar[i].kal)).size > 1;
  });
  if (!oranli) return null;
  // Çift girişli depolarda çözüm, girişlerden en az birini kullanmalı
  if (plan.cift && !kenarlar.some((e, i) => e.ciftGiris && s.kenarSu[i] > 0)) return null;
  // Depo hedefleri dolu depo olmamalı hep: en az bir depo yarım kalsın (kapasite > hedef > 0)
  if (!depolar.some(i => s.seviye[i] > 0 && s.seviye[i] < dugumler[i].kap)) return null;
  const enCokCozum = plan.depo >= 8 ? 12 : 8;
  const tum = M.cozumler(bolum, enCokCozum);
  if (!tum.length || tum.length > enCokCozum) return null;
  // Başlangıç: en yakın çözümden en az yarı yarıya farklı, başarısız
  const n = dz.length, enAz = Math.max(1, Math.ceil(n * 0.4));
  for (let k = 0; k < 60; k++) {
    const bas = dz.map(() => r() < 0.5);
    const uzak = Math.min(...tum.map(c => M.fark(c, bas)));
    if (uzak < enAz) continue;
    if (M.degerlendir(bolum, M.akis(bolum, bas)).basari) continue;
    return Object.assign(bolum, { baslangic: bas, cozumler: tum, cozumSayisi: tum.length, uzak });
  }
  return null;
}

const cikti = [];
PLAN.forEach((plan, no) => {
  const r = rng(no * 69621 + 13);
  let enIyi = null;
  for (let d = 0; d < 30000; d++) {
    const b = uret(plan, r);
    if (!b) continue;
    const puan = -b.cozumSayisi * 5 + b.yuvalar.length + b.uzak;
    if (!enIyi || puan > enIyi.puan) enIyi = Object.assign(b, { puan });
    if (enIyi.cozumSayisi === 1 && d > 400) break;
  }
  if (!enIyi) throw new Error(plan.ad + ': bölüm üretilemedi');
  delete enIyi.puan;
  enIyi.ad = plan.ad;
  // Doğrulama: ipucunu takip ederek çöz
  let dz = enIyi.baslangic.slice(), adim = 0;
  for (let ip; (ip = M.ipucu(enIyi, dz)); adim++) { dz[ip.vana] = !dz[ip.vana]; if (adim > 30) throw new Error(plan.ad + ': ipucu döngüsü'); }
  if (!M.degerlendir(enIyi, M.akis(enIyi, dz)).basari) throw new Error(plan.ad + ': doğrulanamadı');
  if (M.degerlendir(enIyi, M.akis(enIyi, enIyi.baslangic)).basari) throw new Error(plan.ad + ': başlangıç zaten çözülmüş');
  cikti.push(enIyi);
  const depo = enIyi.dugumler.filter(d => d.tip === 'depo');
  console.log(`${String(no + 1).padStart(2)}. ${plan.ad.padEnd(15)} depo: ${depo.length}  kalınlık: ${enIyi.kenarlar.map(e => e.kal).join('')}  vana: ${String(enIyi.yuvalar.length).padStart(2)} (üç yollu ${enIyi.yuvalar.filter(y => y.uc).length}, paslı ${enIyi.yuvalar.filter(y => y.pasli).length})  taşma: ${enIyi.kenarlar.filter(e => e.tasma).length}  su: ${String(enIyi.su).padStart(2)}  çözüm: ${enIyi.cozumSayisi}  çevrilecek: ${adim}  hedefler: ${depo.map(d => d.hedef + '/' + d.kap).join(' ')}`);
});
fs.writeFileSync(path.join(__dirname, '..', 'js', 'bolumler.js'),
  '// Bu dosya tools/bolum-uret.js tarafından üretilir. Elle düzenlemeyin.\n' +
  'window.SU_BOLUMLER = ' + JSON.stringify(cikti) + ';\n');
console.log('js/bolumler.js yazıldı.');
