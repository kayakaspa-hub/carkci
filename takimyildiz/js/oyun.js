// Takımyıldız — gök haritası, kamera ve oyun ekranı
(function () {
  'use strict';
  var G = window.Geometri, BOLUMLER = window.YILDIZ_BOLUMLER, SEKILLER = window.GERCEK_SEKILLER || [];
  var RENKLER = ['#9fd8ff', '#ffe08a', '#ffb3d1', '#9ff0c8', '#c9b6ff', '#ffc49b', '#8ff0f0'];
  var RENK_AD = ['Buz mavisi', 'Altın', 'Pembe', 'Nane', 'Lavanta', 'Şeftali', 'Turkuaz'];
  var KAYIT = 'takimyildiz-v1';
  var KUTU_EN = 1, KUTU_BOY = 1.5;
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Kayıt ----------
  var kayit = { acik: 1, yildiz: {} };
  try { var k = JSON.parse(localStorage.getItem(KAYIT)); if (k && k.acik) kayit = k; } catch (e) {}
  if (!kayit.yildiz) kayit.yildiz = {};
  if (!kayit.cizgi) kayit.cizgi = {};
  if (!kayit.ayar) kayit.ayar = { muzik: true, efekt: true };
  function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (e) {} }
  function toplamYildiz() { var t = 0; for (var i in kayit.yildiz) t += kayit.yildiz[i]; return t; }

  // ---------- Ses ve müzik (js/muzik.js) ----------
  var M = window.Muzik;
  M.muzik(kayit.ayar.muzik); M.efekt(kayit.ayar.efekt);
  function muzikBaslat() { M.baslat(); }
  document.addEventListener('pointerdown', muzikBaslat, true);
  document.addEventListener('click', muzikBaslat, true);
  function titre(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }
  function ayarYaz() {
    $('muzikDugme').textContent = (kayit.ayar.muzik ? '♫ Müzik: Açık' : '♫ Müzik: Kapalı');
    $('efektDugme').textContent = (kayit.ayar.efekt ? '🔔 Sesler: Açık' : '🔔 Sesler: Kapalı');
    $('muzikDugme').classList.toggle('kapali', !kayit.ayar.muzik);
    $('efektDugme').classList.toggle('kapali', !kayit.ayar.efekt);
  }
  $('muzikDugme').onclick = function () { kayit.ayar.muzik = !kayit.ayar.muzik; M.muzik(kayit.ayar.muzik); kaydet(); ayarYaz(); };
  $('efektDugme').onclick = function () { kayit.ayar.efekt = !kayit.ayar.efekt; M.efekt(kayit.ayar.efekt); kaydet(); ayarYaz(); };
  ayarYaz();

  // ---------- Gök haritası düzeni ----------
  // Bölüm 1 haritanın altında (alacakaranlık), son bölüm en üstte (gece yarısı). Kümeler kıvrılan bir yol boyunca dizilir.
  var SATIR = Math.ceil(BOLUMLER.length / 3);
  var konum = BOLUMLER.map(function (b, i) {
    var satir = Math.floor(i / 3), sutun = i % 3;
    if (satir % 2) sutun = 2 - sutun;
    var j1 = Math.sin(i * 12.9898) * 0.5, j2 = Math.cos(i * 78.233) * 0.5;
    return { x: sutun * 1.42 + j1 * 0.22 + (satir % 2 ? 0.18 : 0), y: (SATIR - 1 - satir) * 1.95 + j2 * 0.3 };
  });
  var HARITA = (function () {
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    konum.forEach(function (k) { x0 = Math.min(x0, k.x); y0 = Math.min(y0, k.y); x1 = Math.max(x1, k.x + KUTU_EN); y1 = Math.max(y1, k.y + KUTU_BOY); });
    var p = 0.35;
    return { x0: x0 - p, y0: y0 - p - 0.3, x1: x1 + p, y1: y1 + p + 0.3 };
  })();

  // Gerçek takımyıldız çizimlerini (gök koordinatları) kutuya izdüşür
  var gercekNokta = SEKILLER.map(function (sk) {
    var v = sk.y.map(function (p) {
      var a = p[0] * 15 * Math.PI / 180, d = p[1] * Math.PI / 180;
      return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
    });
    var c = [0, 0, 0]; v.forEach(function (q) { c[0] += q[0]; c[1] += q[1]; c[2] += q[2]; });
    var L = Math.hypot(c[0], c[1], c[2]); c = [c[0] / L, c[1] / L, c[2] / L];
    var e = [-c[1], c[0], 0], Le = Math.hypot(e[0], e[1]) || 1; e = [e[0] / Le, e[1] / Le, 0];
    var n = [c[1] * e[2] - c[2] * e[1], c[2] * e[0] - c[0] * e[2], c[0] * e[1] - c[1] * e[0]];
    var nok = v.map(function (q) {
      var t = q[0] * c[0] + q[1] * c[1] + q[2] * c[2];
      var p = [q[0] / t, q[1] / t, q[2] / t];
      // Gökyüzüne bakarken doğu solda, kuzey yukarıda
      return { x: -(p[0] * e[0] + p[1] * e[1] + p[2] * e[2]), y: -(p[0] * n[0] + p[1] * n[1] + p[2] * n[2]) };
    });
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    nok.forEach(function (p) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
    var pay = 0.14, o = Math.min((KUTU_EN - 2 * pay) / Math.max(1e-6, x1 - x0), (KUTU_BOY - 2 * pay) / Math.max(1e-6, y1 - y0));
    var ex = (KUTU_EN - (x1 - x0) * o) / 2, ey = (KUTU_BOY - (y1 - y0) * o) / 2;
    return { y: nok.map(function (p) { return { x: ex + (p.x - x0) * o, y: ey + (p.y - y0) * o }; }), c: sk.c };
  });

  // ---------- Tuval ve kamera ----------
  var sahne = $('sahne'), ctx = sahne.getContext('2d');
  var W = 0, H = 0, dpr = 1, kucukler = [];
  var kam = { x: 0, y: 0, s: 50 }, anim = null;
  function boyutDenetle() {
    var w = sahne.clientWidth || innerWidth, h = sahne.clientHeight || innerHeight;
    if (Math.abs(w - W) < 0.5 && Math.abs(h - H) < 0.5) return false;
    var eskiW = W;
    W = w; H = h; dpr = Math.min(window.devicePixelRatio || 1, 2);
    sahne.width = Math.round(W * dpr); sahne.height = Math.round(H * dpr);
    kucukler = [];
    var n = Math.round(W * H / 2400);
    for (var i = 0; i < n; i++) kucukler.push({ x: Math.random() * W, y: Math.random() * H, d: 0.3 + Math.random() * 0.7,
      r: Math.random() < 0.85 ? 0.5 + Math.random() * 0.7 : 1.2 + Math.random() * 0.6, f: Math.random() * 6.28, h: 0.6 + Math.random() * 1.8 });
    if (eskiW && !anim) {
      if (mod === 'oyun') kam = oyunKamera(bolumNo);
      else if (mod === 'menu') kam = genelKamera();
      else kam = sinirla(kam);
    }
    return true;
  }
  if (window.ResizeObserver) new ResizeObserver(function () { boyutDenetle(); }).observe(sahne);
  window.addEventListener('resize', boyutDenetle);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', boyutDenetle);

  function ekranX(wx) { return W / 2 + (wx - kam.x) * kam.s; }
  function ekranY(wy) { return H / 2 + (wy - kam.y) * kam.s; }
  function dunyaNokta(cx, cy) { return { x: kam.x + (cx - W / 2) / kam.s, y: kam.y + (cy - H / 2) / kam.s }; }

  function genelKamera() {
    var w = HARITA.x1 - HARITA.x0, h = HARITA.y1 - HARITA.y0;
    return { x: (HARITA.x0 + HARITA.x1) / 2, y: (HARITA.y0 + HARITA.y1) / 2, s: Math.min(W / w, H / h) * 0.95 };
  }
  function enKucukS() { return genelKamera().s * 0.9; }
  function enBuyukS() { return Math.min(W, H / 1.5) * 0.9; }
  function sinirla(k) {
    var s = Math.max(enKucukS(), Math.min(enBuyukS(), k.s));
    // Görünen alan haritadan taşmasın; harita ekrandan küçükse ortala
    // Üstteki başlık ve alttaki kart haritanın ucunu örtmesin diye kenarlarda pay bırakılır
    var ustPay = 120 / s, altPay = 210 / s;
    var yw = W / (2 * s), yh = H / (2 * s), x, y;
    var y0 = HARITA.y0 - ustPay, y1 = HARITA.y1 + altPay;
    if (HARITA.x1 - HARITA.x0 > 2 * yw) x = Math.max(HARITA.x0 + yw, Math.min(HARITA.x1 - yw, k.x)); else x = (HARITA.x0 + HARITA.x1) / 2;
    if (y1 - y0 > 2 * yh) y = Math.max(y0 + yh, Math.min(y1 - yh, k.y)); else y = (y0 + y1) / 2;
    return { x: x, y: y, s: s };
  }
  function haritaKamera(i) {
    var s = W / ((HARITA.x1 - HARITA.x0) * 0.98);
    // Küme ekranın biraz üstünde dursun, alttaki kart onu örtmesin
    return sinirla({ x: (HARITA.x0 + HARITA.x1) / 2, y: konum[i].y + KUTU_BOY / 2 + (H * 0.1) / s, s: s });
  }
  function oyunAlani() {
    var ust = 0, alt = 0;
    var r1 = $('renkSerit').getBoundingClientRect(), r2 = $('altBar').getBoundingClientRect();
    ust = r1.bottom > 0 ? r1.bottom + 6 : 150;
    alt = r2.top > 0 && r2.height ? r2.top - 6 : H - 80;
    return { ust: ust, alt: alt };
  }
  function oyunKamera(i) {
    var a = oyunAlani(), pay = 14;
    var s = Math.min((W - 2 * pay) / KUTU_EN, (a.alt - a.ust - 2 * pay) / KUTU_BOY);
    var ortaY = (a.ust + a.alt) / 2;
    return { x: konum[i].x + KUTU_EN / 2, y: konum[i].y + KUTU_BOY / 2 - (ortaY - H / 2) / s, s: s };
  }
  function yumusak(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function kameraGit(hedef, sure, bitince) {
    anim = { a: { x: kam.x, y: kam.y, s: kam.s }, b: hedef, t0: performance.now(), sure: sure, bitince: bitince };
  }
  function kameraAdim(t) {
    if (!anim) return;
    var p = Math.min(1, (t - anim.t0) / anim.sure), e = yumusak(p), a = anim.a, b = anim.b;
    // Ölçek logaritmik geçer; merkez, ekranda düzgün kayacak şekilde ölçeğe göre ağırlıklandırılır
    var s = Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * e);
    var w = (a.s === b.s) ? e : (1 / a.s - 1 / s) / (1 / a.s - 1 / b.s);
    if (!isFinite(w)) w = e;
    kam = { x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w, s: s };
    if (p >= 1) { kam = { x: b.x, y: b.y, s: b.s }; var f = anim.bitince; anim = null; if (f) f(); }
  }

  // ---------- Ekranlar ----------
  var mod = 'menu';
  function ekranAc(ad) {
    mod = ad;
    document.querySelectorAll('.ekran').forEach(function (e) { e.classList.toggle('acik', e.id === ad); });
    if (ad === 'menu') $('menuYildiz').textContent = toplamYildiz() ? '★ ' + toplamYildiz() + ' / ' + BOLUMLER.length * 3 : '';
    if (ad === 'harita') $('haritaYildiz').textContent = toplamYildiz();
    if (ad !== 'harita') kartKapat();
  }
  $('oynaDugme').onclick = function () { bolumGir(Math.min(kayit.acik, BOLUMLER.length) - 1); };
  $('bolumlerDugme').onclick = function () { haritayaGit(Math.min(kayit.acik, BOLUMLER.length) - 1, 1700); };
  $('nasilDugme').onclick = function () { ekranAc('nasil'); };
  document.querySelectorAll('[data-git="menu"]').forEach(function (b) { b.onclick = function () { menuyeDon(); }; });
  $('haritaGeri').onclick = function () { menuyeDon(); };
  $('oyunGeri').onclick = function () { if (!anim) haritayaGit(bolumNo, 1200); };

  function menuyeDon() { ekranAc('menu'); kameraGit(genelKamera(), 1500); }
  function haritayaGit(i, sure, bitince) {
    ekranAc('harita'); secili = -1; surukle = null;
    kameraGit(haritaKamera(i), sure, bitince);
  }

  // ---------- Oyun durumu ----------
  var bolumNo = 0, bolum = null, yildizlar = [], cizgiler = [], gecmis = [];
  var hata = 0, ipucuKullandi = false, bitti = false, tamamRenk = {};
  var surukle = null, secili = -1, imlec = null;
  var hataGoster = null, ipucuGoster = null, parlama = {}, bitisZamani = 0, gercekGoster = null;

  function bolumGir(i) {
    if (i < 0 || i >= BOLUMLER.length) return;
    bolumNo = i; bolum = BOLUMLER[i];
    yildizlar = bolum.yildizlar.map(function (s) { return { x: s.x, y: s.y, r: s.r, b: s.b }; });
    cizgiler = []; gecmis = []; hata = 0; ipucuKullandi = false; bitti = false; tamamRenk = {};
    surukle = null; secili = -1; hataGoster = null; ipucuGoster = null; parlama = {}; gercekGoster = null;
    $('seviyeEtiket').textContent = 'Bölüm ' + (i + 1) + ' / ' + BOLUMLER.length;
    $('bolumAd').textContent = bolum.ad;
    $('altBar').style.display = 'flex';
    var serit = $('renkSerit'); serit.innerHTML = '';
    G.renkler(yildizlar).forEach(function (r) {
      var e = document.createElement('i'); e.style.background = RENKLER[r]; e.dataset.r = r; e.title = RENK_AD[r]; serit.appendChild(e);
    });
    sayacGuncelle();
    var uzak = kam.s < haritaKamera(i).s * 0.8; // genel görünümden geliyorsa yolculuk daha uzun sürer
    ekranAc('oyun');
    kameraGit(oyunKamera(i), uzak ? 2300 : 1500, function () {
      // Varınca yıldızlar sırayla küçük bir çan sesiyle selam verir
      for (var k = 0; k < Math.min(6, yildizlar.length); k++) (function (k) { setTimeout(function () { M.yildizBelirdi(k); }, k * 110); })(k);
    });
  }

  function sayacGuncelle() {
    $('hataSay').textContent = hata;
    document.querySelectorAll('#renkSerit i').forEach(function (e) {
      var t = !!tamamRenk[e.dataset.r]; e.classList.toggle('tamam', t);
      e.style.boxShadow = t ? '0 0 10px ' + RENKLER[e.dataset.r] : 'none';
    });
  }

  var mesajZaman = 0;
  function mesaj(m) { var e = $('mesaj'); e.textContent = m; e.classList.add('acik'); clearTimeout(mesajZaman); mesajZaman = setTimeout(function () { e.classList.remove('acik'); }, 1600); }

  function ekX(x) { return ekranX(konum[bolumNo].x + x); }
  function ekY(y) { return ekranY(konum[bolumNo].y + y); }
  function yerel(e) { var p = dunyaNokta(e.clientX, e.clientY); return { x: p.x - konum[bolumNo].x, y: p.y - konum[bolumNo].y }; }
  function yildizBul(p) {
    var en = -1, ed = Math.max(0.07, 30 / kam.s);
    for (var i = 0; i < yildizlar.length; i++) {
      var d = Math.hypot(yildizlar[i].x - p.x, yildizlar[i].y - p.y);
      if (d < ed) { ed = d; en = i; }
    }
    return en;
  }
  function cizgiBul(p) {
    var en = -1, ed = Math.max(0.03, 16 / kam.s);
    for (var k = 0; k < cizgiler.length; k++) {
      var a = yildizlar[cizgiler[k][0]], b = yildizlar[cizgiler[k][1]];
      var dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy;
      var t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2));
      var d = Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
      if (d < ed) { ed = d; en = k; }
    }
    return en;
  }

  // ---------- Hamleler ----------
  function renkKontrol(sesli) {
    var once = Object.keys(tamamRenk).length, yeni = {}, yeniRenk = -1;
    G.renkler(yildizlar).forEach(function (r) {
      if (G.renkBagli(yildizlar, cizgiler, r)) {
        yeni[r] = true;
        if (!tamamRenk[r] && sesli) { parlama[r] = performance.now(); yeniRenk = r; }
      }
    });
    var kazanilan = Object.keys(yeni).length > once;
    tamamRenk = yeni; sayacGuncelle();
    if (G.bitti(yildizlar, cizgiler)) bolumBitti();
    else if (kazanilan && sesli && yeniRenk >= 0) M.renkTamam(yeniRenk);
  }

  function cizgiDene(i, j) {
    if (bitti || i === j) return;
    var k = G.cizgiKontrol(yildizlar, cizgiler, i, j);
    if (k.tamam) {
      cizgiler.push([i, j]); gecmis.push({ tip: 'ekle', c: [i, j] });
      ipucuGoster = null; M.baglanti(cizgiler.length - 1, bolum.cozum.length, bolumNo); renkKontrol(true);
      return;
    }
    if (k.sebep === 'var') return;
    if (k.sebep === 'renk') { mesaj('Sadece aynı renkteki yıldızlar bağlanır'); M.hata(); titre(40); return; }
    hata++; sayacGuncelle(); M.hata(); titre(60);
    hataGoster = { c: [i, j], sebep: k.sebep, engel: k.engel, t: performance.now() };
    mesaj(k.sebep === 'yildiz' ? 'Çizgi bir yıldızın üzerinden geçemez' : 'Çizgiler kesişemez');
  }

  function cizgiSil(k) {
    var c = cizgiler.splice(k, 1)[0];
    gecmis.push({ tip: 'sil', c: c, k: k }); M.sil(); renkKontrol(false);
  }

  $('geriAl').onclick = function () {
    if (bitti || anim) return;
    var h = gecmis.pop(); if (!h) return;
    if (h.tip === 'ekle') {
      for (var k = cizgiler.length - 1; k >= 0; k--) if (cizgiler[k][0] === h.c[0] && cizgiler[k][1] === h.c[1]) { cizgiler.splice(k, 1); break; }
    } else cizgiler.splice(h.k, 0, h.c);
    secili = -1; renkKontrol(false);
  };
  $('bastan').onclick = function () {
    if (bitti || anim) return;
    cizgiler = []; gecmis = []; hata = 0; ipucuKullandi = false; tamamRenk = {}; secili = -1;
    hataGoster = null; ipucuGoster = null; parlama = {}; sayacGuncelle();
  };
  $('ipucu').onclick = function () {
    if (bitti || anim) return;
    var ayni = function (a, b) { return (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]); };
    var cozum = bolum.cozum, engelOlan = -1, sorunlu = -1;
    for (var a = 0; a < cozum.length; a++) {
      var c = cozum[a];
      if (cizgiler.some(function (d) { return ayni(d, c); })) continue;
      var k = G.cizgiKontrol(yildizlar, cizgiler, c[0], c[1]);
      if (k.tamam) { if (sorunlu < 0) sorunlu = a; }
      else if (k.sebep === 'kesisme' && engelOlan < 0 && !cozum.some(function (d) { return ayni(d, cizgiler[k.engel]); })) engelOlan = k.engel;
    }
    if (engelOlan >= 0) {
      ipucuGoster = { tip: 'sil', c: cizgiler[engelOlan], t: performance.now() };
      mesaj('Bu çizgi yolu kapatıyor — silmeyi dene');
    } else if (sorunlu >= 0) {
      ipucuGoster = { tip: 'ciz', c: cozum[sorunlu], t: performance.now() };
      mesaj('Bu iki yıldızı bağlamayı dene');
    } else return;
    ipucuKullandi = true;
  };

  function puan() {
    var y = hata === 0 ? 3 : hata <= 2 ? 2 : 1;
    if (ipucuKullandi) y = Math.min(y, 2);
    return y;
  }

  function bolumBitti() {
    bitti = true; bitisZamani = performance.now(); secili = -1; surukle = null; M.bitti();
    var y = puan(), i = bolumNo;
    kayit.yildiz[i] = Math.max(kayit.yildiz[i] || 0, y);
    kayit.cizgi[i] = cizgiler.map(function (c) { return c.slice(); });
    kayit.acik = Math.max(kayit.acik, Math.min(i + 2, BOLUMLER.length));
    kaydet();
    // Bölüm parlasın, sonra kamera geri çekilsin ve gerçek takımyıldız belirsin
    setTimeout(function () {
      haritayaGit(i, 1700);
      gercekGoster = { i: i, t: performance.now() + 900 };
      kartAc(i, y);
    }, 1100);
  }

  // ---------- Sonuç kartı ----------
  var kartBolum = -1;
  function kartAc(i, y) {
    kartBolum = i;
    $('sonucYildiz').textContent = '★★★'.slice(0, y) + '☆☆☆'.slice(0, 3 - y);
    $('sonucAd').textContent = BOLUMLER[i].ad;
    $('sonucBilgi').textContent = BOLUMLER[i].bilgi;
    $('sonraki').textContent = i + 1 < BOLUMLER.length ? '›' : '✓';
    $('sonuc').classList.add('acik');
  }
  function kartKapat() { $('sonuc').classList.remove('acik'); kartBolum = -1; }
  $('sonraki').onclick = function () {
    var i = kartBolum; kartKapat();
    if (i + 1 < BOLUMLER.length) bolumGir(i + 1); else menuyeDon();
  };

  // ---------- Dokunma: oyun ----------
  function oyunBas(e) {
    var p = yerel(e), i = yildizBul(p);
    imlec = p;
    if (i >= 0) {
      if (secili >= 0 && secili !== i) { var s = secili; secili = -1; cizgiDene(s, i); return; }
      surukle = { bas: i, tasindi: false };
      return;
    }
    secili = -1;
    var k = cizgiBul(p);
    if (k >= 0) cizgiSil(k);
  }
  function oyunHareket(e) {
    if (!surukle) return;
    imlec = yerel(e);
    var b = yildizlar[surukle.bas];
    if (Math.hypot(imlec.x - b.x, imlec.y - b.y) > Math.max(0.05, 18 / kam.s)) surukle.tasindi = true;
  }
  function oyunBirak(e) {
    if (!surukle) return;
    var p = yerel(e), i = yildizBul(p), bas = surukle.bas, tasindi = surukle.tasindi;
    surukle = null;
    if (i >= 0 && i !== bas) cizgiDene(bas, i);
    else if (!tasindi) secili = secili === bas ? -1 : bas;
  }

  // ---------- Dokunma: harita (kaydırma, iki parmakla yakınlaştırma, dokunarak seçme) ----------
  var parmaklar = {}, haritaHareket = null;
  function kumeBul(cx, cy) {
    var p = dunyaNokta(cx, cy), en = -1, ed = Infinity;
    for (var i = 0; i < konum.length; i++) {
      var k = konum[i], mx = k.x + KUTU_EN / 2, my = k.y + KUTU_BOY / 2;
      var d = Math.max(Math.abs(p.x - mx) / (KUTU_EN / 2 + 0.12), Math.abs(p.y - my) / (KUTU_BOY / 2 + 0.2));
      if (d <= 1 && d < ed) { ed = d; en = i; }
    }
    return en;
  }
  function haritaBas(e) {
    parmaklar[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(parmaklar);
    if (ids.length === 1) haritaHareket = { tek: true, x0: e.clientX, y0: e.clientY, t0: performance.now(), yol: 0 };
    else if (haritaHareket) haritaHareket.tek = false;
  }
  function haritaKaydir(e) {
    var once = parmaklar[e.pointerId]; if (!once) return;
    var ids = Object.keys(parmaklar);
    if (ids.length === 1) {
      var dx = e.clientX - once.x, dy = e.clientY - once.y;
      kam = sinirla({ x: kam.x - dx / kam.s, y: kam.y - dy / kam.s, s: kam.s });
      if (haritaHareket) haritaHareket.yol += Math.abs(dx) + Math.abs(dy);
    } else if (ids.length >= 2) {
      var digerId = ids[0] == e.pointerId ? ids[1] : ids[0], o = parmaklar[digerId];
      var d0 = Math.hypot(once.x - o.x, once.y - o.y), d1 = Math.hypot(e.clientX - o.x, e.clientY - o.y);
      if (d0 > 5) {
        var mx = (e.clientX + o.x) / 2, my = (e.clientY + o.y) / 2, odak = dunyaNokta(mx, my);
        var s = Math.max(enKucukS(), Math.min(enBuyukS(), kam.s * d1 / d0));
        kam = sinirla({ x: odak.x - (mx - W / 2) / s, y: odak.y - (my - H / 2) / s, s: s });
      }
    }
    parmaklar[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (haritaHareket && haritaHareket.yol > 12) { $('haritaIpucu').classList.add('gizli'); }
  }
  function haritaBirak(e) {
    delete parmaklar[e.pointerId];
    var h = haritaHareket;
    if (Object.keys(parmaklar).length === 0) haritaHareket = null;
    if (!h || !h.tek || h.yol > 12 || performance.now() - h.t0 > 600) return;
    var i = kumeBul(e.clientX, e.clientY);
    if (i >= 0 && i + 1 <= kayit.acik) { kartKapat(); bolumGir(i); }
    else if (i >= 0) mesaj('Bu takımyıldız henüz kilitli');
    else kartKapat();
  }
  sahne.addEventListener('wheel', function (e) {
    if (mod !== 'harita' || anim) return;
    e.preventDefault();
    var odak = dunyaNokta(e.clientX, e.clientY), s = Math.max(enKucukS(), Math.min(enBuyukS(), kam.s * Math.exp(-e.deltaY * 0.0015)));
    kam = sinirla({ x: odak.x - (e.clientX - W / 2) / s, y: odak.y - (e.clientY - H / 2) / s, s: s });
  }, { passive: false });

  sahne.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    if (anim) return;
    try { sahne.setPointerCapture(e.pointerId); } catch (er) {}
    boyutDenetle();
    if (mod === 'oyun' && !bitti) oyunBas(e);
    else if (mod === 'harita') haritaBas(e);
  });
  sahne.addEventListener('pointermove', function (e) {
    if (anim) return;
    if (mod === 'oyun') oyunHareket(e);
    else if (mod === 'harita') haritaKaydir(e);
  });
  sahne.addEventListener('pointerup', function (e) {
    if (mod === 'oyun' && !anim) oyunBirak(e);
    else if (mod === 'harita') haritaBirak(e);
    else delete parmaklar[e.pointerId];
  });
  sahne.addEventListener('pointercancel', function (e) { surukle = null; delete parmaklar[e.pointerId]; haritaHareket = null; });

  // ---------- Çizim ----------
  function renkKaristir(a, b, t) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    var r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
    var g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
    var bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  // Gökyüzü: haritanın altı alacakaranlık, üstü gece yarısı
  var kayan = null, sonrakiKayan = performance.now() + 5000;
  function gokCiz(t) {
    var f = Math.max(0, Math.min(1, (kam.y - HARITA.y0) / (HARITA.y1 - HARITA.y0))); // 1: alacakaranlık
    f = Math.pow(f, 1.6);
    var gr = ctx.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, renkKaristir('#03050f', '#141a4a', f));
    gr.addColorStop(0.55, renkKaristir('#090d2a', '#33296a', f));
    gr.addColorStop(1, renkKaristir('#141845', '#8a4f78', f));
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    if (f > 0.05) { // ufuk parıltısı
      var ug = ctx.createRadialGradient(W / 2, H * 1.1, 0, W / 2, H * 1.1, H * 0.75);
      ug.addColorStop(0, 'rgba(255,170,130,' + (0.28 * f).toFixed(3) + ')'); ug.addColorStop(1, 'rgba(255,170,130,0)');
      ctx.fillStyle = ug; ctx.fillRect(0, 0, W, H);
    }
    var bg = ctx.createRadialGradient(W * 0.7, H * 0.3, 0, W * 0.7, H * 0.3, W * 0.9);
    bg.addColorStop(0, 'rgba(120,110,200,.10)'); bg.addColorStop(1, 'rgba(120,110,200,0)');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // Küçük titreşen yıldızlar, kamerayla hafifçe kayar (derinlik hissi)
    var kx = kam.x * 18, ky = kam.y * 18, gorunur = 1 - f * 0.45;
    for (var i = 0; i < kucukler.length; i++) {
      var s = kucukler[i], a = (0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.h + s.f))) * gorunur;
      var x = ((s.x - kx * s.d) % W + W) % W, y = ((s.y - ky * s.d) % H + H) % H;
      ctx.fillStyle = 'rgba(230,235,255,' + a.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(x, y, s.r, 0, 6.283); ctx.fill();
    }
    // Kayan yıldız (ara sıra)
    if (!kayan && t > sonrakiKayan) {
      var yon = Math.random() < 0.5 ? 1 : -1;
      kayan = { x: W * (0.2 + Math.random() * 0.6), y: H * (0.08 + Math.random() * 0.35), vx: yon * (0.55 + Math.random() * 0.3), vy: 0.32 + Math.random() * 0.2, t0: t, sure: 900 };
      sonrakiKayan = t + (mod === 'oyun' ? 14000 : 6000) + Math.random() * 9000;
    }
    if (kayan) {
      var p = (t - kayan.t0) / kayan.sure;
      if (p >= 1) kayan = null;
      else {
        var hz = Math.min(W, H) * 0.9, bx = kayan.x + kayan.vx * hz * p, by = kayan.y + kayan.vy * hz * p;
        var kuyruk = 0.22 * hz, al = Math.sin(p * Math.PI);
        var lg = ctx.createLinearGradient(bx, by, bx - kayan.vx * kuyruk, by - kayan.vy * kuyruk);
        lg.addColorStop(0, 'rgba(255,255,255,' + (0.9 * al).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = lg; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - kayan.vx * kuyruk, by - kayan.vy * kuyruk); ctx.stroke();
      }
    }
  }

  function yildizSekli(x, y, R, renk, parla, alfa) {
    ctx.globalAlpha = alfa == null ? 1 : alfa;
    var hr = R * (2.6 + parla);
    var hg = ctx.createRadialGradient(x, y, 0, x, y, hr);
    hg.addColorStop(0, renk + 'aa'); hg.addColorStop(0.35, renk + '33'); hg.addColorStop(1, renk + '00');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(x, y, hr, 0, 6.283); ctx.fill();
    ctx.fillStyle = renk; ctx.beginPath();
    var u = R * 1.55, ic = R * 0.32;
    ctx.moveTo(x, y - u); ctx.quadraticCurveTo(x + ic, y - ic, x + u, y); ctx.quadraticCurveTo(x + ic, y + ic, x, y + u);
    ctx.quadraticCurveTo(x - ic, y + ic, x - u, y); ctx.quadraticCurveTo(x - ic, y - ic, x, y - u); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, R * 0.42, 0, 6.283); ctx.fill();
    ctx.globalAlpha = 1;
  }
  function cizgiEkran(x1, y1, x2, y2, renk, kalinlik, alfa, kesikli) {
    ctx.save(); ctx.globalAlpha = alfa; ctx.strokeStyle = renk; ctx.lineWidth = kalinlik; ctx.lineCap = 'round';
    if (kesikli) ctx.setLineDash(kesikli);
    ctx.shadowColor = renk; ctx.shadowBlur = Math.min(8, kalinlik * 3);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }

  function yildizR() { return Math.max(2.2, kam.s * 0.022); }

  // Haritadaki bir küme (oynanmakta olan bölüm hariç)
  function kumeCiz(i, t) {
    var k = konum[i], b = BOLUMLER[i];
    var sx0 = ekranX(k.x), sy0 = ekranY(k.y), sx1 = ekranX(k.x + KUTU_EN), sy1 = ekranY(k.y + KUTU_BOY);
    if (sx1 < -40 || sx0 > W + 40 || sy1 < -60 || sy0 > H + 60) return;
    var kilitli = i + 1 > kayit.acik, biten = !!kayit.yildiz[i], siradaki = !kilitli && !biten;
    var R = yildizR() * (mod === 'oyun' ? 1 : 1.15), alfa = kilitli ? 0.22 : biten ? 1 : 0.85;
    if (mod === 'oyun') alfa *= 0.5;
    var X = function (x) { return ekranX(k.x + x); }, Y = function (y) { return ekranY(k.y + y); };
    if (kilitli) { // sisli görünüm
      var mg = ctx.createRadialGradient(X(0.5), Y(0.75), 0, X(0.5), Y(0.75), kam.s * 0.8);
      mg.addColorStop(0, 'rgba(150,160,220,.10)'); mg.addColorStop(1, 'rgba(150,160,220,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(X(0.5), Y(0.75), kam.s * 0.8, 0, 6.283); ctx.fill();
    }
    if (siradaki && mod !== 'oyun') { // sıradaki bölüm yumuşakça nabız atar
      var n = 0.5 + 0.5 * Math.sin(t / 420);
      ctx.save(); ctx.strokeStyle = 'rgba(255,224,138,' + (0.25 + 0.35 * n).toFixed(3) + ')'; ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.ellipse(X(0.5), Y(0.75), kam.s * (0.62 + 0.04 * n), kam.s * 0.88, 0, 0, 6.283); ctx.stroke(); ctx.restore();
    }
    var cz = kayit.cizgi[i] || [];
    cz.forEach(function (c) {
      var a = b.yildizlar[c[0]], d = b.yildizlar[c[1]];
      cizgiEkran(X(a.x), Y(a.y), X(d.x), Y(d.y), RENKLER[a.r], Math.max(1, kam.s * 0.0065), 0.8 * alfa);
    });
    b.yildizlar.forEach(function (s, j) {
      var tit = 1 + 0.08 * Math.sin(t / 600 + j * 1.3 + i);
      yildizSekli(X(s.x), Y(s.y), R * (s.b ? 1.18 : 1) * tit, kilitli ? '#b8bfe6' : RENKLER[s.r], biten ? 0.4 : 0, alfa);
    });
    // Etiket
    if (mod !== 'oyun' && kam.s > 45) {
      var yazi = kilitli ? '🔒' : biten ? b.ad + '  ' + '★★★'.slice(0, kayit.yildiz[i]) : 'Bölüm ' + (i + 1);
      ctx.save(); ctx.font = '600 ' + Math.round(Math.min(15, Math.max(11, kam.s * 0.12))) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.fillStyle = kilitli ? 'rgba(200,205,240,.45)' : siradaki ? '#ffe08a' : 'rgba(235,238,255,.85)';
      ctx.fillText(yazi, X(0.5), Y(KUTU_BOY) + 14); ctx.restore();
    }
  }

  // Bölüm bitince gerçek takımyıldız çizimi belirir
  function gercekCiz(t) {
    if (!gercekGoster) return;
    var g = gercekNokta[gercekGoster.i]; if (!g) { gercekGoster = null; return; }
    var gecen = t - gercekGoster.t, top = 5200;
    if (gecen > top) { gercekGoster = null; return; }
    if (gecen < 0) return;
    var al = Math.min(1, gecen / 700) * Math.min(1, (top - gecen) / 900);
    var k = konum[gercekGoster.i], X = function (x) { return ekranX(k.x + x); }, Y = function (y) { return ekranY(k.y + y); };
    var cizilen = Math.min(1, gecen / 1600); // çizgiler sırayla çizilir
    g.c.forEach(function (c, n) {
      var p = Math.max(0, Math.min(1, cizilen * g.c.length - n)); if (!p) return;
      var a = g.y[c[0]], d = g.y[c[1]];
      cizgiEkran(X(a.x), Y(a.y), X(a.x + (d.x - a.x) * p), Y(a.y + (d.y - a.y) * p), '#fff4d6', 1.6, 0.85 * al);
    });
    ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = '#ffffff';
    g.y.forEach(function (p) { ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), Math.max(1.6, kam.s * 0.012), 0, 6.283); ctx.fill(); });
    ctx.restore();
  }

  // Oynanmakta olan bölüm (canlı çizgiler, hata ve ipucu gösterimi)
  function oyunCiz(t) {
    var R = yildizR();
    cizgiler.forEach(function (c) {
      var a = yildizlar[c[0]], b = yildizlar[c[1]], r = a.r, p = parlama[r] ? Math.max(0, 1 - (t - parlama[r]) / 900) : 0;
      var bitisP = bitti ? 0.5 + 0.5 * Math.sin((t - bitisZamani) / 260) : 0;
      var kal = Math.max(1, kam.s * 0.0075);
      cizgiEkran(ekX(a.x), ekY(a.y), ekX(b.x), ekY(b.y), RENKLER[r], kal + p * 3 + bitisP, tamamRenk[r] ? 0.95 : 0.7);
    });
    if (mod === 'oyun' && surukle && surukle.tasindi && imlec) {
      var s = yildizlar[surukle.bas];
      cizgiEkran(ekX(s.x), ekY(s.y), ekX(imlec.x), ekY(imlec.y), RENKLER[s.r], 2, 0.55, [6, 6]);
    }
    if (ipucuGoster) {
      var ge = t - ipucuGoster.t;
      if (ge > 3200) ipucuGoster = null;
      else {
        var ia = yildizlar[ipucuGoster.c[0]], ib = yildizlar[ipucuGoster.c[1]], nab = 0.6 + 0.35 * Math.sin(ge / 140);
        if (ipucuGoster.tip === 'ciz') cizgiEkran(ekX(ia.x), ekY(ia.y), ekX(ib.x), ekY(ib.y), '#ffffff', 2.5, nab, [4, 7]);
        else cizgiEkran(ekX(ia.x), ekY(ia.y), ekX(ib.x), ekY(ib.y), '#ff6b7a', 6, nab);
      }
    }
    if (hataGoster) {
      var hg = t - hataGoster.t;
      if (hg > 900) hataGoster = null;
      else {
        var yan = Math.floor(hg / 150) % 2 === 0 ? 1 : 0.25, h1 = yildizlar[hataGoster.c[0]], h2 = yildizlar[hataGoster.c[1]];
        cizgiEkran(ekX(h1.x), ekY(h1.y), ekX(h2.x), ekY(h2.y), '#ff4d5e', 3, yan);
        if (hataGoster.sebep === 'kesisme' && cizgiler[hataGoster.engel]) {
          var e = cizgiler[hataGoster.engel];
          cizgiEkran(ekX(yildizlar[e[0]].x), ekY(yildizlar[e[0]].y), ekX(yildizlar[e[1]].x), ekY(yildizlar[e[1]].y), '#ff4d5e', 5, yan * 0.8);
        }
        if (hataGoster.sebep === 'yildiz') {
          var ey = yildizlar[hataGoster.engel];
          ctx.save(); ctx.globalAlpha = yan; ctx.strokeStyle = '#ff4d5e'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(ekX(ey.x), ekY(ey.y), R * 2.2, 0, 6.283); ctx.stroke(); ctx.restore();
        }
      }
    }
    yildizlar.forEach(function (s, i) {
      var r = s.r, p = parlama[r] ? Math.max(0, 1 - (t - parlama[r]) / 900) : 0;
      var tit = 1 + 0.06 * Math.sin(t / 500 + i * 1.7);
      var boy = R * (s.b ? 1.18 : 1) * tit * (1 + p * 0.35);
      if (bitti) boy *= 1 + 0.12 * Math.sin((t - bitisZamani) / 260 + i);
      yildizSekli(ekX(s.x), ekY(s.y), boy, RENKLER[r], p * 2 + (tamamRenk[r] ? 0.6 : 0));
      if (mod === 'oyun' && (i === secili || (surukle && surukle.bas === i))) {
        ctx.save(); ctx.strokeStyle = RENKLER[r]; ctx.globalAlpha = 0.8; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ekX(s.x), ekY(s.y), R * 2.3 + Math.sin(t / 150) * 2, 0, 6.283); ctx.stroke(); ctx.restore();
      }
    });
  }

  function ciz(t) {
    boyutDenetle();
    kameraAdim(t);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gokCiz(t);
    // Oynanmakta olan bölüm: oyun ekranında ya da bitişten hemen sonra haritaya dönerken canlı çizimle gösterilir
    var canli = bolum && (mod === 'oyun' || (anim && gercekGoster && gercekGoster.i === bolumNo));
    for (var i = 0; i < konum.length; i++) if (!(canli && i === bolumNo)) kumeCiz(i, t);
    if (canli) oyunCiz(t);
    gercekCiz(t);
    requestAnimationFrame(ciz);
  }

  boyutDenetle();
  kam = genelKamera();
  requestAnimationFrame(ciz);

  // ---------- Test kancası ----------
  window.TakimDurum = function () {
    return {
      ekran: mod, bolum: bolumNo, anim: !!anim, hata: hata, bitti: bitti, ipucu: ipucuKullandi, kart: kartBolum,
      cizgiler: cizgiler.map(function (c) { return c.slice(); }), cozum: bolum ? bolum.cozum : null, kayit: kayit,
      muzik: M.durum(), kamera: { x: kam.x, y: kam.y, s: kam.s },
      yildizlar: yildizlar.map(function (s) { return { x: ekX(s.x), y: ekY(s.y), r: s.r }; }),
      kumeler: konum.map(function (k) { return { x: ekranX(k.x + KUTU_EN / 2), y: ekranY(k.y + KUTU_BOY / 2) }; })
    };
  };
})();
