// Su Ustası oyun motoru: tarayıcıda ve Node'da (bölüm üretici) aynı kod çalışır.
//
// Kurallar (gerçek tesisat):
// - Vanalar yerinde durur; dokununca açılır ya da kapanır. Paslı vana dönmez.
// - Ana Vana açılınca kaynak, bölümde yazan miktarda su verir. Su borulardan aşağı akar.
// - Kavşakta su, açık (ya da vanasız) çıkışlar arasında eşit bölünür. Açık çıkış yoksa su orada durur.
// - Üç yollu vana bir kavşaktadır ve suyun tamamını sol ya da sağ çıkışa yönlendirir.
// - Depo kapasitesine kadar dolar. Fazlası, varsa ve vanası açıksa taşma borusundan yandaki depoya akar;
//   yoksa depo taşar (başarısız).
// - Başarı: her depo tam hedef seviyesinde, hiçbir depo taşmamış. Hedefi 0 olan depoya su girerse başarısız.
(function (root) {
  'use strict';

  // bolum: { su, dugumler: [{tip:'kaynak'|'kavsak'|'depo', x, y, kap, hedef}], kenarlar: [{a, b, yuva|null, tasma}],
  //          yuvalar: [{kenar} | {dugum, uc:true}] + {pasli, acik (paslıysa sabit durum)} }
  // dizilim: paslı olmayan yuvaların durumu (yuva sırasıyla). Normal vana: true = açık.
  // Üç yollu vana: false = sol çıkış, true = sağ çıkış.
  function durumlar(bolum, dizilim) {
    var d = [], k = 0;
    bolum.yuvalar.forEach(function (y) { d.push(y.pasli ? !!y.acik : !!dizilim[k++]); });
    return d;
  }

  function cikislar(bolum, n) {
    var l = [];
    bolum.kenarlar.forEach(function (e, i) { if (e.a === n) l.push(i); });
    return l;
  }
  // Kavşağın normal çıkışları, soldan sağa
  function altCikislar(bolum, n) {
    return cikislar(bolum, n).filter(function (i) { return !bolum.kenarlar[i].tasma; })
      .sort(function (a, b) { return bolum.dugumler[bolum.kenarlar[a].b].x - bolum.dugumler[bolum.kenarlar[b].b].x; });
  }

  // Dönüş: { seviye: {depo: miktar}, kenarSu: {kenar: miktar}, tasan: {depo: miktar}, tikanan: {dugum: miktar} }
  function akis(bolum, dizilim) {
    var st = durumlar(bolum, dizilim);
    var ucVana = {};
    bolum.yuvalar.forEach(function (y, i) { if (y.uc) ucVana[y.dugum] = i; });
    var kenarAcik = function (i) { var y = bolum.kenarlar[i].yuva; return y === null || y === undefined || st[y]; };
    var s = { seviye: {}, kenarSu: {}, tasan: {}, tikanan: {} };
    bolum.dugumler.forEach(function (d, i) { if (d.tip === 'depo') s.seviye[i] = 0; });
    var sinir = 0;
    function ver(n, miktar) {
      if (miktar <= 1e-9 || ++sinir > 5000) return;
      var d = bolum.dugumler[n];
      if (d.tip === 'depo') {
        var giren = Math.min(d.kap - s.seviye[n], miktar), fazla = miktar - giren;
        s.seviye[n] += giren;
        if (fazla > 1e-9) {
          var tas = cikislar(bolum, n).filter(function (i) { return bolum.kenarlar[i].tasma; });
          if (tas.length && kenarAcik(tas[0])) { s.kenarSu[tas[0]] = (s.kenarSu[tas[0]] || 0) + fazla; ver(bolum.kenarlar[tas[0]].b, fazla); }
          else s.tasan[n] = (s.tasan[n] || 0) + fazla;
        }
        return;
      }
      var adaylar = altCikislar(bolum, n);
      if (ucVana[n] !== undefined) adaylar = [adaylar[st[ucVana[n]] ? adaylar.length - 1 : 0]];
      var acik = adaylar.filter(kenarAcik);
      if (!acik.length) { s.tikanan[n] = (s.tikanan[n] || 0) + miktar; return; }
      var pay = miktar / acik.length;
      acik.forEach(function (i) { s.kenarSu[i] = (s.kenarSu[i] || 0) + pay; ver(bolum.kenarlar[i].b, pay); });
    }
    ver(bolum.dugumler.findIndex(function (d) { return d.tip === 'kaynak'; }), bolum.su);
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

  function serbestSayisi(bolum) { return bolum.yuvalar.filter(function (y) { return !y.pasli; }).length; }

  // Bütün çözümler (bütün açık/kapalı kombinasyonları denenir)
  function cozumler(bolum, sinir) {
    var n = serbestSayisi(bolum), l = [];
    for (var m = 0; m < (1 << n); m++) {
      var dz = [];
      for (var i = 0; i < n; i++) dz.push(!!((m >> i) & 1));
      if (degerlendir(bolum, akis(bolum, dz)).basari) { l.push(dz); if (sinir && l.length > sinir) break; }
    }
    return l;
  }

  function fark(a, b) { var f = 0; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) f++; return f; }

  // İpucu: en yakın çözüme göre çevrilmesi gereken bir vana (dizilim sırası); hazırsa null
  function ipucu(bolum, dizilim) {
    var en = null;
    (bolum.cozumler || []).forEach(function (c) { var f = fark(c, dizilim); if (!en || f < en.f) en = { c: c, f: f }; });
    if (!en || en.f === 0) return null;
    for (var k = 0; k < dizilim.length; k++) if (en.c[k] !== dizilim[k]) return { vana: k, kalan: en.f };
    return null;
  }

  var api = { durumlar: durumlar, cikislar: cikislar, altCikislar: altCikislar, akis: akis, degerlendir: degerlendir,
    serbestSayisi: serbestSayisi, cozumler: cozumler, fark: fark, ipucu: ipucu };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SuMotor = api;
})(this);
