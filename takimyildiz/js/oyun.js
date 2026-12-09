// Takımyıldız — oyun ekranı
(function () {
  'use strict';
  var G = window.Geometri, BOLUMLER = window.YILDIZ_BOLUMLER;
  var RENKLER = ['#9fd8ff', '#ffe08a', '#ffb3d1', '#9ff0c8', '#c9b6ff', '#ffc49b', '#8ff0f0'];
  var RENK_AD = ['Buz mavisi', 'Altın', 'Pembe', 'Nane', 'Lavanta', 'Şeftali', 'Turkuaz'];
  var KAYIT = 'takimyildiz-v1';
  var DUNYA_EN = 1, DUNYA_BOY = 1.5;
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Kayıt ----------
  var kayit = { acik: 1, yildiz: {} };
  try { var k = JSON.parse(localStorage.getItem(KAYIT)); if (k && k.acik) kayit = k; } catch (e) {}
  function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (e) {} }
  function toplamYildiz() { var t = 0; for (var i in kayit.yildiz) t += kayit.yildiz[i]; return t; }

  // ---------- Ses ve müzik (js/muzik.js) ----------
  if (!kayit.ayar) kayit.ayar = { muzik: true, efekt: true };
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

  // ---------- Gökyüzü arka planı ----------
  var gok = $('gok'), gctx = gok.getContext('2d'), kucukler = [];
  function gokBoyut() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    gok.width = innerWidth * dpr; gok.height = innerHeight * dpr;
    gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    kucukler = [];
    var n = Math.round(innerWidth * innerHeight / 2600);
    for (var i = 0; i < n; i++) kucukler.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: Math.random() < 0.85 ? 0.5 + Math.random() * 0.7 : 1.2 + Math.random() * 0.6, f: Math.random() * 6.28, h: 0.6 + Math.random() * 1.8 });
  }
  function gokCiz(t) {
    var w = innerWidth, h = innerHeight;
    var gr = gctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#05081a'); gr.addColorStop(0.55, '#0c1236'); gr.addColorStop(1, '#1a1a4a');
    gctx.fillStyle = gr; gctx.fillRect(0, 0, w, h);
    // Samanyolu benzeri hafif bulutsu
    var bg = gctx.createRadialGradient(w * 0.7, h * 0.3, 0, w * 0.7, h * 0.3, w * 0.9);
    bg.addColorStop(0, 'rgba(120,110,200,.10)'); bg.addColorStop(1, 'rgba(120,110,200,0)');
    gctx.fillStyle = bg; gctx.fillRect(0, 0, w, h);
    for (var i = 0; i < kucukler.length; i++) {
      var s = kucukler[i], a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.h + s.f));
      gctx.fillStyle = 'rgba(230,235,255,' + a.toFixed(3) + ')';
      gctx.beginPath(); gctx.arc(s.x, s.y, s.r, 0, 6.283); gctx.fill();
    }
  }

  // ---------- Ekranlar ----------
  function ekranAc(ad) {
    document.querySelectorAll('.ekran').forEach(function (e) { e.classList.toggle('acik', e.id === ad); });
    if (ad === 'menu') $('menuYildiz').textContent = toplamYildiz() ? '★ ' + toplamYildiz() + ' / ' + BOLUMLER.length * 3 : '';
    if (ad === 'bolumler') izgaraKur();
    if (ad === 'oyun') boyutla();
  }
  document.querySelectorAll('[data-git]').forEach(function (b) { b.onclick = function () { ekranAc(b.dataset.git); }; });
  $('oynaDugme').onclick = function () { bolumBaslat(Math.min(kayit.acik, BOLUMLER.length) - 1); };
  $('bolumlerDugme').onclick = function () { ekranAc('bolumler'); };
  $('nasilDugme').onclick = function () { ekranAc('nasil'); };
  $('oyunGeri').onclick = function () { ekranAc('bolumler'); };

  function izgaraKur() {
    var iz = $('izgara'); iz.innerHTML = '';
    BOLUMLER.forEach(function (b, i) {
      var d = document.createElement('button'), y = kayit.yildiz[i] || 0;
      d.className = 'bolumDugme' + (i + 1 > kayit.acik ? ' kilitli' : '') + (i + 1 === kayit.acik && !y ? ' siradaki' : '');
      d.innerHTML = (i + 1 > kayit.acik ? '🔒' : (i + 1)) + '<small>' + (y ? '★★★'.slice(0, y) : '') + '</small>';
      d.title = b.ad;
      d.onclick = function () { if (i + 1 <= kayit.acik) bolumBaslat(i); };
      iz.appendChild(d);
    });
  }

  // ---------- Oyun durumu ----------
  var tuval = $('tuval'), ctx = tuval.getContext('2d');
  var bolumNo = 0, bolum = null, yildizlar = [], cizgiler = [], gecmis = [];
  var hata = 0, ipucuKullandi = false, bitti = false, tamamRenk = {};
  var olcek = 1, ox = 0, oy = 0, dpr = 1;
  var surukle = null, secili = -1, imlec = null;
  var hataGoster = null, ipucuGoster = null, parlama = {}, bitisZamani = 0;
  var giris = null; // açılış yakınlaşması: { t, sure, belirdi }

  function bolumBaslat(i) {
    bolumNo = i; bolum = BOLUMLER[i];
    yildizlar = bolum.yildizlar.map(function (s) { return { x: s.x, y: s.y, r: s.r, b: s.b }; });
    cizgiler = []; gecmis = []; hata = 0; ipucuKullandi = false; bitti = false; tamamRenk = {};
    surukle = null; secili = -1; hataGoster = null; ipucuGoster = null; parlama = {};
    // Yıldız sayısına göre uzayan açılış (yaklaşık 1,5–3 sn)
    giris = { t: performance.now(), sure: Math.min(3000, 1000 + yildizlar.length * 80), belirdi: 0 };
    $('seviyeEtiket').textContent = 'Bölüm ' + (i + 1) + ' / ' + BOLUMLER.length;
    $('bolumAd').textContent = bolum.ad;
    $('sonuc').classList.remove('acik'); $('altBar').style.display = 'flex';
    var serit = $('renkSerit'); serit.innerHTML = '';
    G.renkler(yildizlar).forEach(function (r) {
      var e = document.createElement('i'); e.style.background = RENKLER[r]; e.dataset.r = r; e.title = RENK_AD[r]; serit.appendChild(e);
    });
    sayacGuncelle();
    ekranAc('oyun');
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

  // ---------- Boyutlandırma ve koordinatlar ----------
  var sonEn = 0, sonBoy = 0;
  function boyutla() {
    var r = tuval.getBoundingClientRect();
    if (!r.width || !r.height) return;
    sonEn = r.width; sonBoy = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    tuval.width = Math.round(r.width * dpr); tuval.height = Math.round(r.height * dpr);
    var pay = 14;
    olcek = Math.min((r.width - 2 * pay) / DUNYA_EN, (r.height - 2 * pay) / DUNYA_BOY);
    ox = (r.width - olcek * DUNYA_EN) / 2; oy = (r.height - olcek * DUNYA_BOY) / 2;
  }
  window.addEventListener('resize', function () { gokBoyut(); boyutla(); });
  function ekX(x) { return ox + x * olcek; }
  function ekY(y) { return oy + y * olcek; }
  function dunya(e) {
    var r = tuval.getBoundingClientRect();
    return { x: (e.clientX - r.left - ox) / olcek, y: (e.clientY - r.top - oy) / olcek };
  }
  function yildizBul(p) {
    // Parmak ucuna göre geniş dokunma alanı: en az 30 CSS pikseli ya da 0,07 dünya birimi
    var en = -1, ed = Math.max(0.07, 30 / olcek);
    for (var i = 0; i < yildizlar.length; i++) {
      var d = Math.hypot(yildizlar[i].x - p.x, yildizlar[i].y - p.y);
      if (d < ed) { ed = d; en = i; }
    }
    return en;
  }
  function cizgiBul(p) {
    var en = -1, ed = Math.max(0.03, 16 / olcek);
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
    if (bitti || giris) return;
    var h = gecmis.pop(); if (!h) return;
    if (h.tip === 'ekle') {
      for (var k = cizgiler.length - 1; k >= 0; k--) if (cizgiler[k][0] === h.c[0] && cizgiler[k][1] === h.c[1]) { cizgiler.splice(k, 1); break; }
    } else cizgiler.splice(h.k, 0, h.c);
    secili = -1; renkKontrol(false);
  };
  $('bastan').onclick = function () { if (!bitti) bolumBaslat(bolumNo); };
  $('ipucu').onclick = function () {
    if (bitti || giris) return;
    var ayni = function (a, b) { return (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]); };
    var cozum = bolum.cozum, engelOlan = -1, sorunlu = -1;
    // 1) Çözümde olmayan ve bir çözüm çizgisini engelleyen çizgi var mı? (önce onu söyle)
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
    if (!ipucuKullandi) { ipucuKullandi = true; }
  };

  function puan() {
    var y = hata === 0 ? 3 : hata <= 2 ? 2 : 1;
    if (ipucuKullandi) y = Math.min(y, 2);
    return y;
  }

  function bolumBitti() {
    bitti = true; bitisZamani = performance.now(); secili = -1; surukle = null; M.bitti();
    var y = puan();
    kayit.yildiz[bolumNo] = Math.max(kayit.yildiz[bolumNo] || 0, y);
    kayit.acik = Math.max(kayit.acik, Math.min(bolumNo + 2, BOLUMLER.length));
    kaydet();
    setTimeout(function () {
      $('sonucYildiz').textContent = '★★★'.slice(0, y) + '☆☆☆'.slice(0, 3 - y);
      $('sonucAd').textContent = bolum.ad;
      $('sonucBilgi').textContent = bolum.bilgi;
      $('sonraki').textContent = bolumNo + 1 < BOLUMLER.length ? '›' : '✓';
      $('altBar').style.display = 'none';
      $('sonuc').classList.add('acik');
      setTimeout(boyutla, 20);
    }, 900);
  }
  $('sonraki').onclick = function () {
    if (bolumNo + 1 < BOLUMLER.length) bolumBaslat(bolumNo + 1); else ekranAc('menu');
  };

  // ---------- Dokunma ----------
  tuval.addEventListener('pointerdown', function (e) {
    if (bitti) return;
    e.preventDefault();
    if (giris) { giris = null; return; } // dokununca açılış atlanır
    boyutDenetle();
    var p = dunya(e), i = yildizBul(p);
    imlec = p;
    if (i >= 0) {
      if (secili >= 0 && secili !== i) { var s = secili; secili = -1; cizgiDene(s, i); return; }
      surukle = { bas: i, tasindi: false };
      try { tuval.setPointerCapture(e.pointerId); } catch (er) {}
      return;
    }
    secili = -1;
    var k = cizgiBul(p);
    if (k >= 0) cizgiSil(k);
  });
  tuval.addEventListener('pointermove', function (e) {
    if (!surukle) return;
    imlec = dunya(e);
    var b = yildizlar[surukle.bas];
    if (Math.hypot(imlec.x - b.x, imlec.y - b.y) > 0.05) surukle.tasindi = true;
  });
  tuval.addEventListener('pointerup', function (e) {
    if (!surukle) return;
    var p = dunya(e), i = yildizBul(p), bas = surukle.bas, tasindi = surukle.tasindi;
    surukle = null;
    if (i >= 0 && i !== bas) cizgiDene(bas, i);
    else if (!tasindi) secili = secili === bas ? -1 : bas;
  });
  tuval.addEventListener('pointercancel', function () { surukle = null; });

  // ---------- Çizim ----------
  function yildizSekli(x, y, R, renk, parla) {
    // Yumuşak hale
    var hg = ctx.createRadialGradient(x, y, 0, x, y, R * (2.6 + parla));
    hg.addColorStop(0, renk + 'aa'); hg.addColorStop(0.35, renk + '33'); hg.addColorStop(1, renk + '00');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(x, y, R * (2.6 + parla), 0, 6.283); ctx.fill();
    // Dört köşeli parıltı
    ctx.fillStyle = renk; ctx.beginPath();
    var u = R * 1.55, ic = R * 0.32;
    ctx.moveTo(x, y - u); ctx.quadraticCurveTo(x + ic, y - ic, x + u, y); ctx.quadraticCurveTo(x + ic, y + ic, x, y + u);
    ctx.quadraticCurveTo(x - ic, y + ic, x - u, y); ctx.quadraticCurveTo(x - ic, y - ic, x, y - u); ctx.fill();
    // Beyaz çekirdek
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, R * 0.42, 0, 6.283); ctx.fill();
  }

  function cizgiCiz(a, b, renk, kalinlik, alfa, kesikli) {
    ctx.save(); ctx.globalAlpha = alfa; ctx.strokeStyle = renk; ctx.lineWidth = kalinlik; ctx.lineCap = 'round';
    if (kesikli) ctx.setLineDash(kesikli);
    ctx.shadowColor = renk; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.moveTo(ekX(a.x), ekY(a.y)); ctx.lineTo(ekX(b.x), ekY(b.y)); ctx.stroke();
    ctx.restore();
  }

  // Tarayıcı çubuğu açılıp kapanınca oyun alanı değişebilir: her karede kontrol et
  function boyutDenetle() {
    var r = tuval.getBoundingClientRect();
    if (r.width && r.height && (Math.abs(r.width - sonEn) > 0.5 || Math.abs(r.height - sonBoy) > 0.5)) boyutla();
  }
  if (window.ResizeObserver) new ResizeObserver(function () { boyutla(); }).observe(tuval);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', function () { gokBoyut(); boyutla(); });

  function ciz(t) {
    if (!bolum || !$('oyun').classList.contains('acik')) return;
    boyutDenetle();
    var w = tuval.width / dpr, h = tuval.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var R = Math.max(5, olcek * 0.022);
    var gorunurluk = null;
    if (giris) {
      var gp = Math.min(1, (t - giris.t) / giris.sure);
      var yumusak = 1 - Math.pow(1 - gp, 3);
      var z = 0.3 + 0.7 * yumusak;
      ctx.translate(w / 2, h / 2); ctx.rotate((1 - yumusak) * -0.12); ctx.scale(z, z); ctx.translate(-w / 2, -h / 2);
      gorunurluk = [];
      var n = yildizlar.length;
      for (var gi = 0; gi < n; gi++) {
        var bas = (gi / n) * 0.75, gv = Math.max(0, Math.min(1, (gp - bas) / 0.18));
        gorunurluk.push(gv);
        if (gv > 0 && gi >= giris.belirdi) { giris.belirdi = gi + 1; M.yildizBelirdi(gi); }
      }
      if (gp >= 1) giris = null;
    }

    // Çizgiler
    cizgiler.forEach(function (c) {
      var a = yildizlar[c[0]], b = yildizlar[c[1]], r = a.r, p = parlama[r] ? Math.max(0, 1 - (t - parlama[r]) / 900) : 0;
      var bitisP = bitti ? 0.5 + 0.5 * Math.sin((t - bitisZamani) / 260) : 0;
      cizgiCiz(a, b, RENKLER[r], 2.6 + p * 3 + bitisP, tamamRenk[r] ? 0.95 : 0.7);
    });
    // Sürükleme çizgisi
    if (surukle && surukle.tasindi && imlec) {
      var s = yildizlar[surukle.bas];
      cizgiCiz(s, imlec, RENKLER[s.r], 2, 0.55, [6, 6]);
    }
    // İpucu
    if (ipucuGoster) {
      var ge = t - ipucuGoster.t;
      if (ge > 3200) ipucuGoster = null;
      else {
        var ia = yildizlar[ipucuGoster.c[0]], ib = yildizlar[ipucuGoster.c[1]], nab = 0.6 + 0.35 * Math.sin(ge / 140);
        if (ipucuGoster.tip === 'ciz') cizgiCiz(ia, ib, '#ffffff', 2.5, nab, [4, 7]);
        else cizgiCiz(ia, ib, '#ff6b7a', 6, nab);
      }
    }
    // Hata gösterimi
    if (hataGoster) {
      var hg = t - hataGoster.t;
      if (hg > 900) hataGoster = null;
      else {
        var yan = Math.floor(hg / 150) % 2 === 0 ? 1 : 0.25;
        cizgiCiz(yildizlar[hataGoster.c[0]], yildizlar[hataGoster.c[1]], '#ff4d5e', 3, yan);
        if (hataGoster.sebep === 'kesisme' && cizgiler[hataGoster.engel]) {
          var e = cizgiler[hataGoster.engel];
          cizgiCiz(yildizlar[e[0]], yildizlar[e[1]], '#ff4d5e', 5, yan * 0.8);
        }
        if (hataGoster.sebep === 'yildiz') {
          var ey = yildizlar[hataGoster.engel];
          ctx.save(); ctx.globalAlpha = yan; ctx.strokeStyle = '#ff4d5e'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(ekX(ey.x), ekY(ey.y), R * 2.2, 0, 6.283); ctx.stroke(); ctx.restore();
        }
      }
    }
    // Yıldızlar
    yildizlar.forEach(function (s, i) {
      var r = s.r, p = parlama[r] ? Math.max(0, 1 - (t - parlama[r]) / 900) : 0;
      var titre = 1 + 0.06 * Math.sin(t / 500 + i * 1.7);
      var boy = R * (s.b ? 1.18 : 1) * titre * (1 + p * 0.35);
      if (gorunurluk) { if (!gorunurluk[i]) return; boy *= gorunurluk[i]; ctx.globalAlpha = gorunurluk[i]; }
      if (bitti) boy *= 1 + 0.12 * Math.sin((t - bitisZamani) / 260 + i);
      yildizSekli(ekX(s.x), ekY(s.y), boy, RENKLER[r], p * 2 + (tamamRenk[r] ? 0.6 : 0));
      ctx.globalAlpha = 1;
      if (i === secili || (surukle && surukle.bas === i)) {
        ctx.save(); ctx.strokeStyle = RENKLER[r]; ctx.globalAlpha = 0.8; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ekX(s.x), ekY(s.y), R * 2.3 + Math.sin(t / 150) * 2, 0, 6.283); ctx.stroke(); ctx.restore();
      }
    });
  }

  function dongu(t) { gokCiz(t); ciz(t); requestAnimationFrame(dongu); }
  gokBoyut();
  requestAnimationFrame(dongu);

  // ---------- Test kancası ----------
  window.TakimDurum = function () {
    var r = tuval.getBoundingClientRect();
    return {
      ekran: (document.querySelector('.ekran.acik') || {}).id, bolum: bolumNo, giris: !!giris, muzik: M.durum(), hata: hata, bitti: bitti, ipucu: ipucuKullandi,
      cizgiler: cizgiler.map(function (c) { return c.slice(); }), cozum: bolum ? bolum.cozum : null, kayit: kayit,
      yildizlar: yildizlar.map(function (s) { return { x: r.left + ekX(s.x), y: r.top + ekY(s.y), r: s.r }; })
    };
  };
})();
