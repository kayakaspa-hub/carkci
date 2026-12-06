// Çarkçı oyun motoru: tarayıcıda ve Node'da (doğrulama araçları) aynı kod çalışır.
(function (root) {
  'use strict';

  // Bir dişin "adım" uzunluğu (dünya birimi). Çarkın yarıçapı = diş sayısı * MODUL.
  var MODUL = 4;

  // Bölüm tanımından çarkların konumlarını ve komşuluklarını hesaplar.
  // Bölüm çarkı: { t: diş sayısı, p: ebeveyn indeksi, a: açı (derece), kilit: bool }
  function kur(bolum) {
    var carklar = bolum.carklar.map(function (c, i) {
      return { i: i, t: c.t, r: c.t * MODUL, kilit: !!c.kilit, x: 0, y: 0 };
    });
    bolum.carklar.forEach(function (c, i) {
      if (c.p === undefined || c.p === null) return;
      var e = carklar[c.p], k = carklar[i];
      var rad = (c.a * Math.PI) / 180;
      var d = e.r + k.r;
      k.x = e.x + Math.cos(rad) * d;
      k.y = e.y + Math.sin(rad) * d;
    });
    var komsu = carklar.map(function () { return []; });
    for (var a = 0; a < carklar.length; a++) {
      for (var b = a + 1; b < carklar.length; b++) {
        var A = carklar[a], B = carklar[b];
        var mesafe = Math.hypot(A.x - B.x, A.y - B.y);
        if (mesafe <= A.r + B.r + 1) { komsu[a].push(b); komsu[b].push(a); }
      }
    }
    return { carklar: carklar, komsu: komsu };
  }

  // Bir çarka dokunmanın her çarktaki diş hareketi (+1 saat yönü, -1 ters).
  function hamleVektoru(yapi, g) {
    var v = yapi.carklar.map(function () { return 0; });
    v[g] = 1;
    yapi.komsu[g].forEach(function (n) { v[n] = -1; });
    return v;
  }

  function uygula(yapi, durum, g, yon) {
    yon = yon || 1;
    var v = hamleVektoru(yapi, g);
    return durum.map(function (p, i) {
      var t = yapi.carklar[i].t;
      return (((p + v[i] * yon) % t) + t) % t;
    });
  }

  function dokunulabilir(yapi) {
    return yapi.carklar.filter(function (c) { return !c.kilit; }).map(function (c) { return c.i; });
  }

  // Durumdan hedefe en kısa yolu bulur (BFS). { mesafe, ilkHamle } döner; çözüm yoksa mesafe = -1.
  function coz(yapi, durum, hedef) {
    var n = yapi.carklar.length;
    var taban = [], carpim = 1;
    for (var i = 0; i < n; i++) { taban.push(carpim); carpim *= yapi.carklar[i].t; }
    function kodla(s) { var k = 0; for (var i = 0; i < n; i++) k += s[i] * taban[i]; return k; }
    var hedefKod = kodla(hedef);
    var basKod = kodla(durum);
    if (basKod === hedefKod) return { mesafe: 0, ilkHamle: null };

    var hamleler = dokunulabilir(yapi).map(function (g) {
      var v = hamleVektoru(yapi, g);
      return { g: g, v: v };
    });
    var mesafe = new Int16Array(carpim).fill(-1);
    var ilk = new Int8Array(carpim).fill(-1);
    var kuyruk = new Int32Array(carpim);
    var bas = 0, son = 0;
    mesafe[basKod] = 0;
    kuyruk[son++] = basKod;
    var s = new Array(n);
    while (bas < son) {
      var kod = kuyruk[bas++];
      var kalan = kod;
      for (var j = n - 1; j >= 0; j--) { s[j] = Math.floor(kalan / taban[j]); kalan -= s[j] * taban[j]; }
      for (var h = 0; h < hamleler.length; h++) {
        var v = hamleler[h].v, yeni = 0;
        for (var m = 0; m < n; m++) {
          var t = yapi.carklar[m].t;
          yeni += ((((s[m] + v[m]) % t) + t) % t) * taban[m];
        }
        if (mesafe[yeni] !== -1) continue;
        mesafe[yeni] = mesafe[kod] + 1;
        ilk[yeni] = kod === basKod ? hamleler[h].g : ilk[kod];
        if (yeni === hedefKod) return { mesafe: mesafe[yeni], ilkHamle: ilk[yeni] };
        kuyruk[son++] = yeni;
      }
    }
    return { mesafe: -1, ilkHamle: null };
  }

  var api = { MODUL: MODUL, kur: kur, hamleVektoru: hamleVektoru, uygula: uygula, coz: coz, dokunulabilir: dokunulabilir };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CarkEngine = api;
})(this);
