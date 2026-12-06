// Halka Çöz oyun motoru: tarayıcıda ve Node'da (bölüm üretici) aynı kod çalışır.
//
// Kurallar:
// - Halkalar petek düzeninde durur. Çoğu halkanın bir açıklığı vardır (C şekli).
// - Kelepçe bir halkaya aittir (onun rengindedir) ve komşu halkanın kenarını tutar.
// - Bir halkaya dokununca: halkanın kendi kelepçelerinden biri hâlâ başka halkayı tutuyorsa halka
//   kilitlidir, dönemez. Kilitli değilse saat yönünde döner; açıklığı kendisini tutan bir kelepçeye
//   gelince kenarı kelepçeden kayıp çıkar ve kelepçe düşer.
// - Ne tuttuğu ne de tutulduğu kelepçe kalmayan halka uçup gider.
// - Kapalı (tam) halkalar hiç tutulmaz; kelepçelerinin hepsi düşünce uçar.
// - Bütün halkalar gidince bölüm biter.
(function (root) {
  'use strict';

  var ADIM = 12; // bir tur = 12 adım (30°)
  // Petekte 6 komşu yönü (eksenel koordinat) ve 12'lik açı karşılıkları
  var KOMSU = [[1, 0, 0], [0, 1, 2], [-1, 1, 4], [-1, 0, 6], [0, -1, 8], [1, -1, 10]];

  function konum(h) { return { x: h.q + h.r / 2, y: h.r * Math.sqrt(3) / 2 }; }

  // Bölüm: { halkalar: [{q, r, renk, g (açıklık açısı, 0-11) | kapali}], baglar: [{sahip, tutulan}] }
  // Her bağın tutulan halka üzerindeki açısı komşuluk yönünden hesaplanır.
  function kur(bolum) {
    var h = bolum.halkalar;
    var baglar = bolum.baglar.map(function (b) {
      var A = h[b.sahip], B = h[b.tutulan];
      var dq = A.q - B.q, dr = A.r - B.r, aci = null;
      KOMSU.forEach(function (k) { if (k[0] === dq && k[1] === dr) aci = k[2]; });
      if (aci === null) throw new Error('Bağ komşu olmayan halkalar arasında');
      return { sahip: b.sahip, tutulan: b.tutulan, aci: aci };
    });
    return { halkalar: h, baglar: baglar };
  }

  function baslangic(yapi) {
    return {
      g: yapi.halkalar.map(function (h) { return h.kapali ? -1 : h.g; }),
      aktif: yapi.baglar.map(function () { return true; }),
      var: yapi.halkalar.map(function () { return true; })
    };
  }

  function kopya(d) { return { g: d.g.slice(), aktif: d.aktif.slice(), var: d.var.slice() }; }

  // i halkasının hâlâ tuttuğu kelepçeler (onu kilitleyenler)
  function tuttuklari(yapi, d, i) {
    var l = [];
    yapi.baglar.forEach(function (b, k) { if (d.aktif[k] && b.sahip === i) l.push(k); });
    return l;
  }
  function tutanlar(yapi, d, i) {
    var l = [];
    yapi.baglar.forEach(function (b, k) { if (d.aktif[k] && b.tutulan === i) l.push(k); });
    return l;
  }
  // Dokununca bir şey olacak mı (kilitli değil ve tutuluyor)
  function serbest(yapi, d, i) {
    return d.var[i] && !yapi.halkalar[i].kapali && tuttuklari(yapi, d, i).length === 0 && tutanlar(yapi, d, i).length > 0;
  }

  // Bağı kalmayan halkaları kaldır; kaldırılanları döndür
  function temizle(yapi, d) {
    var giden = [];
    yapi.halkalar.forEach(function (h, i) {
      if (!d.var[i]) return;
      if (tuttuklari(yapi, d, i).length === 0 && tutanlar(yapi, d, i).length === 0) { d.var[i] = false; giden.push(i); }
    });
    return giden;
  }

  // Dokunma. Dönüş: { durum, sonuc: 'kilitli' | 'dondu' | 'yok', adim, dusen (bağ no), giden: [halkalar], kilitleyen: [bağlar] }
  function dokun(yapi, d, i) {
    var yeni = kopya(d);
    if (!d.var[i]) return { durum: yeni, sonuc: 'yok' };
    var kilit = tuttuklari(yapi, d, i);
    if (yapi.halkalar[i].kapali || kilit.length) return { durum: yeni, sonuc: 'kilitli', kilitleyen: kilit };
    var tut = tutanlar(yapi, d, i);
    if (!tut.length) return { durum: yeni, sonuc: 'yok' };
    // Saat yönünde ilk kelepçeye kadar dön
    var enIyi = null;
    tut.forEach(function (k) {
      var adim = ((yapi.baglar[k].aci - d.g[i]) % ADIM + ADIM) % ADIM;
      if (adim === 0) adim = ADIM;
      if (!enIyi || adim < enIyi.adim) enIyi = { k: k, adim: adim };
    });
    yeni.g[i] = (d.g[i] + enIyi.adim) % ADIM;
    yeni.aktif[enIyi.k] = false;
    var giden = temizle(yapi, yeni);
    return { durum: yeni, sonuc: 'dondu', adim: enIyi.adim, dusen: enIyi.k, giden: giden };
  }

  function bitti(d) { return d.var.every(function (v) { return !v; }); }

  // Çözüm sırası: her adımda serbest bir halkaya dokun (bu oyunda yanlış ama geçerli hamle yoktur;
  // yalnızca kilitli halkaya dokunmak hatadır). Çözülemiyorsa null.
  function coz(yapi, d) {
    var yol = [], s = kopya(d), sinir = 1000;
    while (!bitti(s) && sinir--) {
      var i = -1;
      for (var k = 0; k < yapi.halkalar.length; k++) if (serbest(yapi, s, k)) { i = k; break; }
      if (i < 0) return null;
      yol.push(i);
      s = dokun(yapi, s, i).durum;
    }
    return bitti(s) ? yol : null;
  }

  var api = { ADIM: ADIM, KOMSU: KOMSU, konum: konum, kur: kur, baslangic: baslangic, kopya: kopya,
    tuttuklari: tuttuklari, tutanlar: tutanlar, serbest: serbest, dokun: dokun, bitti: bitti, coz: coz };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HalkaMotor = api;
})(this);
