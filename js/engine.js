// Ebru Ustası motoru: tarayıcıda ve Node'da (bölüm doğrulayıcı) aynı kod çalışır.
//
// Ebru matematiği: her araç, teknedeki boyayı yırtmadan esneten tersinir bir dönüşümdür.
// Bir pikselin rengini bulmak için hamleler SONDAN BAŞA doğru geri alınır: piksel geriye taşınır;
// yolda bir damlanın içine düşerse o damlanın rengini alır, hiçbirine düşmezse kâğıt rengindedir.
// Bu yüzden sıra çok önemlidir: önce damlatıp sonra taramak ile önce tarayıp sonra damlatmak
// bambaşka desenler verir.
//
// Dünya koordinatları: genişlik 1, yükseklik 1.5 (dikey tekne).
(function (root) {
  'use strict';

  var EN = 1, BOY = 1.5;
  var RENKLER = ['#efe4cf', '#22406e', '#b83a3f', '#e2a72e', '#3f7f56', '#2b9c9a', '#6f4a93', '#2b2622'];
  var RENK_ADI = ['kâğıt', 'lacivert', 'kırmızı', 'sarı', 'yeşil', 'turkuaz', 'mor', 'is siyahı'];

  // Kartı temel işlemlere açar. s: 0..1 araç gücü (animasyon için)
  function islemler(kart, s) {
    if (s === undefined) s = 1;
    switch (kart.tip) {
      case 'damla': return [{ t: 'd', x: kart.x, y: kart.y, r: kart.r * Math.sqrt(s), renk: kart.renk }];
      case 'serpme': return kart.noktalar.map(function (n) { return { t: 'd', x: n[0], y: n[1], r: n[2] * Math.sqrt(s), renk: kart.renk }; });
      case 'igne': {
        // (x1,y1)'den (x2,y2)'ye çekilen tek iğne
        var dx = kart.x2 - kart.x1, dy = kart.y2 - kart.y1, L = Math.hypot(dx, dy);
        return [{ t: 'i', bx: kart.x1, by: kart.y1, mx: dx / L, my: dy / L, a: kart.a * s, l: kart.l }];
      }
      case 'tarak': case 'gelgit': {
        // dikey tarak: dişler dikey çizgiler, aşağı çekilir; yatay tarak: dişler yatay, sağa çekilir
        var dikey = kart.yon === 'dikey';
        return [{ t: kart.tip === 'tarak' ? 'k' : 'g', dikey: dikey, aralik: kart.aralik, ofset: kart.ofset || 0, a: kart.a * s, l: kart.l }];
      }
      case 'dalga': return [{ t: 'w', dikey: kart.yon === 'dikey', A: kart.genlik * s, boy: kart.boy, faz: kart.faz || 0 }];
      case 'burgu': return [{ t: 'b', x: kart.x, y: kart.y, a: kart.a * s, l: kart.l }];
    }
    return [];
  }

  // Kart listesini (son kart kısmi güçte olabilir) düz işlem listesine çevirir
  function hazirla(kartlar, sonGuc) {
    var l = [];
    kartlar.forEach(function (k, i) {
      var s = (i === kartlar.length - 1 && sonGuc !== undefined) ? sonGuc : 1;
      islemler(k, s).forEach(function (o) { l.push(o); });
    });
    return l;
  }

  // (x, y) noktasının rengi
  function renk(ops, x, y) {
    for (var k = ops.length - 1; k >= 0; k--) {
      var o = ops[k];
      switch (o.t) {
        case 'd': {
          var dx = x - o.x, dy = y - o.y, d2 = dx * dx + dy * dy, r2 = o.r * o.r;
          if (d2 < r2) return o.renk;
          var f = Math.sqrt(1 - r2 / d2);
          x = o.x + dx * f; y = o.y + dy * f;
          break;
        }
        case 'i': {
          var d = Math.abs((x - o.bx) * o.my - (y - o.by) * o.mx);
          var z = o.a * o.l / (d + o.l);
          x -= z * o.mx; y -= z * o.my;
          break;
        }
        case 'k': case 'g': {
          var u = o.dikey ? x : y;
          var v = (u - o.ofset) / o.aralik, en = Math.round(v);
          var dd = Math.abs(v - en) * o.aralik;
          var zz = o.a * o.l / (dd + o.l);
          if (o.t === 'g' && (en & 1)) zz = -zz;
          if (o.dikey) y -= zz; else x -= zz;
          break;
        }
        case 'w': {
          if (o.dikey) y -= o.A * Math.sin(2 * Math.PI * x / o.boy + o.faz);
          else x -= o.A * Math.sin(2 * Math.PI * y / o.boy + o.faz);
          break;
        }
        case 'b': {
          var bx = x - o.x, by = y - o.y, dist = Math.hypot(bx, by);
          var th = -o.a * Math.exp(-dist / o.l);
          var c = Math.cos(th), sn = Math.sin(th);
          x = o.x + bx * c - by * sn; y = o.y + bx * sn + by * c;
          break;
        }
      }
    }
    return 0;
  }

  // w×h ızgarada renk numaraları
  function ciz(ops, w, h, cikti) {
    cikti = cikti || new Uint8Array(w * h);
    for (var j = 0; j < h; j++) {
      var y = (j + 0.5) / h * BOY;
      for (var i = 0; i < w; i++) cikti[j * w + i] = renk(ops, (i + 0.5) / w * EN, y);
    }
    return cikti;
  }

  // Benzerlik: boyalı alanlarda aynı renk oranı (ikisi de kâğıt olan yerler sayılmaz)
  var BW = 48, BH = 72;
  function benzerlik(a, b) {
    var ortak = 0, toplam = 0;
    for (var k = 0; k < a.length; k++) {
      if (a[k] === 0 && b[k] === 0) continue;
      toplam++;
      if (a[k] === b[k]) ortak++;
    }
    return toplam ? ortak / toplam : 1;
  }
  function izgara(kartlar) { return ciz(hazirla(kartlar), BW, BH); }

  var api = { EN: EN, BOY: BOY, RENKLER: RENKLER, RENK_ADI: RENK_ADI, islemler: islemler, hazirla: hazirla,
    renk: renk, ciz: ciz, benzerlik: benzerlik, izgara: izgara, BW: BW, BH: BH };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.EbruMotor = api;
})(this);
