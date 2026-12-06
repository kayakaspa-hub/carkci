// Çarkçı oyun motoru: tarayıcıda ve Node'da (doğrulama araçları) aynı kod çalışır.
//
// Kurallar (gerçek dişli fiziği):
// - Yerinde (inik) bir çarka dokununca, ona dişleriyle bağlı olan BÜTÜN inik çarklar birlikte döner.
//   Dokunulan çark 1 diş saat yönünde döner; her bağlı çark da 1 diş döner, yönü her geçişte değişir.
// - Bir çark kaldırılınca zincirden ayrılır: dönmez ve hareketi iletmez. Kalkık çark çevrilemez.
// - Sabit (kilit işaretli) çarklar kaldırılamaz.
// - Bölüm, bütün çarklar inik ve bütün ibreler hedefteyken biter.
(function (root) {
  'use strict';

  var MODUL = 4; // bir dişin dünya birimindeki payı; yarıçap = diş sayısı * MODUL

  // Bölüm çarkı: { t: diş sayısı, p: bağlı olduğu çark, a: açı (derece), sabit: bool }
  function kur(bolum) {
    var carklar = bolum.carklar.map(function (c, i) {
      return { i: i, t: c.t, r: c.t * MODUL, sabit: !!c.sabit, x: 0, y: 0 };
    });
    bolum.carklar.forEach(function (c, i) {
      if (c.p === undefined || c.p === null) return;
      var e = carklar[c.p], k = carklar[i];
      var rad = (c.a * Math.PI) / 180, d = e.r + k.r;
      k.x = e.x + Math.cos(rad) * d;
      k.y = e.y + Math.sin(rad) * d;
    });
    var komsu = carklar.map(function () { return []; });
    for (var a = 0; a < carklar.length; a++) {
      for (var b = a + 1; b < carklar.length; b++) {
        var A = carklar[a], B = carklar[b];
        if (Math.hypot(A.x - B.x, A.y - B.y) <= A.r + B.r + 1) { komsu[a].push(b); komsu[b].push(a); }
      }
    }
    return { carklar: carklar, komsu: komsu };
  }

  // g çarkı çevrilince her çarkın kaç diş döndüğü (+1 saat yönü, -1 ters, 0 durur).
  // Zincirde tek sayılı bir halka varsa dişliler kilitlenir: null döner.
  function donusVektoru(yapi, kalkik, g) {
    var n = yapi.carklar.length;
    var v = new Array(n).fill(0);
    if (kalkik[g]) return null;
    v[g] = 1;
    var kuyruk = [g];
    while (kuyruk.length) {
      var x = kuyruk.shift();
      for (var k = 0; k < yapi.komsu[x].length; k++) {
        var y = yapi.komsu[x][k];
        if (kalkik[y]) continue;
        if (v[y] === 0) { v[y] = -v[x]; kuyruk.push(y); }
        else if (v[y] === v[x]) return null; // tek halka: sıkışma
      }
    }
    return v;
  }

  // Hamle: { g, tur: 'cevir' | 'kaldir' | 'indir' }
  function hamleler(yapi, kalkik) {
    var liste = [];
    yapi.carklar.forEach(function (c) {
      if (kalkik[c.i]) liste.push({ g: c.i, tur: 'indir' });
      else {
        liste.push({ g: c.i, tur: 'cevir' });
        if (!c.sabit) liste.push({ g: c.i, tur: 'kaldir' });
      }
    });
    return liste;
  }

  // Durum: { p: [konumlar], k: [kalkık mı] }. Hamle geçersizse null döner.
  function uygula(yapi, durum, h, yon) {
    yon = yon || 1;
    var p = durum.p.slice(), k = durum.k.slice();
    if (h.tur === 'kaldir') { if (k[h.g] || yapi.carklar[h.g].sabit) return null; k[h.g] = true; }
    else if (h.tur === 'indir') { if (!k[h.g]) return null; k[h.g] = false; }
    else {
      var v = donusVektoru(yapi, k, h.g);
      if (!v) return null;
      for (var i = 0; i < p.length; i++) {
        var t = yapi.carklar[i].t;
        p[i] = (((p[i] + v[i] * yon) % t) + t) % t;
      }
    }
    return { p: p, k: k };
  }

  function bitti(durum, hedef) {
    for (var i = 0; i < durum.p.length; i++) if (durum.k[i] || durum.p[i] !== hedef[i]) return false;
    return true;
  }

  function durumSayisi(yapi) {
    return yapi.carklar.reduce(function (s, c) { return s * c.t * 2; }, 1);
  }

  // En kısa çözüm (BFS). { mesafe, yol: [hamle, ...] } döner; çözüm yoksa mesafe = -1.
  function coz(yapi, durum, hedef) {
    var n = yapi.carklar.length;
    var taban = [], carpim = 1;
    for (var i = 0; i < n; i++) { taban.push(carpim); carpim *= yapi.carklar[i].t; }
    var toplam = carpim * Math.pow(2, n);
    function kodla(d) {
      var kod = 0, maske = 0;
      for (var i = 0; i < n; i++) { kod += d.p[i] * taban[i]; if (d.k[i]) maske |= 1 << i; }
      return kod + maske * carpim;
    }
    function coz_(kod) {
      var maske = Math.floor(kod / carpim), kalan = kod - maske * carpim;
      var p = new Array(n), k = new Array(n);
      for (var j = n - 1; j >= 0; j--) { p[j] = Math.floor(kalan / taban[j]); kalan -= p[j] * taban[j]; k[j] = !!(maske & (1 << j)); }
      return { p: p, k: k };
    }
    var hedefKod = kodla({ p: hedef, k: new Array(n).fill(false) });
    var bas = kodla(durum);
    if (bas === hedefKod) return { mesafe: 0, yol: [] };

    var ebeveyn = new Int32Array(toplam).fill(-1);
    var hamleNo = new Int8Array(toplam);
    var kuyruk = new Int32Array(toplam);
    var qb = 0, qs = 0;
    ebeveyn[bas] = bas;
    kuyruk[qs++] = bas;
    // Her olası hamle: indeks = g*3 + (0 çevir, 1 kaldır, 2 indir)
    var TURLER = ['cevir', 'kaldir', 'indir'];
    while (qb < qs) {
      var kod = kuyruk[qb++];
      var d = coz_(kod);
      var liste = hamleler(yapi, d.k);
      for (var h = 0; h < liste.length; h++) {
        var yeni = uygula(yapi, d, liste[h]);
        if (!yeni) continue;
        var yk = kodla(yeni);
        if (ebeveyn[yk] !== -1) continue;
        ebeveyn[yk] = kod;
        hamleNo[yk] = liste[h].g * 3 + TURLER.indexOf(liste[h].tur);
        if (yk === hedefKod) {
          var yol = [], x = yk;
          while (x !== bas) { yol.push({ g: Math.floor(hamleNo[x] / 3), tur: TURLER[hamleNo[x] % 3] }); x = ebeveyn[x]; }
          yol.reverse();
          return { mesafe: yol.length, yol: yol };
        }
        kuyruk[qs++] = yk;
      }
    }
    return { mesafe: -1, yol: [] };
  }

  var api = { MODUL: MODUL, kur: kur, donusVektoru: donusVektoru, hamleler: hamleler, uygula: uygula, bitti: bitti, coz: coz, durumSayisi: durumSayisi };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CarkEngine = api;
})(this);
