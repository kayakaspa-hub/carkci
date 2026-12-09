// Takımyıldız — gök haritası, kamera ve oyun ekranı
(function () {
  'use strict';
  var G = window.Geometri, BOLUMLER = window.YILDIZ_BOLUMLER, SEKILLER = window.GERCEK_SEKILLER || [];
  var RENKLER = ['#45b8ff', '#ffd22e', '#ff5fb0', '#2ff08f', '#a77bff', '#ff9430', '#22e8e0', '#ff4f4f', '#fff1c2'];
  var RENK_AD = ['Mavi', 'Altın', 'Pembe', 'Yeşil', 'Mor', 'Turuncu', 'Turkuaz', 'Mercan', 'Takımyıldız'];
  var KAYIT = window.DENEME ? 'takimyildiz-deneme' : 'takimyildiz-v1';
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
  // Kümeler uzaya kıvrılan bir yol boyunca dağılır: 1. bölüm en altta (alacakaranlık), ilerledikçe yukarı (gece yarısı).
  // Her kümenin boyutu farklıdır (k: ölçek); yerel yıldız koordinatları kutu içinde k ile büyütülür.
  function tohumlu(t) { var x = t >>> 0; return function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
  var GENISLIK = 17;
  var konum = (function () {
    // Yol, nehir gibi bir sağa bir sola kıvrılarak yukarı tırmanır; açılar ve boyutlar rastgele olduğu için düzen dizi gibi görünmez
    var r = tohumlu(20261210), l = [], yonX = 1;
    var cakisir = function (x, y, k) {
      for (var j = 0; j < l.length; j++) {
        var o = l[j];
        var ax = x + k / 2, ay = y + 0.75 * k, bx = o.x + o.k / 2, by = o.y + 0.75 * o.k;
        if (Math.abs(ax - bx) < (k + o.k) / 2 + 0.6 && Math.abs(ay - by) < 0.75 * (k + o.k) + 0.65) return true;
      }
      return false;
    };
    for (var i = 0; i < BOLUMLER.length; i++) {
      var k = 0.75 + r() * 0.5;
      if (!i) { l.push({ x: 1.2 + r() * 1.5, y: 0, k: k }); continue; }
      var o = l[i - 1], ox = o.x + o.k / 2, oy = o.y + 0.75 * o.k, en = null;
      if (ox > GENISLIK - 2.6) yonX = -1; else if (ox < 2.6) yonX = 1;
      var hedefA = Math.atan2(-0.06, yonX);
      for (var d = 0; d < 60 && !en; d++) {
        for (var deneme = 0; deneme < 30; deneme++) {
          var a = hedefA + (r() * 2 - 1) * (1.0 + d * 0.04), m = 2.0 + r() * 1.1 + d * 0.04;
          var cx = ox + Math.cos(a) * m, cy = oy + Math.sin(a) * m;
          var x = cx - k / 2, y = cy - 0.75 * k;
          if (x < 0 || x + k > GENISLIK || cakisir(x, y, k)) continue;
          var puan = Math.cos(a - hedefA) + r() * 0.9;
          if (!en || puan > en.p) en = { x: x, y: y, p: puan };
        }
      }
      if (!en) en = { x: ox - k / 2, y: oy - 3 - 0.75 * k };
      l.push({ x: en.x, y: en.y, k: k });
    }
    return l;
  })();
  function kumeMerkez(i) { var k = konum[i]; return { x: k.x + k.k * KUTU_EN / 2, y: k.y + k.k * KUTU_BOY / 2 }; }
  var HARITA = (function () {
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    konum.forEach(function (k) { x0 = Math.min(x0, k.x); y0 = Math.min(y0, k.y); x1 = Math.max(x1, k.x + k.k * KUTU_EN); y1 = Math.max(y1, k.y + k.k * KUTU_BOY); });
    var p = 0.8;
    return { x0: x0 - p, y0: y0 - p, x1: x1 + p, y1: y1 + p + 0.3 };
  })();

  // Uzak gökyüzü süsleri (dünya koordinatlarında): Samanyolu kuşağı, bulutsular, uzak gökadalar
  var SUS = (function () {
    var r = tohumlu(88), w = HARITA.x1 - HARITA.x0, h = HARITA.y1 - HARITA.y0;
    var bant = { x: (HARITA.x0 + HARITA.x1) / 2, y: (HARITA.y0 + HARITA.y1) / 2, a: -0.95, gen: 3.2 };
    var toz = [];
    for (var i = 0; i < 900; i++) {
      var t = (r() * 2 - 1) * Math.max(w, h) * 0.75, g = (r() + r() + r() - 1.5) * bant.gen * 0.7;
      toz.push({ x: bant.x + Math.cos(bant.a) * t - Math.sin(bant.a) * g, y: bant.y + Math.sin(bant.a) * t + Math.cos(bant.a) * g,
        r: 0.006 + r() * 0.012, a: 0.25 + r() * 0.5 });
    }
    var renk = ['255,150,200', '120,220,220', '170,140,255', '255,190,140', '140,170,255'];
    var bulut = [];
    for (var j = 0; j < 16; j++) bulut.push({ x: HARITA.x0 + r() * w, y: HARITA.y0 + r() * h, r: 1.2 + r() * 2.4, c: renk[j % renk.length], a: 0.03 + r() * 0.035 });
    var gokada = [];
    for (var m = 0; m < 12; m++) gokada.push({ x: HARITA.x0 + r() * w, y: HARITA.y0 + r() * h, r: 0.07 + r() * 0.12, d: r() * 3.14, e: 0.3 + r() * 0.4 });
    return { bant: bant, toz: toz, bulut: bulut, gokada: gokada };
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
    W = w; H = h; dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    sahne.width = Math.round(W * dpr); sahne.height = Math.round(H * dpr);
    kucukler = [];
    var n = Math.round(W * H / 2400);
    for (var i = 0; i < n; i++) kucukler.push({});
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
  function enBuyukS() { return Math.min(W, H / 1.5) * 1.1; }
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
    // Seçili küme ve komşuları görünsün; küme ekranın biraz üstünde dursun, alttaki kart onu örtmesin
    var s = Math.min(W / 5.2, H / 8.5), m = kumeMerkez(i);
    return sinirla({ x: m.x, y: m.y + (H * 0.1) / s, s: s });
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
    var k = konum[i].k, s = Math.min((W - 2 * pay) / (KUTU_EN * k), (a.alt - a.ust - 2 * pay) / (KUTU_BOY * k));
    var ortaY = (a.ust + a.alt) / 2, m = kumeMerkez(i);
    return { x: m.x, y: m.y - (ortaY - H / 2) / s, s: s };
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
    if (ad !== 'gecis') $('gecis').classList.remove('gorunur');
  }
  $('oynaDugme').onclick = function () { bolumGir(Math.min(kayit.acik, BOLUMLER.length) - 1); };
  $('bolumlerDugme').onclick = function () { haritayaGit(Math.min(kayit.acik, BOLUMLER.length) - 1, 1700); };
  $('nasilDugme').onclick = function () { ekranAc('nasil'); };
  document.querySelectorAll('[data-git="menu"]').forEach(function (b) { b.onclick = function () { menuyeDon(); }; });
  $('haritaGeri').onclick = function () { menuyeDon(); };
  $('oyunGeri').onclick = function () { if (!anim) haritayaGit(bolumNo, 1200); };
  $('gecis').addEventListener('click', function () { if (mod === 'gecis') gecisBitir(true); });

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

  function bolumGir(i, sure) {
    if (i < 0 || i >= BOLUMLER.length) return;
    clearTimeout(gecisZaman); gecisZaman = 0; gecisHedef = -1; donusum = null; $('gecis').classList.remove('gorunur');
    bolumNo = i; bolum = BOLUMLER[i];
    yildizlar = bolum.yildizlar.map(function (s) { return { x: s.x, y: s.y, r: s.r, b: s.b }; });
    cizgiler = sabitler(); gecmis = []; hata = 0; ipucuKullandi = false; bitti = false; tamamRenk = {};
    surukle = null; secili = -1; hataGoster = null; ipucuGoster = null; parlama = {}; gercekGoster = null;
    $('seviyeEtiket').textContent = 'Bölüm ' + (i + 1) + ' / ' + BOLUMLER.length;
    $('bolumAd').textContent = bolum.ad;
    $('altBar').style.display = 'flex';
    var serit = $('renkSerit'); serit.innerHTML = '';
    G.renkler(yildizlar).forEach(function (r) {
      var e = document.createElement('i'); e.style.background = RENKLER[r]; e.dataset.r = r; e.title = RENK_AD[r]; serit.appendChild(e);
    });
    renkKontrol(false);
    sayacGuncelle();
    var uzak = kam.s < haritaKamera(i).s * 0.8; // genel görünümden geliyorsa yolculuk daha uzun sürer
    ekranAc('oyun');
    kameraGit(oyunKamera(i), sure || (uzak ? 2300 : 1500), function () {
      // Varınca yıldızlar sırayla küçük bir çan sesiyle selam verir
      for (var k = 0; k < Math.min(6, yildizlar.length); k++) (function (k) { setTimeout(function () { M.yildizBelirdi(k); }, k * 110); })(k);
    });
  }

  function sabitler() { return (bolum && bolum.sabit || []).map(function (c) { return c.slice(); }); }
  function sabitMi(c) { return (bolum && bolum.sabit || []).some(function (d) { return (d[0] === c[0] && d[1] === c[1]) || (d[0] === c[1] && d[1] === c[0]); }); }
  function sayacGuncelle() {
    $('hataSay').textContent = hata;
    document.querySelectorAll('#renkSerit i').forEach(function (e) {
      var t = !!tamamRenk[e.dataset.r]; e.classList.toggle('tamam', t);
      e.style.boxShadow = t ? '0 0 10px ' + RENKLER[e.dataset.r] : 'none';
    });
  }

  var mesajZaman = 0;
  function mesaj(m) { var e = $('mesaj'); e.textContent = m; e.classList.add('acik'); clearTimeout(mesajZaman); mesajZaman = setTimeout(function () { e.classList.remove('acik'); }, 1600); }

  function ekX(x) { return ekranX(konum[bolumNo].x + x * konum[bolumNo].k); }
  function ekY(y) { return ekranY(konum[bolumNo].y + y * konum[bolumNo].k); }
  function yerelOlcek() { return kam.s * konum[bolumNo].k; }
  function yerel(e) { var p = dunyaNokta(e.clientX, e.clientY), k = konum[bolumNo]; return { x: (p.x - k.x) / k.k, y: (p.y - k.y) / k.k }; }
  function yildizBul(p) {
    var en = -1, ed = Math.max(0.07, 30 / yerelOlcek());
    for (var i = 0; i < yildizlar.length; i++) {
      var d = Math.hypot(yildizlar[i].x - p.x, yildizlar[i].y - p.y);
      if (d < ed) { ed = d; en = i; }
    }
    return en;
  }
  function cizgiBul(p) {
    var en = -1, ed = Math.max(0.03, 16 / yerelOlcek());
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

  // Sonuç: 'tamam', 'var', 'renk' ya da hata sebebi
  function cizgiDene(i, j, sessizRenk) {
    if (bitti || i === j) return 'ayni';
    var k = G.cizgiKontrol(yildizlar, cizgiler, i, j);
    if (k.tamam) {
      cizgiler.push([i, j]); gecmis.push({ tip: 'ekle', c: [i, j] });
      ipucuGoster = null; M.baglanti(cizgiler.length - 1, bolum.cozum.length, bolumNo); renkKontrol(true);
      return 'tamam';
    }
    if (k.sebep === 'var') return 'var';
    if (k.sebep === 'renk') { if (!sessizRenk) { mesaj('Sadece aynı renkteki yıldızlar bağlanır'); M.hata(); titre(40); } return 'renk'; }
    hata++; sayacGuncelle(); M.hata(); titre(60);
    hataGoster = { c: [i, j], sebep: k.sebep, engel: k.engel, t: performance.now() };
    mesaj(k.sebep === 'yildiz' ? 'Çizgi bir yıldızın üzerinden geçemez' : 'Çizgiler kesişemez');
    return k.sebep;
  }
  // Zincir: bağlanan yıldız seçili kalır; renk tamamlanınca seçim kalkar
  function zincirdenSonra(sonuc, bas, hedef) {
    if (bitti) { secili = -1; return; }
    if (sonuc === 'tamam' || sonuc === 'var' || sonuc === 'renk') secili = tamamRenk[yildizlar[hedef].r] ? -1 : hedef;
    else secili = bas; // hatada seçim başlangıç yıldızında kalır
  }

  function cizgiSil(k) {
    if (sabitMi(cizgiler[k])) { mesaj('Bu çizgi sabit, silinemez'); M.hata(); return; }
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
    cizgiler = sabitler(); gecmis = []; hata = 0; ipucuKullandi = false; tamamRenk = {}; secili = -1;
    hataGoster = null; ipucuGoster = null; parlama = {}; renkKontrol(false); sayacGuncelle();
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

  var gecisZaman = 0, gecisHedef = -1, donusum = null;
  // Oyuncunun takımyıldız yıldızları arasına çektiği çizgiler, gerçek çizgilere kayarak dönüşür
  function donusumBaslat() {
    var gr = bolum.gercek.renk, P = cizgiler.filter(function (c) { return yildizlar[c[0]].r === gr; }), Q = bolum.gercek.cizgiler;
    var orta = function (c) { var a = yildizlar[c[0]], b = yildizlar[c[1]]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    var ciftler = [], kp = P.map(function () { return false; }), kq = Q.map(function () { return false; });
    var adaylar = [];
    P.forEach(function (p, a) { Q.forEach(function (q, b) {
      var m1 = orta(p), m2 = orta(q), ayni = (p[0] === q[0] && p[1] === q[1]) || (p[0] === q[1] && p[1] === q[0]);
      adaylar.push({ a: a, b: b, m: ayni ? -1 : Math.hypot(m1.x - m2.x, m1.y - m2.y) });
    }); });
    adaylar.sort(function (u, v) { return u.m - v.m; });
    adaylar.forEach(function (c) { if (kp[c.a] || kq[c.b]) return; kp[c.a] = kq[c.b] = true; ciftler.push({ p: P[c.a], q: Q[c.b] }); });
    P.forEach(function (p, a) { if (!kp[a]) ciftler.push({ p: p, q: null }); });   // fazla çizgi küçülüp kaybolur
    Q.forEach(function (q, b) { if (!kq[b]) ciftler.push({ p: null, q: q }); });   // eksik çizgi ortasından büyür
    // Çizgi uçlarını yöne göre eşle (çapraz dönmesin)
    ciftler.forEach(function (c) {
      if (c.p && c.q) {
        var p0 = yildizlar[c.p[0]], q0 = yildizlar[c.q[0]], q1 = yildizlar[c.q[1]];
        if (Math.hypot(p0.x - q1.x, p0.y - q1.y) < Math.hypot(p0.x - q0.x, p0.y - q0.y)) c.q = [c.q[1], c.q[0]];
      }
    });
    donusum = { t0: performance.now() + 500, sure: 2000, ciftler: ciftler, renk: gr };
  }
  function donusumCiz(t, kal) {
    var p = Math.max(0, Math.min(1, (t - donusum.t0) / donusum.sure)), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    var renk = RENKLER[donusum.renk], parilti = Math.sin(p * Math.PI);
    donusum.ciftler.forEach(function (c) {
      var a1, a2, b1, b2, al = 1;
      if (c.p && c.q) { a1 = yildizlar[c.p[0]]; a2 = yildizlar[c.p[1]]; b1 = yildizlar[c.q[0]]; b2 = yildizlar[c.q[1]]; }
      else if (c.p) { a1 = yildizlar[c.p[0]]; a2 = yildizlar[c.p[1]]; var m = { x: (a1.x + a2.x) / 2, y: (a1.y + a2.y) / 2 }; b1 = m; b2 = m; al = 1 - e; }
      else { b1 = yildizlar[c.q[0]]; b2 = yildizlar[c.q[1]]; var m2 = { x: (b1.x + b2.x) / 2, y: (b1.y + b2.y) / 2 }; a1 = m2; a2 = m2; al = e; }
      var x1 = a1.x + (b1.x - a1.x) * e, y1 = a1.y + (b1.y - a1.y) * e, x2 = a2.x + (b2.x - a2.x) * e, y2 = a2.y + (b2.y - a2.y) * e;
      if (al <= 0.01) return;
      cizgiEkran(ekX(x1), ekY(y1), ekX(x2), ekY(y2), renk, kal * (1.3 + parilti * 1.2), 0.95 * al);
      if (p >= 1) cizgiEkran(ekX(x1), ekY(y1), ekX(x2), ekY(y2), '#ffffff', Math.max(1, kal * 0.5), 0.7 * al);
    });
  }
  function bolumBitti() {
    bitti = true; bitisZamani = performance.now(); secili = -1; surukle = null; M.bitti();
    var y = puan(), i = bolumNo;
    kayit.yildiz[i] = Math.max(kayit.yildiz[i] || 0, y);
    if (bolum.gercek) {
      // Haritada takımyıldızın gerçek çizgileri kalsın
      var gr = bolum.gercek.renk;
      kayit.cizgi[i] = cizgiler.filter(function (c) { return yildizlar[c[0]].r !== gr; }).map(function (c) { return c.slice(); })
        .concat(bolum.gercek.cizgiler.map(function (c) { return c.slice(); }));
      donusumBaslat();
    } else kayit.cizgi[i] = cizgiler.map(function (c) { return c.slice(); });
    kayit.acik = Math.max(kayit.acik, Math.min(i + 2, BOLUMLER.length));
    kaydet();
    gecisHedef = i + 1;
    // Takımyıldız parlar, sonra kamera ağır ağır geri çekilir, gerçek şekli ve bilgisi belirir;
    // ardından yol boyunca bir sonraki kümeye süzülüp yeni bölümü başlatır.
    gecisZaman = setTimeout(function () {
      ekranAc('gecis');
      $('gecisYildiz').textContent = '★★★'.slice(0, y) + '☆☆☆'.slice(0, 3 - y);
      $('gecisAd').textContent = BOLUMLER[i].ad;
      $('gecisBilgi').textContent = BOLUMLER[i].bilgi;
      requestAnimationFrame(function () { $('gecis').classList.add('gorunur'); });
      if (!bolum.gercek) gercekGoster = { i: i, t: performance.now() + 600 };
      var o = oyunKamera(i), m = kumeMerkez(i);
      kameraGit(sinirla({ x: m.x, y: m.y + (H * 0.08) / (o.s * 0.42), s: o.s * 0.42 }), 2600);
      gecisZaman = setTimeout(gecisBitir, 4600);
    }, bolum.gercek ? 3400 : 1200);
  }
  function gecisBitir(hizli) {
    clearTimeout(gecisZaman); gecisZaman = 0;
    $('gecis').classList.remove('gorunur');
    var n = gecisHedef; gecisHedef = -1;
    if (n < 0) return;
    if (n < BOLUMLER.length) bolumGir(n, hizli ? 1500 : 3000); else menuyeDon();
  }

  // ---------- Dokunma: oyun ----------
  function oyunBas(e) {
    var p = yerel(e), i = yildizBul(p);
    imlec = p;
    if (i >= 0) {
      // Seçili yıldız varken: dokunuş zinciri sürdürür, sürükleme bu yıldızdan yeni çizgi başlatır (bırakınca karar verilir)
      surukle = { bas: i, tasindi: false, zincir: secili >= 0 && secili !== i ? secili : -1 };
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
    if (Math.hypot(imlec.x - b.x, imlec.y - b.y) > Math.max(0.05, 18 / yerelOlcek())) surukle.tasindi = true;
  }
  function oyunBirak(e) {
    if (!surukle) return;
    var p = yerel(e), i = yildizBul(p), bas = surukle.bas, tasindi = surukle.tasindi, zincir = surukle.zincir;
    surukle = null;
    if (!tasindi && zincir >= 0) { zincirdenSonra(cizgiDene(zincir, bas, true), zincir, bas); return; }
    if (i >= 0 && i !== bas) zincirdenSonra(cizgiDene(bas, i), bas, i);
    else if (!tasindi) secili = secili === bas ? -1 : bas;
  }

  // ---------- Dokunma: harita (kaydırma, iki parmakla yakınlaştırma, dokunarak seçme) ----------
  var parmaklar = {}, haritaHareket = null;
  function kumeBul(cx, cy) {
    var p = dunyaNokta(cx, cy), en = -1, ed = Infinity;
    for (var i = 0; i < konum.length; i++) {
      var k = konum[i], m = kumeMerkez(i);
      var d = Math.max(Math.abs(p.x - m.x) / (k.k * KUTU_EN / 2 + 0.15), Math.abs(p.y - m.y) / (k.k * KUTU_BOY / 2 + 0.25));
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
    if (i >= 0 && i + 1 <= kayit.acik) bolumGir(i);
    else if (i >= 0) mesaj('Bu takımyıldız henüz kilitli');
  }
  sahne.addEventListener('wheel', function (e) {
    if (mod !== 'harita' || anim) return;
    e.preventDefault();
    var odak = dunyaNokta(e.clientX, e.clientY), s = Math.max(enKucukS(), Math.min(enBuyukS(), kam.s * Math.exp(-e.deltaY * 0.0015)));
    kam = sinirla({ x: odak.x - (e.clientX - W / 2) / s, y: odak.y - (e.clientY - H / 2) / s, s: s });
  }, { passive: false });

  sahne.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    if (mod === 'gecis' && gecisHedef >= 0) { gecisBitir(true); return; }
    if (anim) return;
    try { sahne.setPointerCapture(e.pointerId); } catch (er) {}
    boyutDenetle();
    if (mod === 'oyun' && !bitti) oyunBas(e);
    else if (mod === 'harita') haritaBas(e);
    else if (mod === 'gecis') gecisBitir(true);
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
  function kucukYildiz(rastgeleYas) {
    return { x: Math.random() * W, y: Math.random() * H, d: 0.3 + Math.random() * 0.7,
      vx: (Math.random() * 2 - 1) * 4, vy: (Math.random() * 2 - 1) * 4 + 1.5,
      r: Math.random() < 0.85 ? 0.45 + Math.random() * 0.7 : 1.1 + Math.random() * 0.6,
      f: Math.random() * 6.28, h: 0.6 + Math.random() * 1.8,
      dogum: performance.now() - (rastgeleYas ? Math.random() * 12000 : 0), omur: 7000 + Math.random() * 12000 };
  }
  var sonKare = 0;
  function gokCiz(t) {
    var dt = sonKare ? Math.min(0.05, (t - sonKare) / 1000) : 0; sonKare = t;
    ctx.clearRect(0, 0, W, H); // gök rengi sayfanın arka planında (CSS), tuval saydam
    // Küçük yıldızlar: yavaşça süzülür, belirip söner, kamerayla hafifçe kayar (derinlik)
    var kx = kam.x * 18, ky = kam.y * 18;
    for (var i = 0; i < kucukler.length; i++) {
      var s = kucukler[i];
      if (s.dogum === undefined) kucukler[i] = s = kucukYildiz(true);
      var yas = t - s.dogum;
      if (yas > s.omur) { kucukler[i] = s = kucukYildiz(false); s.dogum = t; yas = 0; }
      s.x += s.vx * s.d * dt; s.y += s.vy * s.d * dt;
      var yasam = Math.min(1, yas / 1500, (s.omur - yas) / 1500);
      var a = (0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.h + s.f))) * Math.max(0, yasam);
      var x = ((s.x - kx * s.d) % W + W) % W, y = ((s.y - ky * s.d) % H + H) % H;
      ctx.globalAlpha = a; ctx.fillStyle = '#e1e8ff';
      if (s.r < 1) ctx.fillRect(x - s.r, y - s.r, s.r * 2, s.r * 2);
      else { ctx.beginPath(); ctx.arc(x, y, s.r, 0, 6.283); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    // Kayan yıldız (ara sıra)
    if (!kayan && t > sonrakiKayan) {
      var yon = Math.random() < 0.5 ? 1 : -1;
      kayan = { x: W * (0.1 + Math.random() * 0.8), y: H * (0.05 + Math.random() * 0.6), vx: yon * (0.45 + Math.random() * 0.3), vy: 0.2 + Math.random() * 0.25, t0: t, sure: 600 + Math.random() * 500 };
      sonrakiKayan = t + (mod === 'oyun' ? 6000 : 2500) + Math.random() * 6000;
    }
    if (kayan) {
      var p = (t - kayan.t0) / kayan.sure;
      if (p >= 1) kayan = null;
      else {
        var hz = Math.min(W, H) * 0.55, bx = kayan.x + kayan.vx * hz * p, by = kayan.y + kayan.vy * hz * p;
        var kuyruk = 0.16 * hz, al = Math.sin(p * Math.PI) * 0.8;
        var lg = ctx.createLinearGradient(bx, by, bx - kayan.vx * kuyruk, by - kayan.vy * kuyruk);
        lg.addColorStop(0, 'rgba(255,255,255,' + (0.9 * al).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = lg; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - kayan.vx * kuyruk, by - kayan.vy * kuyruk); ctx.stroke();
      }
    }
  }

  // ---------- Önceden hazırlanmış resimler (her karede baştan çizmek yerine kopyalanır) ----------
  var RESIM = {}, R0 = 40; // gövde resmindeki yıldız yarıçapı (piksel)
  function tuvalYap(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function hareResmi(renk) {
    var k = 'h' + renk; if (RESIM[k]) return RESIM[k];
    var c = tuvalYap(96, 96), g = c.getContext('2d'), hg = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    hg.addColorStop(0, renk + 'cc'); hg.addColorStop(0.3, renk + '44'); hg.addColorStop(1, renk + '00');
    g.fillStyle = hg; g.fillRect(0, 0, 96, 96);
    return (RESIM[k] = c);
  }
  // Küçük parlak çekirdek, uzun sivri dört uç ve kısa çapraz uçlar
  function govdeResmi(renk) {
    var k = 'g' + renk; if (RESIM[k]) return RESIM[k];
    var boy = Math.ceil(R0 * 2.25 * 2 + 4), c = tuvalYap(boy, boy), g = c.getContext('2d'), x = boy / 2, y = boy / 2, R = R0;
    g.fillStyle = renk;
    var u = R * 2.25, ic = R * 0.16;
    g.beginPath();
    g.moveTo(x, y - u); g.quadraticCurveTo(x + ic, y - ic, x + u, y); g.quadraticCurveTo(x + ic, y + ic, x, y + u);
    g.quadraticCurveTo(x - ic, y + ic, x - u, y); g.quadraticCurveTo(x - ic, y - ic, x, y - u); g.fill();
    var cc = R * 0.85, ic2 = R * 0.1;
    g.globalAlpha = 0.75; g.beginPath();
    g.moveTo(x - cc, y - cc); g.quadraticCurveTo(x, y - ic2 * 2, x + cc, y - cc); g.quadraticCurveTo(x + ic2 * 2, y, x + cc, y + cc);
    g.quadraticCurveTo(x, y + ic2 * 2, x - cc, y + cc); g.quadraticCurveTo(x - ic2 * 2, y, x - cc, y - cc); g.fill();
    g.globalAlpha = 1;
    g.beginPath(); g.arc(x, y, R * 0.5, 0, 6.283); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, R * 0.28, 0, 6.283); g.fill();
    return (RESIM[k] = c);
  }
  function bulutResmi(c3) { // c3: 'r,g,b'
    var k = 'b' + c3; if (RESIM[k]) return RESIM[k];
    var c = tuvalYap(128, 128), g = c.getContext('2d'), hg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    hg.addColorStop(0, 'rgba(' + c3 + ',1)'); hg.addColorStop(1, 'rgba(' + c3 + ',0)');
    g.fillStyle = hg; g.fillRect(0, 0, 128, 128);
    return (RESIM[k] = c);
  }
  function gokadaResmi() {
    if (RESIM.gk) return RESIM.gk;
    var c = tuvalYap(96, 96), g = c.getContext('2d'), hg = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    hg.addColorStop(0, 'rgba(255,240,220,.55)'); hg.addColorStop(0.25, 'rgba(220,200,255,.18)'); hg.addColorStop(1, 'rgba(200,180,255,0)');
    g.fillStyle = hg; g.fillRect(0, 0, 96, 96);
    return (RESIM.gk = c);
  }
  function yildizSekli(x, y, R, renk, parla, alfa) {
    var a = alfa == null ? 1 : alfa;
    if (a <= 0.01) return;
    ctx.globalAlpha = a;
    if (R > 3.2 || parla > 0) { var hr = R * (2.2 + parla); ctx.drawImage(hareResmi(renk), x - hr, y - hr, hr * 2, hr * 2); }
    var gv = govdeResmi(renk), b = gv.width * R / R0;
    ctx.drawImage(gv, x - b / 2, y - b / 2, b, b);
    ctx.globalAlpha = 1;
  }
  function cizgiEkran(x1, y1, x2, y2, renk, kalinlik, alfa, kesikli) {
    ctx.save(); ctx.globalAlpha = alfa; ctx.strokeStyle = renk; ctx.lineWidth = kalinlik; ctx.lineCap = 'round';
    if (kesikli) ctx.setLineDash(kesikli);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    if (kalinlik >= 1.5) { ctx.globalAlpha = alfa * 0.22; ctx.lineWidth = kalinlik * 3.2; ctx.stroke(); ctx.globalAlpha = alfa; ctx.lineWidth = kalinlik; }
    ctx.stroke();
    ctx.restore();
  }

  function yildizR(k) { return Math.max(2, kam.s * (k || 1) * 0.019); }

  // Küme resmi: 34 piksel/birim ölçekte bir kez çizilir
  function kumeResmi(i, durum, cz, kilitli, biten, alfa) {
    var anahtar = 'kume' + i;
    if (RESIM[anahtar] && RESIM[anahtar].durum === durum) return RESIM[anahtar];
    var olc = 34, pay = 0.2, b = BOLUMLER[i];
    var c = tuvalYap(Math.ceil((KUTU_EN + 2 * pay) * olc), Math.ceil((KUTU_BOY + 2 * pay) * olc));
    var eski = ctx; ctx = c.getContext('2d');
    var X = function (x) { return (x + pay) * olc; }, Y = function (y) { return (y + pay) * olc; };
    cz.forEach(function (cc) {
      var a = b.yildizlar[cc[0]], d = b.yildizlar[cc[1]];
      cizgiEkran(X(a.x), Y(a.y), X(d.x), Y(d.y), RENKLER[a.r], 1, 0.8 * alfa);
    });
    var R = Math.max(2, olc * 0.019 * 1.15);
    b.yildizlar.forEach(function (s) { yildizSekli(X(s.x), Y(s.y), R * (s.b ? 1.18 : 1), kilitli ? '#b8bfe6' : RENKLER[s.r], 0, alfa); });
    ctx = eski;
    return (RESIM[anahtar] = { c: c, durum: durum, olc: olc, pay: pay * olc });
  }

  // Haritadaki bir küme (oynanmakta olan bölüm hariç)
  function kumeCiz(i, t) {
    var k = konum[i], b = BOLUMLER[i];
    var sx0 = ekranX(k.x), sy0 = ekranY(k.y), sx1 = ekranX(k.x + KUTU_EN * k.k), sy1 = ekranY(k.y + KUTU_BOY * k.k), ks = kam.s * k.k;
    if (sx1 < -40 || sx0 > W + 40 || sy1 < -60 || sy0 > H + 60) return;
    var kilitli = i + 1 > kayit.acik, biten = !!kayit.yildiz[i], siradaki = !kilitli && !biten;
    var R = yildizR(k.k) * (mod === 'oyun' ? 1 : 1.15), alfa = kilitli ? 0.22 : biten ? 1 : 0.85;
    if (mod === 'oyun') alfa *= 0.5;
    var X = function (x) { return ekranX(k.x + x * k.k); }, Y = function (y) { return ekranY(k.y + y * k.k); };
    if (kilitli) { // sisli görünüm
      ctx.globalAlpha = 0.1; ctx.drawImage(bulutResmi('150,160,220'), X(0.5) - ks * 0.8, Y(0.75) - ks * 0.8, ks * 1.6, ks * 1.6); ctx.globalAlpha = 1;
    }
    if (siradaki && mod !== 'oyun') { // sıradaki bölüm yumuşakça nabız atar
      var n = 0.5 + 0.5 * Math.sin(t / 420);
      ctx.save(); ctx.strokeStyle = 'rgba(255,224,138,' + (0.25 + 0.35 * n).toFixed(3) + ')'; ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.ellipse(X(0.5), Y(0.75), ks * (0.62 + 0.04 * n), ks * 0.88, 0, 0, 6.283); ctx.stroke(); ctx.restore();
    }
    var cz = kayit.cizgi[i] || (kilitli ? [] : b.sabit || []);
    if (ks < 34 && mod !== 'oyun') {
      // Uzaktan bakılırken küme bir kez resme çizilir ve kopyalanır (yüzlerce yıldızı tek tek çizmek yerine)
      var durum = (kilitli ? 'k' : biten ? 'b' : 's') + cz.length, rs = kumeResmi(i, durum, cz, kilitli, biten, alfa);
      ctx.drawImage(rs.c, X(0) - rs.pay * ks / rs.olc, Y(0) - rs.pay * ks / rs.olc, rs.c.width * ks / rs.olc, rs.c.height * ks / rs.olc);
    } else {
      cz.forEach(function (c) {
        var a = b.yildizlar[c[0]], d = b.yildizlar[c[1]];
        cizgiEkran(X(a.x), Y(a.y), X(d.x), Y(d.y), RENKLER[a.r], Math.max(1, ks * 0.0065), 0.8 * alfa);
      });
      b.yildizlar.forEach(function (s, j) {
        var tit = 1 + 0.08 * Math.sin(t / 600 + j * 1.3 + i);
        yildizSekli(X(s.x), Y(s.y), R * (s.b ? 1.18 : 1) * tit, kilitli ? '#b8bfe6' : RENKLER[s.r], biten ? 0.4 : 0, alfa);
      });
    }
    // Etiket
    if (mod !== 'oyun' && ks > 40) {
      var yazi = kilitli ? '🔒' : biten ? b.ad + '  ' + '★★★'.slice(0, kayit.yildiz[i]) : 'Bölüm ' + (i + 1);
      ctx.save(); ctx.font = '600 ' + Math.round(Math.min(15, Math.max(11, ks * 0.12))) + 'px system-ui, sans-serif';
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
    var k = konum[gercekGoster.i], X = function (x) { return ekranX(k.x + x * k.k); }, Y = function (y) { return ekranY(k.y + y * k.k); };
    var cizilen = Math.min(1, gecen / 1600); // çizgiler sırayla çizilir
    g.c.forEach(function (c, n) {
      var p = Math.max(0, Math.min(1, cizilen * g.c.length - n)); if (!p) return;
      var a = g.y[c[0]], d = g.y[c[1]];
      cizgiEkran(X(a.x), Y(a.y), X(a.x + (d.x - a.x) * p), Y(a.y + (d.y - a.y) * p), '#fff4d6', 1.6, 0.85 * al);
    });
    ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = '#ffffff';
    g.y.forEach(function (p) { ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), Math.max(1.6, kam.s * k.k * 0.012), 0, 6.283); ctx.fill(); });
    ctx.restore();
  }

  // Oynanmakta olan bölüm (canlı çizgiler, hata ve ipucu gösterimi)
  function oyunCiz(t) {
    var R = yildizR(konum[bolumNo].k), ys = yerelOlcek();
    var donusenRenk = donusum && bitti ? donusum.renk : -1;
    if (donusenRenk >= 0) donusumCiz(t, Math.max(1, ys * 0.0075));
    cizgiler.forEach(function (c) {
      var a = yildizlar[c[0]], b = yildizlar[c[1]], r = a.r, p = parlama[r] ? Math.max(0, 1 - (t - parlama[r]) / 900) : 0;
      if (r === donusenRenk) return;
      var bitisP = bitti ? 0.5 + 0.5 * Math.sin((t - bitisZamani) / 260) : 0;
      var kal = Math.max(1, ys * 0.0075);
      if (sabitMi(c)) {
        // Sabit çizgi: kalın, beyaz çekirdekli, kilitli görünüm
        cizgiEkran(ekX(a.x), ekY(a.y), ekX(b.x), ekY(b.y), RENKLER[r], kal * 2.4 + bitisP, 0.55);
        cizgiEkran(ekX(a.x), ekY(a.y), ekX(b.x), ekY(b.y), '#ffffff', Math.max(1, kal * 0.7), 0.85);
        if (mod === 'oyun' && ys > 120) {
          var mx = (ekX(a.x) + ekX(b.x)) / 2, my = (ekY(a.y) + ekY(b.y)) / 2;
          ctx.save(); ctx.fillStyle = 'rgba(20,24,56,.85)'; ctx.beginPath(); ctx.arc(mx, my, 7, 0, 6.283); ctx.fill();
          ctx.strokeStyle = RENKLER[r]; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.fillRect(mx - 3, my - 1, 6, 4); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(mx, my - 1.5, 2.2, Math.PI, 0); ctx.stroke(); ctx.restore();
        }
        return;
      }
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

  // Uzak gökyüzü süsleri: Samanyolu kuşağı, bulutsular, uzak gökadalar
  // Samanyolu kuşağı, bulutsular ve gökadalar bir kez düşük çözünürlüklü tek resme çizilir; her karede yalnız kopyalanır
  var UZAY_COZ = 26; // birim başına piksel
  function uzayResmi() {
    if (RESIM.uzay) return RESIM.uzay;
    var w = Math.ceil((HARITA.x1 - HARITA.x0 + 8) * UZAY_COZ), h = Math.ceil((HARITA.y1 - HARITA.y0 + 8) * UZAY_COZ);
    var c = tuvalYap(w, h), g = c.getContext('2d');
    var X = function (x) { return (x - HARITA.x0 + 4) * UZAY_COZ; }, Y = function (y) { return (y - HARITA.y0 + 4) * UZAY_COZ; };
    var b = SUS.bant, gen = b.gen * UZAY_COZ;
    g.save(); g.translate(X(b.x), Y(b.y)); g.rotate(b.a);
    var lg = g.createLinearGradient(0, -gen, 0, gen);
    lg.addColorStop(0, 'rgba(150,160,230,0)'); lg.addColorStop(0.5, 'rgba(160,170,240,.07)'); lg.addColorStop(1, 'rgba(150,160,230,0)');
    g.fillStyle = lg; g.fillRect(-w - h, -gen, 2 * (w + h), gen * 2); g.restore();
    SUS.bulut.forEach(function (n) {
      var r = n.r * UZAY_COZ; g.globalAlpha = n.a; g.drawImage(bulutResmi(n.c), X(n.x) - r, Y(n.y) - r, r * 2, r * 2);
    });
    g.globalAlpha = 1;
    // Yıldız tozu ayrı bir resimde: yalnız uzaktan bakışta kullanılır (yakında büyütülünce bulanıklaşmasın)
    var tc = tuvalYap(w, h), tg = tc.getContext('2d'); tg.fillStyle = '#ebebff';
    SUS.toz.forEach(function (d) {
      var r = Math.max(0.5, d.r * UZAY_COZ); tg.globalAlpha = d.a * 0.6; tg.fillRect(X(d.x) - r, Y(d.y) - r, r * 2, r * 2);
    });
    RESIM.toz = tc;
    SUS.gokada.forEach(function (gk) {
      var r = Math.max(2, gk.r * UZAY_COZ);
      g.save(); g.translate(X(gk.x), Y(gk.y)); g.rotate(gk.d); g.scale(1, gk.e);
      g.drawImage(gokadaResmi(), -r * 2, -r * 2, r * 4, r * 4); g.restore();
    });
    return (RESIM.uzay = c);
  }
  function uzayCiz(t) {
    var u = uzayResmi(), sx = ekranX(HARITA.x0 - 4), sy = ekranY(HARITA.y0 - 4), o = kam.s / UZAY_COZ;
    // Yalnız ekranda görünen parçayı kopyala
    var kx0 = Math.max(0, -sx / o), ky0 = Math.max(0, -sy / o);
    var kx1 = Math.min(u.width, (W - sx) / o), ky1 = Math.min(u.height, (H - sy) / o);
    if (kx1 > kx0 && ky1 > ky0) {
      ctx.drawImage(u, kx0, ky0, kx1 - kx0, ky1 - ky0, sx + kx0 * o, sy + ky0 * o, (kx1 - kx0) * o, (ky1 - ky0) * o);
      if (kam.s < 70) ctx.drawImage(RESIM.toz, kx0, ky0, kx1 - kx0, ky1 - ky0, sx + kx0 * o, sy + ky0 * o, (kx1 - kx0) * o, (ky1 - ky0) * o);
    }
    if (kam.s < 70) return; // yakından bakınca toz tanecikleri tek tek, keskin çizilir
    ctx.fillStyle = 'rgba(235,235,255,1)';
    for (var i = 0; i < SUS.toz.length; i++) {
      var d = SUS.toz[i], x = ekranX(d.x), y = ekranY(d.y);
      if (x < -2 || x > W + 2 || y < -2 || y > H + 2) continue;
      var dr = Math.max(0.4, Math.min(1.6, d.r * kam.s));
      ctx.globalAlpha = d.a * 0.6; ctx.fillRect(x - dr, y - dr, dr * 2, dr * 2);
    }
    ctx.globalAlpha = 1;
  }

  // Bölümleri sırayla bağlayan yıldız tozu yolu: bitenler ışıltılı, ilerisi sönük
  function yolCiz(t) {
    if (mod === 'oyun') return;
    for (var i = 0; i + 1 < konum.length; i++) {
      if (i + 1 > kayit.acik + 2) break;
      var a = kumeMerkez(i), b = kumeMerkez(i + 1);
      var ka = konum[i].k * 0.85, kb = konum[i + 1].k * 0.85;
      var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
      // Yol küme kenarlarından başlasın
      var x1 = a.x + dx / L * ka, y1 = a.y + dy / L * ka * 1.2, x2 = b.x - dx / L * kb, y2 = b.y - dy / L * kb * 1.2;
      var bukum = ((i * 37) % 7 - 3) * 0.12, qx = (x1 + x2) / 2 - dy / L * bukum * L, qy = (y1 + y2) / 2 + dx / L * bukum * L;
      var biten = i + 1 < kayit.acik, siradaki = i + 1 === kayit.acik - 0 && !kayit.yildiz[i + 1];
      var al = biten ? 0.55 : i + 1 === kayit.acik ? 0.4 : 0.12;
      ctx.save();
      ctx.strokeStyle = biten ? 'rgba(255,224,150,' + al + ')' : 'rgba(200,205,255,' + al + ')';
      ctx.lineWidth = biten ? 1.6 : 1.2; ctx.setLineDash(biten ? [1.5, 6] : [1, 9]); ctx.lineCap = 'round';
      if (i + 1 === kayit.acik) ctx.lineDashOffset = -t / 60;
      ctx.beginPath(); ctx.moveTo(ekranX(x1), ekranY(y1)); ctx.quadraticCurveTo(ekranX(qx), ekranY(qy), ekranX(x2), ekranY(y2)); ctx.stroke();
      ctx.restore();
    }
  }

  function ciz(t) {
    boyutDenetle();
    kameraAdim(t);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gokCiz(t);
    uzayCiz(t);
    yolCiz(t);
    // Oynanmakta olan bölüm: oyun ekranında ya da bitişten hemen sonra haritaya dönerken canlı çizimle gösterilir
    var canli = bolum && (mod === 'oyun' || mod === 'gecis');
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
      ekran: mod, bolum: bolumNo, anim: !!anim, hata: hata, bitti: bitti, ipucu: ipucuKullandi, secili: secili,
      cizgiler: cizgiler.map(function (c) { return c.slice(); }), cozum: bolum ? bolum.cozum : null, kayit: kayit,
      muzik: M.durum(), kamera: { x: kam.x, y: kam.y, s: kam.s },
      yildizlar: yildizlar.map(function (s) { return { x: ekX(s.x), y: ekY(s.y), r: s.r }; }),
      kumeler: konum.map(function (k, i) { var m = kumeMerkez(i); return { x: ekranX(m.x), y: ekranY(m.y) }; }),
      sabit: bolum && bolum.sabit ? bolum.sabit : []
    };
  };
})();
