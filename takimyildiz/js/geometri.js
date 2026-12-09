// Takımyıldız geometri ve kural motoru: tarayıcıda ve Node'da (bölüm üretici) aynı kod çalışır.
//
// Kurallar:
// - Aynı renkteki iki yıldız düz bir çizgiyle bağlanabilir. Farklı renkler bağlanamaz.
// - Çizgi başka bir yıldızın üzerinden geçemez.
// - Hiçbir iki çizgi kesişemez (aynı yıldızda buluşan çizgiler kesişmiş sayılmaz).
// - Her rengin bütün yıldızları birbirine (dolaylı da olsa) bağlanınca bölüm biter.
(function (root) {
  'use strict';

  var YILDIZ_PAYI = 0.032;   // çizginin bir yıldıza bu kadar yaklaşması "üzerinden geçmek" sayılır (dünya birimi)

  function capraz(ax, ay, bx, by, cx, cy) { return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); }

  // İki doğru parçası kesişiyor mu? Ortak uç noktası olanlar kesişmez.
  function kesisir(a, b, c, d) {
    if (a === c || a === d || b === c || b === d) return false;
    var d1 = capraz(c.x, c.y, d.x, d.y, a.x, a.y), d2 = capraz(c.x, c.y, d.x, d.y, b.x, b.y);
    var d3 = capraz(a.x, a.y, b.x, b.y, c.x, c.y), d4 = capraz(a.x, a.y, b.x, b.y, d.x, d.y);
    return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
  }

  function noktaDogruUzakligi(p, a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy;
    var t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2));
    return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
  }

  // i-j çizgisi başka bir yıldızın üzerinden geçiyor mu?
  function yildizEngeli(yildizlar, i, j) {
    for (var k = 0; k < yildizlar.length; k++) {
      if (k === i || k === j) continue;
      if (noktaDogruUzakligi(yildizlar[k], yildizlar[i], yildizlar[j]) < YILDIZ_PAYI) return k;
    }
    return -1;
  }

  // Yeni çizgi eklenebilir mi? Dönüş: { tamam } ya da { sebep: 'renk'|'ayni'|'var'|'yildiz'|'kesisme', engel }
  function cizgiKontrol(yildizlar, cizgiler, i, j) {
    if (i === j) return { sebep: 'ayni' };
    if (yildizlar[i].r !== yildizlar[j].r) return { sebep: 'renk' };
    for (var k = 0; k < cizgiler.length; k++) {
      var c = cizgiler[k];
      if ((c[0] === i && c[1] === j) || (c[0] === j && c[1] === i)) return { sebep: 'var', engel: k };
    }
    var y = yildizEngeli(yildizlar, i, j);
    if (y >= 0) return { sebep: 'yildiz', engel: y };
    for (k = 0; k < cizgiler.length; k++) {
      var e = cizgiler[k];
      if (kesisir(yildizlar[i], yildizlar[j], yildizlar[e[0]], yildizlar[e[1]])) return { sebep: 'kesisme', engel: k };
    }
    return { tamam: true };
  }

  // Bir rengin yıldızları birbirine bağlı mı?
  function renkBagli(yildizlar, cizgiler, renk) {
    var uyeler = [];
    yildizlar.forEach(function (y, i) { if (y.r === renk) uyeler.push(i); });
    if (uyeler.length < 2) return true;
    var ata = {};
    uyeler.forEach(function (i) { ata[i] = i; });
    var bul = function (x) { while (ata[x] !== x) x = ata[x] = ata[ata[x]]; return x; };
    cizgiler.forEach(function (c) { if (ata[c[0]] !== undefined && ata[c[1]] !== undefined) ata[bul(c[0])] = bul(c[1]); });
    var kok = bul(uyeler[0]);
    return uyeler.every(function (i) { return bul(i) === kok; });
  }

  function renkler(yildizlar) {
    var s = {}; yildizlar.forEach(function (y) { s[y.r] = true; });
    return Object.keys(s).map(Number);
  }

  function bitti(yildizlar, cizgiler) {
    return renkler(yildizlar).every(function (r) { return renkBagli(yildizlar, cizgiler, r); });
  }

  var api = { YILDIZ_PAYI: YILDIZ_PAYI, kesisir: kesisir, yildizEngeli: yildizEngeli, cizgiKontrol: cizgiKontrol,
    renkBagli: renkBagli, renkler: renkler, bitti: bitti };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Geometri = api;
})(this);
