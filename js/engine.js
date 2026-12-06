// Çarkçı oyun motoru: tarayıcıda ve Node'da (doğrulama araçları) aynı kod çalışır.
//
// Kurallar (gerçek mekanik):
// - Oyuncu yalnızca krankı (kollu çarkı) çevirir: sağa (saat yönü) ya da sola, her seferinde 1 diş.
// - Hareket dişlerle bütün zincire geçer; her geçişte dönüş yönü tersine döner.
// - Mandallı çark yalnızca ok yönünde döner. Ters yöne itilirse boşa kayar:
//   kendisi durur ve arkasındaki çarkları döndürmez.
// - Eksik dişli çarkın bir bölümünde diş yoktur. Temas noktasında iki çarktan birinin dişi yoksa
//   o iki çark birbirini döndürmez.
// - Bütün ibreler hedefteyken bölüm biter.
(function (root) {
  'use strict';

  var MODUL = 4; // yarıçap = diş sayısı * MODUL

  // Bölüm çarkı: { t, p (bağlı olduğu çark), a (açı, derece), krank, mandal (+1/-1), eksik: [baş, adet] }
  function kur(bolum) {
    var carklar = bolum.carklar.map(function (c, i) {
      return {
        i: i, t: c.t, r: c.t * MODUL, x: 0, y: 0,
        krank: !!c.krank, mandal: c.mandal || 0,
        eksik: c.eksik || null,
        faz: (i % 2) * (Math.PI / c.t) // dişlerin görsel olarak birbirine geçmesi için yarım diş kaydırma
      };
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
    var krank = carklar.filter(function (c) { return c.krank; })[0];
    return { carklar: carklar, komsu: komsu, krank: krank ? krank.i : 0 };
  }

  // Çarkın, konumu p iken, dünya açısı 'aci' yönündeki dişin numarası.
  function disNo(c, p, aci) {
    var adim = (Math.PI * 2) / c.t;
    var n = Math.round((aci - c.faz) / adim - p);
    return ((n % c.t) + c.t) % c.t;
  }
  function disVar(c, no) {
    if (!c.eksik) return true;
    var fark = ((no - c.eksik[0]) % c.t + c.t) % c.t;
    return fark >= c.eksik[1];
  }
  // A ve B çarkları şu anki konumlarında birbirine diş veriyor mu?
  function temas(yapi, p, a, b) {
    var A = yapi.carklar[a], B = yapi.carklar[b];
    var ab = Math.atan2(B.y - A.y, B.x - A.x), ba = ab + Math.PI;
    return disVar(A, disNo(A, p[a], ab)) && disVar(B, disNo(B, p[b], ba));
  }

  // Krank 'yon' (+1 sağ, -1 sol) yönünde 1 diş çevrilince her çarkın dönüşü (+1, -1, 0).
  function donusVektoru(yapi, p, yon) {
    var n = yapi.carklar.length, v = new Array(n).fill(0), gezildi = new Array(n).fill(false);
    var k = yapi.krank;
    v[k] = yon; gezildi[k] = true;
    var kuyruk = [k];
    while (kuyruk.length) {
      var x = kuyruk.shift();
      for (var j = 0; j < yapi.komsu[x].length; j++) {
        var y = yapi.komsu[x][j];
        if (gezildi[y]) continue;
        if (!temas(yapi, p, x, y)) continue;
        gezildi[y] = true;
        var d = -v[x], c = yapi.carklar[y];
        if (c.mandal && c.mandal !== d) continue; // boşa kayar: durur, iletmez
        v[y] = d;
        kuyruk.push(y);
      }
    }
    return v;
  }

  function uygula(yapi, p, yon) {
    var v = donusVektoru(yapi, p, yon);
    return p.map(function (x, i) { var t = yapi.carklar[i].t; return (((x + v[i]) % t) + t) % t; });
  }

  function bitti(p, hedef) {
    for (var i = 0; i < p.length; i++) if (p[i] !== hedef[i]) return false;
    return true;
  }

  function durumSayisi(yapi) { return yapi.carklar.reduce(function (s, c) { return s * c.t; }, 1); }

  // En kısa çözüm (BFS). { mesafe, yol: [+1 | -1, ...] }; çözüm yoksa mesafe = -1.
  function coz(yapi, p0, hedef) {
    var n = yapi.carklar.length, taban = [], carpim = 1;
    for (var i = 0; i < n; i++) { taban.push(carpim); carpim *= yapi.carklar[i].t; }
    function kodla(p) { var k = 0; for (var i = 0; i < n; i++) k += p[i] * taban[i]; return k; }
    function ac(kod) { var p = new Array(n); for (var j = n - 1; j >= 0; j--) { p[j] = Math.floor(kod / taban[j]); kod -= p[j] * taban[j]; } return p; }
    var bas = kodla(p0), hk = kodla(hedef);
    if (bas === hk) return { mesafe: 0, yol: [] };
    var ebeveyn = new Int32Array(carpim).fill(-1), hamle = new Int8Array(carpim);
    var q = new Int32Array(carpim), qb = 0, qs = 0;
    ebeveyn[bas] = bas; q[qs++] = bas;
    while (qb < qs) {
      var kod = q[qb++], p = ac(kod);
      for (var y = 1; y >= -1; y -= 2) {
        var yk = kodla(uygula(yapi, p, y));
        if (ebeveyn[yk] !== -1) continue;
        ebeveyn[yk] = kod; hamle[yk] = y;
        if (yk === hk) {
          var yol = [], x = yk;
          while (x !== bas) { yol.push(hamle[x]); x = ebeveyn[x]; }
          yol.reverse();
          return { mesafe: yol.length, yol: yol };
        }
        q[qs++] = yk;
      }
    }
    return { mesafe: -1, yol: [] };
  }

  var api = { MODUL: MODUL, kur: kur, disNo: disNo, disVar: disVar, temas: temas, donusVektoru: donusVektoru, uygula: uygula, bitti: bitti, coz: coz, durumSayisi: durumSayisi };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CarkEngine = api;
})(this);
