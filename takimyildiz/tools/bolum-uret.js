// Takımyıldız bölüm üretici ve doğrulayıcı.
// Kullanım: node tools/bolum-uret.js  -> js/bolumler.js dosyasını yazar.
//
// Her bölüm için renkli yıldızlar rastgele yerleştirilir. Her rengin olası bütün "bağlantı ağaçları"
// (yıldızları birbirine bağlayan, kendi içinde kesişmeyen çizgi kümeleri) çıkarılır ve renkler arası
// kesişmeyen bir seçim aranır. Çözümü olmayan yerleşimler atılır. Zorluk için:
//  - "tuzak": her rengi en kısa çizgilerle bağlamak (akla ilk gelen yol) kesişmeye yol açmalı,
//  - geçerli seçimlerin bütün seçimlere oranı küçük olmalı.
'use strict';
const fs = require('fs');
const path = require('path');
const G = require('../js/geometri.js');

const TAKIMYILDIZLAR = [
  ['Küçük Ayı', 'Kutup Yıldızı bu takımyıldızdadır; yüzyıllardır yön bulmak için kullanılır.'],
  ['Büyük Ayı', 'En parlak yedi yıldızı, "Büyük Kepçe" adıyla bilinen tanıdık bir şekil oluşturur.'],
  ['Kraliçe', 'Parlak yıldızları gökyüzünde W ya da M harfine benzer.'],
  ['Avcı', 'Kemerindeki yan yana üç yıldızla tanınır. Omzundaki Betelgeuse dev bir kırmızı yıldızdır.'],
  ['İkizler', 'En parlak iki yıldızının adı mitolojideki ikiz kardeşlerden gelir: Castor ve Pollux.'],
  ['Aslan', 'En parlak yıldızı Regulus\'tur; adı Latincede "küçük kral" demektir.'],
  ['Akrep', 'Kalbinde kırmızı renkli dev yıldız Antares parlar.'],
  ['Kuğu', 'Haç biçimi yüzünden "Kuzey Haçı" da denir. En parlak yıldızı Deneb\'dir.'],
  ['Çalgı', 'Gökyüzünün en parlak yıldızlarından Vega bu küçük takımyıldızdadır.'],
  ['Kartal', 'En parlak yıldızı Altair, Dünya\'ya en yakın parlak yıldızlardandır.'],
  ['Boğa', 'Parlak yıldızı Aldebaran\'ın yanında, Ülker yıldız kümesi de bu takımyıldızdadır.'],
  ['Büyük Köpek', 'Gece gökyüzünün en parlak yıldızı Sirius bu takımyıldızdadır.'],
  ['Çoban', 'Turuncu renkli parlak yıldızı Arcturus, kuzey göğünün en parlak yıldızıdır.'],
  ['Başak', 'En parlak yıldızı Spica, mavimsi beyaz renkte parlar.'],
  ['Andromeda', 'Andromeda Gökadası, çıplak gözle görülebilen en uzak cisimlerden biridir.'],
  ['Kahraman', 'Her ağustosta izlenen Perseid meteor yağmuru bu takımyıldızın yönünden gelir.'],
  ['Kanatlı At', 'Dört parlak yıldızı gökyüzünde büyük bir kare oluşturur: "Pegasus Karesi".'],
  ['Kuzey Tacı', 'Yıldızları yarım daire şeklinde dizilir ve bir taca benzer.'],
  ['Yay', 'Samanyolu\'nun merkezi, bu takımyıldızın bulunduğu yöndedir.'],
  ['Terazi', 'Eski çağlarda yıldızları, Akrep\'in kıskaçları olarak görülürdü.'],
  ['Koç', 'Yaklaşık iki bin yıl önce ilkbahar noktası bu takımyıldızdaydı.'],
  ['Balık', 'İlkbahar noktası, yani Güneş\'in ilkbaharda ekvatoru geçtiği yer bugün bu takımyıldızdadır.'],
  ['Kova', 'Antik çağlardan beri su döken bir figür olarak çizilen çok eski bir takımyıldızdır.'],
  ['Oğlak', 'Zodyak takımyıldızlarının en sönüklerinden biridir.'],
  ['Yengeç', 'İçinde "Arı Kovanı" adlı, çıplak gözle bulanık görülen bir yıldız kümesi vardır.'],
  ['Ejderha', 'Yıldızlarından Thuban, binlerce yıl önce kutup yıldızıydı.'],
  ['Herkül', 'Yüz binlerce yıldızın toplandığı M13 küresel yıldız kümesi buradadır.'],
  ['Yılancı', 'Güneş her yıl bu takımyıldızdan geçer, ama Zodyak burçlarına dahil edilmez.'],
  ['Erboğa', 'Güneş\'e en yakın yıldız sistemi Alfa Erboğa bu takımyıldızdadır.'],
  ['Güney Haçı', 'Gökyüzündeki 88 takımyıldızın en küçüğüdür; güney yarımkürede yön bulmaya yarar.'],
  ['Kral', 'Yıldızlarından δ Kral, parlaklığı düzenli değişen ve uzaklık ölçmeye yarayan Sefeid yıldızlarına adını verdi.'],
  ['Arabacı', 'Parlak yıldızı Capella, aslında birbirinin çevresinde dönen iki dev yıldızdan oluşur.'],
  ['Küçük Köpek', 'Parlak yıldızı Procyon, Sirius ve Betelgeuse ile birlikte "Kış Üçgeni"ni oluşturur.'],
  ['Tek Boynuzlu At', 'Avcı ile Büyük Köpek arasında, sönük yıldızlarla ve renkli bulutsularla dolu bir takımyıldızdır.'],
  ['Su Yılanı', 'Gökyüzünün en büyük takımyıldızıdır; gökte upuzun kıvrılan bir yılan gibi uzanır.'],
  ['Kuzgun', 'Dört parlak yıldızı gökyüzünde küçük bir dörtgen ya da yelken gibi görünür.'],
  ['Kadeh', 'Mitolojide Apollon\'un kadehidir; yanındaki Kuzgun ve Su Yılanı ile aynı efsaneyi anlatır.'],
  ['Balina', 'İçindeki Mira, parlaklığı aylar içinde artıp sönen, keşfedilen ilk değişen yıldızlardandır.'],
  ['Irmak', 'Gökyüzünde kıvrılan uzun bir nehir gibi uzanır; ucundaki Achernar çok hızlı döndüğü için basıktır.'],
  ['Tavşan', 'Avcı\'nın ayaklarının dibinde, av köpeklerinden kaçan bir tavşan olarak çizilir.'],
  ['Güvercin', 'Mitolojide Nuh\'un tufandan sonra saldığı güvercini temsil eder.'],
  ['Kıç', 'Eskiden dev bir gemi olan Argo takımyıldızının kıç kısmıdır; Argo sonradan üç parçaya ayrıldı.'],
  ['Yelken', 'Argo gemisinin yelkenidir; içinde patlamış bir yıldızın kalıntısı olan Yelken Atarcası vardır.'],
  ['Omurga', 'Gece göğünün ikinci en parlak yıldızı Canopus bu takımyıldızdadır.'],
  ['Kurt', 'Eski Yunanlar onu Erboğa\'nın mızrağına takılmış bir hayvan olarak çizerdi.'],
  ['Sunak', 'Mitolojide tanrıların Titanlara karşı birlik yemini ettiği sunaktır.'],
  ['Güney Balığı', 'Parlak yıldızı Fomalhaut "Sonbaharın Yalnız Yıldızı" diye bilinir ve etrafında bir toz halkası vardır.'],
  ['Turna', 'Güney göğünde uzun boyunlu, uçan bir turna kuşu olarak görülür.'],
  ['Tukan', 'İçinde Samanyolu\'nun komşusu Küçük Macellan Bulutu bulunur.'],
  ['Anka', 'Kendi küllerinden yeniden doğan efsanevi kuş Anka\'nın adını taşır.'],
  ['Tavus', 'En parlak yıldızına İngilizcede "Tavus Kuşu" (Peacock) adı verilmiştir.'],
  ['Uçan Balık', 'Denizcilerin anlattığı, sudan sıçrayıp süzülen balıklardan esinlenmiş küçük bir takımyıldızdır.'],
  ['Kılıçbalığı', 'İçinde Samanyolu\'nun uydu gökadası Büyük Macellan Bulutu yer alır.'],
  ['Kertenkele', 'Kuğu ile Andromeda arasında, zikzak biçimli küçük bir takımyıldızdır.'],
  ['Zürafa', 'Çok geniş bir alan kaplar ama en parlak yıldızları bile çıplak gözle zor seçilir.'],
  ['Vaşak', 'Adının, onu görmek için vaşak kadar keskin gözler gerektiği şakasından geldiği anlatılır.'],
  ['Berenike\'nin Saçı', 'Bir kraliçenin tanrılara adadığı saçlarını temsil eder; içinde çok sayıda gökada vardır.'],
  ['Av Köpekleri', 'Çoban\'ın tasmalı iki av köpeğidir; yakınındaki Girdap Gökadası ünlüdür.'],
  ['Yunus', 'Küçük ama belirgin bir elmas şekli vardır; uzun zamandır sıçrayan bir yunus olarak görülür.'],
  ['Ok', 'Gökyüzünün en küçük takımyıldızlarından biridir; Herkül\'ün attığı bir oka benzetilir.'],
];

// renk: renk sayısı, yildiz: [en az, en çok] yıldız sayısı (renk başına), tuzak: en kısa yol kesişmeli
const PLAN = [
  { renk: 2, yildiz: [2, 3] }, { renk: 2, yildiz: [3, 3] }, { renk: 3, yildiz: [2, 3], tuzak: true },
  { renk: 3, yildiz: [3, 3], tuzak: true }, { renk: 3, yildiz: [3, 4], tuzak: true }, { renk: 4, yildiz: [2, 3], tuzak: true },
  { renk: 4, yildiz: [3, 3], tuzak: true }, { renk: 4, yildiz: [3, 4], tuzak: true }, { renk: 4, yildiz: [3, 4], tuzak: true },
  { renk: 5, yildiz: [2, 3], tuzak: true }, { renk: 5, yildiz: [3, 3], tuzak: true }, { renk: 5, yildiz: [3, 4], tuzak: true },
  { renk: 5, yildiz: [3, 4], tuzak: true }, { renk: 5, yildiz: [3, 4], tuzak: true }, { renk: 6, yildiz: [2, 3], tuzak: true },
  { renk: 6, yildiz: [3, 3], tuzak: true }, { renk: 6, yildiz: [3, 4], tuzak: true }, { renk: 6, yildiz: [3, 4], tuzak: true },
  { renk: 6, yildiz: [3, 4], tuzak: true }, { renk: 6, yildiz: [3, 4], tuzak: true }, { renk: 7, yildiz: [2, 3], tuzak: true },
  { renk: 7, yildiz: [3, 3], tuzak: true }, { renk: 7, yildiz: [3, 3], tuzak: true }, { renk: 7, yildiz: [3, 4], tuzak: true },
  { renk: 7, yildiz: [3, 4], tuzak: true }, { renk: 7, yildiz: [3, 4], tuzak: true }, { renk: 7, yildiz: [3, 4], tuzak: true },
  { renk: 7, yildiz: [3, 4], tuzak: true }, { renk: 7, yildiz: [3, 4], tuzak: true }, { renk: 7, yildiz: [3, 4], tuzak: true },
];
// 31-60: sabit (baştan çizili, silinemeyen) çizgiler ve 8. renk
(function () {
  for (let n = 31; n <= 60; n++) {
    const renk = n <= 35 ? 7 : 8;
    const yildiz = n <= 33 ? [3, 3] : n <= 40 ? [3, 4] : n <= 50 ? [3, 4] : [3, 4];
    const sabit = n <= 33 ? 1 : n <= 45 ? 2 : 3;
    PLAN.push({ renk, yildiz, tuzak: true, sabit, sik: n > 45 });
  }
})();
const EN = 1, BOY = 1.5, KENAR = 0.09;

function rng(tohum) {
  let s = tohum >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// n yıldızlı bir rengin bütün bağlantı ağaçları (n-1 çizgi, hepsi bağlı, kendi içinde kesişmeyen)
function agaclar(yildizlar, uyeler) {
  const adaylar = [];
  for (let a = 0; a < uyeler.length; a++) for (let b = a + 1; b < uyeler.length; b++) {
    const i = uyeler[a], j = uyeler[b];
    if (G.yildizEngeli(yildizlar, i, j) < 0) adaylar.push([i, j]);
  }
  const n = uyeler.length, sonuc = [];
  const sec = (bas, secilen) => {
    if (secilen.length === n - 1) {
      if (G.renkBagli(yildizlar, secilen, yildizlar[uyeler[0]].r)) sonuc.push(secilen.slice());
      return;
    }
    for (let k = bas; k < adaylar.length; k++) {
      const e = adaylar[k];
      if (secilen.some(f => G.kesisir(yildizlar[e[0]], yildizlar[e[1]], yildizlar[f[0]], yildizlar[f[1]]))) continue;
      secilen.push(e); sec(k + 1, secilen); secilen.pop();
    }
  };
  sec(0, []);
  return sonuc;
}

// En kısa çizgilerle bağlama (akla ilk gelen yol): her renk için en kısa ağaç (Kruskal)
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

function capraz(liste) {
  for (let a = 0; a < liste.length; a++) for (let b = a + 1; b < liste.length; b++) if (liste[a].k(liste[b])) return true;
  return false;
}

function dene(plan, r) {
  const yildizlar = [];
  const enAz = plan.renk >= 8 ? 0.092 : plan.renk >= 6 ? 0.105 : 0.12;
  for (let renk = 0; renk < plan.renk; renk++) {
    const sayi = plan.yildiz[0] + Math.floor(r() * (plan.yildiz[1] - plan.yildiz[0] + 1));
    // Her renk gökyüzünde gevşek bir küme oluşturur (gerçek takımyıldızlar gibi); kümeler iç içe geçebilir
    const mx = KENAR + r() * (EN - 2 * KENAR), my = KENAR + r() * (BOY - 2 * KENAR), yay = 0.28 + r() * 0.22;
    for (let k = 0; k < sayi; k++) {
      let ok = false;
      for (let d = 0; d < 300 && !ok; d++) {
        const x = mx + (r() * 2 - 1) * yay, y = my + (r() * 2 - 1) * yay * 1.3;
        if (x < KENAR || x > EN - KENAR || y < KENAR || y > BOY - KENAR) continue;
        if (yildizlar.every(s => Math.hypot(s.x - x, s.y - y) > enAz)) { yildizlar.push({ x, y, r: renk, b: r() < 0.3 ? 1 : 0 }); ok = true; }
      }
      if (!ok) return null;
    }
  }
  const renkUye = [];
  for (let renk = 0; renk < plan.renk; renk++) renkUye.push(yildizlar.map((s, i) => i).filter(i => yildizlar[i].r === renk));
  const secenek = renkUye.map(u => agaclar(yildizlar, u));
  if (secenek.some(l => !l.length)) return null;
  const kesisir = (A, B) => A.some(e => B.some(f => G.kesisir(yildizlar[e[0]], yildizlar[e[1]], yildizlar[f[0]], yildizlar[f[1]])));
  // Renkler arası geçerli seçimleri say (en çok 5000)
  let gecerli = 0, ilk = null;
  const sira = renkUye.map((_, i) => i).sort((a, b) => secenek[a].length - secenek[b].length);
  const secili = [];
  const ara = d => {
    if (gecerli >= 5000) return;
    if (d === sira.length) { gecerli++; if (!ilk) ilk = secili.slice(); return; }
    for (const t of secenek[sira[d]]) {
      if (secili.some(s => kesisir(s, t))) continue;
      secili.push(t); ara(d + 1); secili.pop();
    }
  };
  ara(0);
  if (!gecerli) return null;
  const toplam = secenek.reduce((p, l) => p * l.length, 1);
  // Tuzak: en kısa bağlantılar kesişmeli
  const kisa = renkUye.map(u => enKisa(yildizlar, u));
  let kisaKesisir = false;
  for (let a = 0; a < kisa.length && !kisaKesisir; a++) for (let b = a + 1; b < kisa.length; b++) if (kesisir(kisa[a], kisa[b])) { kisaKesisir = true; break; }
  if (plan.tuzak && !kisaKesisir) return null;
  const cozum = [].concat(...ilk);
  let sabit = [];
  if (plan.sabit) {
    const kisaTum = [].concat(...kisa);
    const puanli = cozum.map(e => ({ e, p: kisaTum.filter(f => yildizlar[f[0]].r !== yildizlar[e[0]].r &&
      G.kesisir(yildizlar[e[0]], yildizlar[e[1]], yildizlar[f[0]], yildizlar[f[1]])).length + r() * 0.5 }));
    puanli.sort((a, b) => b.p - a.p);
    sabit = puanli.slice(0, plan.sabit).map(x => x.e);
    // Sabit çizgiler bir rengi tek başına bitirmesin
    for (const e of sabit) {
      const renkSabit = sabit.filter(f => yildizlar[f[0]].r === yildizlar[e[0]].r);
      if (G.renkBagli(yildizlar, renkSabit, yildizlar[e[0]].r)) return null;
    }
    if (puanli[0].p < 1) return null;
  }
  return { yildizlar, cozum, sabit, gecerli, toplam, oran: gecerli / toplam };
}

const cikti = [];
PLAN.forEach((plan, no) => {
  const r = rng(no * 104659 + 29);
  let enIyi = null;
  const denemeSayisi = no < 2 ? 50 : no < 30 ? 6000 : 2500;
  for (let tur = 0; tur < 40 && !enIyi; tur++) {
    const rr = tur === 0 ? r : rng(no * 104659 + 29 + tur * 7919);
    for (let d = 0; d < denemeSayisi; d++) {
      const s = dene(plan, rr);
      if (!s) continue;
      if (!enIyi || s.oran < enIyi.oran) enIyi = s;
    }
  }
  if (!enIyi) throw new Error((no + 1) + '. bölüm üretilemedi');
  // Doğrulama: çözüm çizgilerini kurallarla tek tek ekle
  const cizgiler = enIyi.sabit.map(e => e.slice());
  enIyi.cozum.forEach(([i, j]) => {
    if (cizgiler.some(c => c[0] === i && c[1] === j)) return;
    const k = G.cizgiKontrol(enIyi.yildizlar, cizgiler, i, j);
    if (!k.tamam) throw new Error((no + 1) + '. bölüm: çözüm çizgisi reddedildi (' + k.sebep + ')');
    cizgiler.push([i, j]);
  });
  if (!G.bitti(enIyi.yildizlar, cizgiler)) throw new Error((no + 1) + '. bölüm: çözüm bölümü bitirmiyor');
  const [ad, bilgi] = TAKIMYILDIZLAR[no];
  cikti.push({ ad, bilgi, yildizlar: enIyi.yildizlar.map(s => ({ x: +s.x.toFixed(4), y: +s.y.toFixed(4), r: s.r, b: s.b })), cozum: enIyi.cozum,
    ...(enIyi.sabit.length ? { sabit: enIyi.sabit } : {}) });
  console.log(`${String(no + 1).padStart(2)}. ${ad.padEnd(17)} renk: ${plan.renk} sabit: ${enIyi.sabit.length}  yıldız: ${String(enIyi.yildizlar.length).padStart(2)}  geçerli seçim: ${String(enIyi.gecerli).padStart(4)} / ${enIyi.toplam}  (%${(enIyi.oran * 100).toFixed(2)})`);
});
fs.writeFileSync(path.join(__dirname, '..', 'js', 'bolumler.js'),
  '// Bu dosya tools/bolum-uret.js tarafından üretilir. Elle düzenlemeyin.\n' +
  'window.YILDIZ_BOLUMLER = ' + JSON.stringify(cikti) + ';\n');
console.log('js/bolumler.js yazıldı.');
