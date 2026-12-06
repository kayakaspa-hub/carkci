// Işık Ustası oyun motoru: tarayıcıda ve Node'da (bölüm üretici) aynı kod çalışır.
//
// Kurallar:
// - Lazerler (kaynak) sabit bir yöne kırmızı, mavi ya da sarı ışık gönderir.
// - Ayna "/" ya da "\" durumundadır; dokununca öbür duruma döner ve ışığı 90° yansıtır.
// - Bölücü cam ışığı ikiye ayırır: bir kısmı düz geçer, bir kısmı yansır. O da dokununca döner.
// - Kristaller şeffaftır: ışık içinden geçer. Kristal, üzerinden geçen ışıkların karışımıyla yanar
//   ve yalnızca kendi rengindeki karışımla doğru yanar (kırmızı + mavi = mor gibi).
// - Duvar ve lazer gövdesi ışığı durdurur.
// - Bütün kristaller doğru renkte yandığında bölüm biter.
(function (root) {
  'use strict';

  var KIRMIZI = 1, MAVI = 2, SARI = 4;
  var RENK_ADI = { 1: 'kırmızı', 2: 'mavi', 4: 'sarı', 3: 'mor', 5: 'turuncu', 6: 'yeşil', 7: 'beyaz' };
  var YON = { D: [1, 0], B: [-1, 0], G: [0, 1], K: [0, -1] }; // doğu, batı, güney, kuzey

  // Dokunulabilir parçaların (ayna ve bölücü) listesi
  function dokunulabilir(seviye) {
    var l = [];
    seviye.parcalar.forEach(function (p, i) { if ((p.tip === 'ayna' || p.tip === 'bolucu') && !p.sabit) l.push(i); });
    return l;
  }

  // Parçaların yönelimleri: dokunulabilirler 'yonler' dizisinden, sabitler kendi 'o' değerinden
  function yonelimler(seviye, yonler) {
    var o = {}, d = dokunulabilir(seviye);
    d.forEach(function (idx, k) { o[idx] = yonler[k]; });
    seviye.parcalar.forEach(function (p, i) { if (p.sabit) o[i] = p.o; });
    return o;
  }

  function yansit(dx, dy, o) { return o === 0 ? [-dy, -dx] : [dy, dx]; } // 0 = "/", 1 = "\"

  // Bütün ışınları izler.
  // Dönüş: { isinlar: [{ renk, parcalar: [[x1,y1,x2,y2], ...] }], kristal: { parcaNo: renkMaskesi }, isabet: { parcaNo: true } }
  function isle(seviye, yonler) {
    var w = seviye.w, h = seviye.h;
    var izgara = {};
    seviye.parcalar.forEach(function (p, i) { izgara[p.x + ',' + p.y] = i; });
    var o = yonelimler(seviye, yonler);
    var sonuc = { isinlar: [], kristal: {}, isabet: {} };
    seviye.parcalar.forEach(function (p, i) { if (p.tip === 'kristal') sonuc.kristal[i] = 0; });

    seviye.parcalar.forEach(function (kaynak) {
      if (kaynak.tip !== 'kaynak') return;
      var isin = { renk: kaynak.renk, parcalar: [] };
      var gorulen = {};
      var kristalGordu = {};
      var yigin = [[kaynak.x, kaynak.y, YON[kaynak.yon][0], YON[kaynak.yon][1]]];
      var sinir = 0;
      while (yigin.length && sinir++ < 4000) {
        var s = yigin.pop(), x = s[0], y = s[1], dx = s[2], dy = s[3];
        while (true) {
          var nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) {
            isin.parcalar.push([x, y, x + dx * 0.5, y + dy * 0.5]);
            break;
          }
          var anahtar = nx + ',' + ny + ',' + dx + ',' + dy;
          if (gorulen[anahtar]) { isin.parcalar.push([x, y, nx, ny]); break; }
          gorulen[anahtar] = true;
          var pi = izgara[nx + ',' + ny];
          var p = pi === undefined ? null : seviye.parcalar[pi];
          if (p && (p.tip === 'duvar' || p.tip === 'kaynak')) {
            isin.parcalar.push([x, y, nx - dx * 0.5, ny - dy * 0.5]);
            break;
          }
          isin.parcalar.push([x, y, nx, ny]);
          x = nx; y = ny;
          if (!p) continue;
          if (p.tip === 'kristal') {
            if (!kristalGordu[pi]) { sonuc.kristal[pi] |= kaynak.renk; kristalGordu[pi] = true; }
            continue;
          }
          sonuc.isabet[pi] = true;
          var r = yansit(dx, dy, o[pi]);
          if (p.tip === 'bolucu') yigin.push([x, y, dx, dy]); // düz geçen kısım
          dx = r[0]; dy = r[1];
        }
      }
      sonuc.isinlar.push(isin);
    });
    return sonuc;
  }

  function tamamMi(seviye, sonuc) {
    for (var i = 0; i < seviye.parcalar.length; i++) {
      var p = seviye.parcalar[i];
      if (p.tip === 'kristal' && sonuc.kristal[i] !== p.renk) return false;
    }
    return true;
  }

  // Mevcut yönelimden en yakın çözüme kaç dokunuş var; hangi parçalara dokunulmalı (ışık sırasına göre).
  function enYakinCozum(seviye, yonler) {
    var en = null;
    (seviye.cozumler || []).forEach(function (c) {
      var fark = [];
      for (var k = 0; k < c.length; k++) if (c[k] !== yonler[k]) fark.push(k);
      if (!en || fark.length < en.fark.length) en = { cozum: c, fark: fark };
    });
    if (!en) return null;
    // Dokunuş sırası: ışığın çözüm durumunda o parçaya ulaştığı sıraya göre
    var d = dokunulabilir(seviye), sira = isikSirasi(seviye, en.cozum);
    en.fark.sort(function (a, b) {
      var sa = sira[d[a]], sb = sira[d[b]];
      return (sa === undefined ? 1e9 : sa) - (sb === undefined ? 1e9 : sb);
    });
    return en;
  }

  function isikSirasi(seviye, yonler) {
    var s = isle(seviye, yonler), sira = {}, n = 0, izgara = {};
    seviye.parcalar.forEach(function (p, i) { izgara[p.x + ',' + p.y] = i; });
    s.isinlar.forEach(function (isin) {
      isin.parcalar.forEach(function (sg) {
        var pi = izgara[sg[2] + ',' + sg[3]];
        if (pi !== undefined && sira[pi] === undefined) sira[pi] = n++;
      });
    });
    return sira;
  }

  var api = { KIRMIZI: KIRMIZI, MAVI: MAVI, SARI: SARI, RENK_ADI: RENK_ADI, YON: YON,
    dokunulabilir: dokunulabilir, isle: isle, tamamMi: tamamMi, enYakinCozum: enYakinCozum };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.IsikMotor = api;
})(this);
