// Su Ustası oyun motoru: tarayıcıda ve Node'da (bölüm üretici) aynı kod çalışır.
//
// Kurallar:
// - Ana Vana açılınca kaynak, bölümde yazan miktarda su verir.
// - Su borulardan aşağı akar. Kavşakta su, AÇIK vanalı (ya da vanasız) çıkışlar arasında eşit bölünür.
//   Hiç açık çıkış yoksa su orada durur (tıkanır).
// - Depo kapasitesine kadar dolar. Fazlası, varsa ve vanası açıksa taşma borusundan yandaki depoya akar;
//   yoksa depo taşar (bölüm başarısız).
// - Başarı: her depo tam hedef seviyesinde, hiçbir depo taşmamış. Hedefi 0 olan depoya su girerse başarısız.
(function (root) {
  'use strict';

  // bolum: { su, dugumler: [{tip:'kaynak'|'kavsak'|'depo', x, y, kap, hedef}], kenarlar: [{a, b, yuva|null, tasma}],
  //          yuvalar: [{kenar, kilit, acik (kilitliyse sabit durum)}] }
  // dizilim: dokunulabilir (kilitsiz) yuvaların açık/kapalı durumu, yuva sırasıyla
  function vanaDurumlari(bolum, dizilim) {
    var d = [], k = 0;
    bolum.yuvalar.forEach(function (y) { d.push(y.kilit ? !!y.acik : !!dizilim[k++]); });
    return d;
  }

  function cikislar(bolum, n) {
    var l = [];
    bolum.kenarlar.forEach(function (e, i) { if (e.a === n) l.push(i); });
    return l;
  }

  // Akışı hesaplar. Dönüş: { seviye: {depo: miktar}, kenarSu: {kenar: miktar}, tasan: {depo: miktar}, tikanan: {dugum: miktar} }
  function akis(bolum, dizilim) {
    var acik = vanaDurumlari(bolum, dizilim);
    var kenarAcik = function (i) { var y = bolum.kenarlar[i].yuva; return y === null || y === undefined || acik[y]; };
    var s = { seviye: {}, kenarSu: {}, tasan: {}, tikanan: {} };
    bolum.dugumler.forEach(function (d, i) { if (d.tip === 'depo') s.seviye[i] = 0; });
    var sinir = 0;
    function ver(n, miktar) {
      if (miktar <= 1e-9 || ++sinir > 5000) return;
      var d = bolum.dugumler[n];
      if (d.tip === 'depo') {
        var bos = d.kap - s.seviye[n], giren = Math.min(bos, miktar), fazla = miktar - giren;
        s.seviye[n] += giren;
        if (fazla > 1e-9) {
          var tas = cikislar(bolum, n).filter(function (i) { return bolum.kenarlar[i].tasma; });
          if (tas.length && kenarAcik(tas[0])) { s.kenarSu[tas[0]] = (s.kenarSu[tas[0]] || 0) + fazla; ver(bolum.kenarlar[tas[0]].b, fazla); }
          else s.tasan[n] = (s.tasan[n] || 0) + fazla;
        }
        return;
      }
      var acikCikis = cikislar(bolum, n).filter(function (i) { return !bolum.kenarlar[i].tasma && kenarAcik(i); });
      if (!acikCikis.length) { s.tikanan[n] = (s.tikanan[n] || 0) + miktar; return; }
      var pay = miktar / acikCikis.length;
      acikCikis.forEach(function (i) { s.kenarSu[i] = (s.kenarSu[i] || 0) + pay; ver(bolum.kenarlar[i].b, pay); });
    }
    var kaynak = bolum.dugumler.findIndex(function (d) { return d.tip === 'kaynak'; });
    ver(kaynak, bolum.su);
    return s;
  }

  // Sonuç: { basari, sebep: 'tamam'|'yanlis'|'tasti'|'eksik'|'fazla', depo }
  function degerlendir(bolum, s) {
    var depolar = bolum.dugumler.map(function (d, i) { return i; }).filter(function (i) { return bolum.dugumler[i].tip === 'depo'; });
    for (var k = 0; k < depolar.length; k++) if (s.tasan[depolar[k]]) return { basari: false, sebep: 'tasti', depo: depolar[k] };
    for (k = 0; k < depolar.length; k++) {
      var i = depolar[k], d = bolum.dugumler[i];
      if (d.hedef === 0 && s.seviye[i] > 1e-9) return { basari: false, sebep: 'yanlis', depo: i };
    }
    for (k = 0; k < depolar.length; k++) {
      i = depolar[k]; d = bolum.dugumler[i];
      if (Math.abs(s.seviye[i] - d.hedef) > 1e-9) return { basari: false, sebep: s.seviye[i] < d.hedef ? 'eksik' : 'fazla', depo: i };
    }
    return { basari: true, sebep: 'tamam' };
  }

  function dokunulabilirSayisi(bolum) { return bolum.yuvalar.filter(function (y) { return !y.kilit; }).length; }

  // Bütün çözümleri bulur: açık vana sayısı başlangıçtakiyle aynı olan dizilimler (vanalar yalnızca yer değiştirir)
  function cozumler(bolum, acikSayisi) {
    var n = dokunulabilirSayisi(bolum), l = [];
    for (var m = 0; m < (1 << n); m++) {
      var say = 0, dz = [];
      for (var i = 0; i < n; i++) { var a = (m >> i) & 1; dz.push(!!a); say += a; }
      if (say !== acikSayisi) continue;
      if (degerlendir(bolum, akis(bolum, dz)).basari) l.push(dz);
    }
    return l;
  }

  // İki dizilim arasındaki en az yer değiştirme sayısı (açık/kapalı uyuşmayan çiftler)
  function farkSayisi(a, b) { var f = 0; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) f++; return f / 2; }

  // En yakın çözüme doğru bir sonraki yer değiştirme: [i, j] (i açık olmalı ama kapalı, j kapalı olmalı ama açık)
  function ipucu(bolum, dizilim) {
    var en = null;
    (bolum.cozumler || []).forEach(function (c) { var f = farkSayisi(c, dizilim); if (!en || f < en.f) en = { c: c, f: f }; });
    if (!en || en.f === 0) return null;
    var i = -1, j = -1;
    for (var k = 0; k < dizilim.length; k++) {
      if (en.c[k] && !dizilim[k] && i < 0) i = k;
      if (!en.c[k] && dizilim[k] && j < 0) j = k;
    }
    return { a: i, b: j, kalan: en.f };
  }

  var api = { vanaDurumlari: vanaDurumlari, cikislar: cikislar, akis: akis, degerlendir: degerlendir,
    dokunulabilirSayisi: dokunulabilirSayisi, cozumler: cozumler, farkSayisi: farkSayisi, ipucu: ipucu };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SuMotor = api;
})(this);
