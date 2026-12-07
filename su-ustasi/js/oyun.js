(function () {
  'use strict';
  var M = window.SuMotor;
  var BOLUMLER = window.SU_BOLUMLER;
  var KAYIT = 'su-ustasi-v1';
  var DEPO_G = 1.2, DEPO_Y = 1.8;          // depo genişliği / yüksekliği (dünya birimi)
  var HIZ = 2.8;                            // suyun borudaki hızı (birim/sn)
  var DOLUM = 3.2;                          // depo dolum hızı (su birimi/sn)
  var HARFLER = 'ABCDEFGH';
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Kayıt ----------
  function kayitOku() {
    try { var k = JSON.parse(localStorage.getItem(KAYIT)); if (k && typeof k.acik === 'number') { k.yildiz = k.yildiz || {}; return k; } } catch (e) {}
    return { acik: 0, yildiz: {}, son: 0 };
  }
  function kayitYaz() { try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (e) {} }
  var kayit = kayitOku();
  function toplamYildiz() { var t = 0; for (var k in kayit.yildiz) t += kayit.yildiz[k]; return t; }

  // ---------- Ekranlar ----------
  function ekran(id) {
    ['menu', 'secim', 'oyun'].forEach(function (e) { $(e).classList.toggle('acik', e === id); });
    if (id === 'menu') $('menuYildiz').textContent = toplamYildiz() ? '★ ' + toplamYildiz() + ' / ' + BOLUMLER.length * 3 : '';
    if (id === 'secim') izgaraKur();
    if (id === 'oyun') boyutla();
  }
  function perde(id, ac) { $(id).classList.toggle('acik', ac); }

  function izgaraKur() {
    var iz = $('izgara'); iz.innerHTML = '';
    $('toplamYildiz').textContent = '★ ' + toplamYildiz();
    BOLUMLER.forEach(function (b, i) {
      var d = document.createElement('button');
      var kilitli = i > kayit.acik, y = kayit.yildiz[i] || 0;
      d.className = 'bolumDugme' + (kilitli ? ' kilitli' : '') + (i === kayit.acik && !y ? ' siradaki' : '');
      d.innerHTML = (kilitli ? '🔒' : (i + 1)) + '<small>' + (y ? '★'.repeat(y) : '') + '</small>';
      d.onclick = function () { if (!kilitli) { sesBaslat(); bolumYukle(i); ekran('oyun'); } };
      iz.appendChild(d);
    });
  }

  var mesajZ = null;
  function mesaj(metin, hata, sure) {
    var el = $('mesaj'); el.textContent = metin; el.classList.toggle('hata', !!hata); el.classList.add('acik');
    clearTimeout(mesajZ); mesajZ = setTimeout(function () { el.classList.remove('acik'); }, sure || 2600);
  }

  // ---------- Oyun durumu ----------
  var no, bolum, serbest, serbestNo, dizilim, gecmis, hamle, hata, ipucuKullandi, secili, faz;
  // faz: 'duzen' (vana diziliyor), 'akis' (su akıyor), 'sonuc' (bitti), 'bosalt' (başarısız, su boşalıyor)
  var akisVeri = null, takas = null, vurgu = null, sarsilan = {};

  function bolumYukle(n) {
    no = Math.max(0, Math.min(n, BOLUMLER.length - 1));
    bolum = BOLUMLER[no];
    serbest = []; serbestNo = {};
    bolum.yuvalar.forEach(function (y, i) { if (!y.kilit) { serbestNo[i] = serbest.length; serbest.push(i); } });
    dizilim = bolum.baslangic.slice();
    bolum.dugumler.forEach(function (d) { if (d.y0 === undefined) d.y0 = d.y; });
    gecmis = []; hamle = 0; hata = 0; ipucuKullandi = false; secili = -1; faz = 'duzen';
    akisVeri = null; takas = null; vurgu = null; sarsilan = {};
    kayit.son = no; kayitYaz();
    $('seviyeEtiket').textContent = 'Bölüm ' + (no + 1) + ' / ' + BOLUMLER.length;
    $('bolumAd').textContent = bolum.ad;
    $('par').textContent = bolum.par;
    $('oyunAlt').classList.remove('bitti');
    gorevYaz();
    durumYaz();
    geometri();
    boyutla();
    if (no === 0 && !kayit.nasilGoruldu) { kayit.nasilGoruldu = true; kayitYaz(); perde('nasilPerde', true); }
  }

  function depolar() {
    return bolum.dugumler.map(function (d, i) { return i; }).filter(function (i) { return bolum.dugumler[i].tip === 'depo'; })
      .sort(function (a, b) { return bolum.dugumler[a].sira - bolum.dugumler[b].sira; });
  }
  function gorevYaz() {
    var dolu = [], bos = [];
    depolar().forEach(function (i, k) {
      var d = bolum.dugumler[i], ad = HARFLER[k];
      if (d.hedef > 0) dolu.push('<b>' + ad + '</b> = ' + d.hedef + (d.hedef === d.kap ? ' (dolu)' : ' / ' + d.kap)); else bos.push(ad);
    });
    $('gorev').innerHTML = '💧 Kaynak <b>' + bolum.su + '</b> birim su verir. Hedef: ' + dolu.join(', ') +
      (bos.length ? '. Boş kalacak: <span style="color:#ff8a8d;font-weight:700">' + bos.join(', ') + '</span>' : '');
  }
  function durumYaz() {
    $('hamle').textContent = hamle;
    $('geriAl').disabled = !gecmis.length || faz !== 'duzen';
    $('ipucu').disabled = faz !== 'duzen';
    $('sifirla').disabled = faz === 'akis';
    var ana = $('anaVana');
    ana.disabled = faz === 'akis' || faz === 'bosalt';
    ana.classList.toggle('calisiyor', faz === 'akis');
    ana.innerHTML = faz === 'akis' ? '<span class="ikon">💧</span>Su akıyor…' : '<span class="ikon">🔴</span>Ana Vanayı Aç';
  }
  function vanaAcik(y) { var v = bolum.yuvalar[y]; return v.kilit ? !!v.acik : !!dizilim[serbestNo[y]]; }

  // ---------- Geometri ----------
  var yollar = [], vanaYeri = [];   // kenar başına nokta listesi; yuva başına {x, y, dik}
  function geometri() {
    yollar = []; vanaYeri = [];
    bolum.kenarlar.forEach(function (e, i) {
      var A = bolum.dugumler[e.a], B = bolum.dugumler[e.b], p;
      if (e.tasma) {
        var yy = A.y + 0.24;
        p = [[A.x + DEPO_G / 2, yy], [B.x - DEPO_G / 2, yy]];
      } else {
        var ax = A.x, ay = A.tip === 'kaynak' ? A.y + 0.42 : A.y, bx = B.x, by = B.y;
        if (Math.abs(ax - bx) < 0.01) p = [[ax, ay], [bx, by]];
        else { var orta = ay + 0.45; p = [[ax, ay], [ax, orta], [bx, orta], [bx, by]]; }
      }
      var L = 0; for (var k = 1; k < p.length; k++) L += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]);
      yollar[i] = { p: p, L: L };
      if (e.yuva !== null && e.yuva !== undefined) {
        var s0 = p[p.length - 2], s1 = p[p.length - 1];
        var t = e.tasma ? 0.5 : (p.length === 2 ? 0.55 : 0.5);
        vanaYeri[e.yuva] = { x: s0[0] + (s1[0] - s0[0]) * t, y: s0[1] + (s1[1] - s0[1]) * t, dik: Math.abs(s1[0] - s0[0]) < 0.01 };
      }
    });
  }

  // ---------- Ölçek ----------
  var tuval = $('tuval'), ctx = tuval.getContext('2d');
  var olcek = 40, ox = 0, oy = 0, dpr = 1, W = 300, H = 400;
  function boyutla() {
    dpr = window.devicePixelRatio || 1;
    W = tuval.clientWidth; H = tuval.clientHeight;
    tuval.width = Math.round(W * dpr); tuval.height = Math.round(H * dpr);
    if (!bolum) return;
    // Boru ağacını ekranın oranına göre dikeyde esnet (depolar aynı boyda kalır)
    var gx0 = Infinity, gx1 = -Infinity, gy0 = Infinity, gy1 = -Infinity;
    bolum.dugumler.forEach(function (d) { gx0 = Math.min(gx0, d.x); gx1 = Math.max(gx1, d.x); gy0 = Math.min(gy0, d.y0); gy1 = Math.max(gy1, d.y0); });
    var cw = gx1 - gx0 + DEPO_G + 0.4, ek = DEPO_Y + 1.6, aralik = gy1 - gy0;
    var ky = Math.max(1, Math.min(1.8, ((H - 12) / (W - 16) * cw - ek) / aralik));
    bolum.dugumler.forEach(function (d) { d.y = d.y0 * ky; });
    geometri();
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    bolum.dugumler.forEach(function (d) {
      var gx = d.tip === 'depo' ? DEPO_G / 2 + 0.1 : 0.5, alt = d.tip === 'depo' ? DEPO_Y + 0.75 : 0.5, ust = d.tip === 'kaynak' ? 0.75 : 0.2;
      x0 = Math.min(x0, d.x - gx); x1 = Math.max(x1, d.x + gx); y0 = Math.min(y0, d.y - ust); y1 = Math.max(y1, d.y + alt);
    });
    olcek = Math.min((W - 16) / (x1 - x0), (H - 12) / (y1 - y0), 92);
    ox = W / 2 - (x0 + x1) / 2 * olcek; oy = H / 2 - (y0 + y1) / 2 * olcek;
  }
  window.addEventListener('resize', function () { if ($('oyun').classList.contains('acik')) boyutla(); });
  function X(x) { return ox + x * olcek; }
  function Y(y) { return oy + y * olcek; }

  // ---------- Çizim ----------
  function boruYolu(p) { ctx.beginPath(); ctx.moveTo(X(p[0][0]), Y(p[0][1])); for (var k = 1; k < p.length; k++) ctx.lineTo(X(p[k][0]), Y(p[k][1])); }
  function boruCiz(i) {
    var p = yollar[i].p, w = Math.max(7, olcek * 0.17);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    boruYolu(p); ctx.strokeStyle = '#0d1f25'; ctx.lineWidth = w + 4; ctx.stroke();
    boruYolu(p); ctx.strokeStyle = '#5e7680'; ctx.lineWidth = w; ctx.stroke();
    boruYolu(p); ctx.strokeStyle = '#8ea6af'; ctx.lineWidth = w * 0.55; ctx.stroke();
    boruYolu(p); ctx.strokeStyle = 'rgba(230,245,250,.55)'; ctx.lineWidth = w * 0.16; ctx.stroke();
    // köşe flanşları
    for (var k = 1; k < p.length - 1; k++) {
      ctx.beginPath(); ctx.arc(X(p[k][0]), Y(p[k][1]), w * 0.72, 0, Math.PI * 2);
      ctx.fillStyle = '#6f8891'; ctx.fill(); ctx.strokeStyle = '#0d1f25'; ctx.lineWidth = 2; ctx.stroke();
    }
  }
  // Boruda suyu 0..oran kadar çiz
  function boruSuyu(i, oran, simdi) {
    if (oran <= 0) return;
    var y = yollar[i], hedefL = y.L * oran, p = y.p, w = Math.max(7, olcek * 0.17);
    var nokta = [[p[0][0], p[0][1]]], kalan = hedefL;
    for (var k = 1; k < p.length && kalan > 0; k++) {
      var dx = p[k][0] - p[k - 1][0], dy = p[k][1] - p[k - 1][1], l = Math.hypot(dx, dy);
      if (l <= kalan) { nokta.push([p[k][0], p[k][1]]); kalan -= l; }
      else { nokta.push([p[k - 1][0] + dx * kalan / l, p[k - 1][1] + dy * kalan / l]); kalan = 0; }
    }
    ctx.save();
    ctx.shadowColor = '#3cc8ff'; ctx.shadowBlur = 12;
    boruYolu(nokta); ctx.strokeStyle = '#1a9ad6'; ctx.lineWidth = w * 0.6; ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.setLineDash([w * 0.5, w * 0.9]); ctx.lineDashOffset = -simdi / 22;
    boruYolu(nokta); ctx.strokeStyle = 'rgba(200,245,255,.85)'; ctx.lineWidth = w * 0.22; ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function dugumCiz(d) {
    if (d.tip === 'kavsak') {
      var r = Math.max(8, olcek * 0.2);
      ctx.beginPath(); ctx.arc(X(d.x), Y(d.y), r, 0, Math.PI * 2);
      var g = ctx.createRadialGradient(X(d.x) - r * 0.3, Y(d.y) - r * 0.3, 1, X(d.x), Y(d.y), r);
      g.addColorStop(0, '#d5e4e9'); g.addColorStop(1, '#55707a');
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#0d1f25'; ctx.lineWidth = 2; ctx.stroke();
    }
  }

  function kaynakCiz(d, simdi) {
    var x = X(d.x), y = Y(d.y), r = Math.max(18, olcek * 0.42);
    // kaynak gövdesi
    ctx.fillStyle = '#2b4650'; ctx.strokeStyle = '#0d1f25'; ctx.lineWidth = 2;
    yuvarlak(x - r * 1.3, y - r * 0.55, r * 2.6, r * 1.1, r * 0.3); ctx.fill(); ctx.stroke();
    // ana vana çarkı
    var acik = faz === 'akis' || faz === 'sonuc' || faz === 'bosalt';
    var donus = acik ? Math.min(1, (simdi - (akisVeri ? akisVeri.baslangic : simdi)) / 450) * Math.PI * 1.5 : 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(donus);
    ctx.strokeStyle = acik ? '#39d98a' : '#ff5a5f'; ctx.lineWidth = Math.max(4, r * 0.18);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.stroke();
    for (var k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(k * Math.PI / 2) * r * 0.72, Math.sin(k * Math.PI / 2) * r * 0.72); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2); ctx.fillStyle = '#e8f6fa'; ctx.fill();
    ctx.restore();
    if (faz === 'duzen') {
      var n = 0.5 + 0.5 * Math.sin(simdi / 300);
      ctx.beginPath(); ctx.arc(x, y, r * (0.95 + n * 0.12), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,90,95,' + (0.25 + n * 0.35) + ')'; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.fillStyle = '#cfe9f1'; ctx.font = '700 ' + Math.max(10, r * 0.42) + 'px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('ANA VANA · ' + bolum.su, x, y - r * 0.85);
  }
  function yuvarlak(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function depoCiz(i, k, simdi) {
    var d = bolum.dugumler[i];
    var x = X(d.x - DEPO_G / 2), y = Y(d.y), w = DEPO_G * olcek, h = DEPO_Y * olcek;
    var seviye = akisVeri ? depoSeviye(i, simdi) : 0;
    var kirmizi = akisVeri && akisVeri.sonuc && !akisVeri.sonuc.basari && akisVeri.sonuc.depo === i && (faz === 'hata' || faz === 'bosalt');
    // gövde (cam)
    yuvarlak(x, y, w, h, w * 0.12);
    ctx.fillStyle = 'rgba(160,220,240,.07)'; ctx.fill();
    // su
    if (seviye > 0) {
      var sh = h * seviye / d.kap, sy = y + h - sh;
      ctx.save(); yuvarlak(x + 3, y + 3, w - 6, h - 6, w * 0.1); ctx.clip();
      var g = ctx.createLinearGradient(0, sy, 0, y + h);
      g.addColorStop(0, '#5fd6ff'); g.addColorStop(1, '#0b6ea3');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x, y + h);
      for (var px = 0; px <= w; px += 3) ctx.lineTo(x + px, sy + Math.sin(px / w * Math.PI * 3 + simdi / 260) * Math.min(3, sh * 0.15));
      ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x + w * 0.14, sy + 4, w * 0.08, Math.max(0, sh - 8));
      ctx.restore();
    }
    // ölçek çizgileri
    ctx.strokeStyle = 'rgba(200,235,245,.25)'; ctx.lineWidth = 1;
    for (var s = 1; s < d.kap; s++) { var ly = y + h - h * s / d.kap; ctx.beginPath(); ctx.moveTo(x + w - w * 0.22, ly); ctx.lineTo(x + w - 3, ly); ctx.stroke(); }
    // hedef çizgisi
    if (d.hedef > 0) {
      var hy = y + h - h * d.hedef / d.kap;
      ctx.setLineDash([5, 4]); ctx.strokeStyle = '#ffc94a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x - 4, hy); ctx.lineTo(x + w + 4, hy); ctx.stroke(); ctx.setLineDash([]);
    }
    // metal çerçeve
    yuvarlak(x, y, w, h, w * 0.12);
    ctx.strokeStyle = kirmizi ? (Math.sin(simdi / 90) > 0 ? '#ff5a5f' : '#ffb0b2') : '#9fb4bd';
    ctx.lineWidth = kirmizi ? 4 : 3; ctx.stroke();
    ctx.fillStyle = '#6f8891'; ctx.fillRect(x - 3, y - 4, w + 6, 6);
    // etiket
    var fs = Math.max(11, olcek * 0.3);
    ctx.textAlign = 'center'; ctx.font = '800 ' + fs + 'px system-ui';
    ctx.fillStyle = '#e8f6fa'; ctx.fillText(HARFLER[k], x + w / 2, y + h + fs * 1.1);
    ctx.font = '700 ' + (fs * 0.85) + 'px system-ui';
    if (d.hedef > 0) { ctx.fillStyle = '#ffc94a'; ctx.fillText(d.hedef + (d.hedef === d.kap ? ' dolu' : '/' + d.kap), x + w / 2, y + h + fs * 2.1); }
    else { ctx.fillStyle = '#ff8a8d'; ctx.fillText('✕ boş', x + w / 2, y + h + fs * 2.1); }
  }

  function vanaCiz(y, simdi) {
    var v = vanaYeri[y]; if (!v) return;
    var x = X(v.x), yy = Y(v.y);
    // takas animasyonu
    if (takas && (takas.a === y || takas.b === y)) {
      var t = Math.min(1, (simdi - takas.zaman) / 260), e = t * t * (3 - 2 * t);
      var diger = vanaYeri[takas.a === y ? takas.b : takas.a];
      x = X(v.x + (diger.x - v.x) * (1 - e)); yy = Y(v.y + (diger.y - v.y) * (1 - e)) - Math.sin(e * Math.PI) * olcek * 0.6;
    }
    var r = Math.max(11, olcek * 0.24), acik = vanaAcik(y), kilit = bolum.yuvalar[y].kilit;
    if (sarsilan[y] && simdi - sarsilan[y] < 350) x += Math.sin((simdi - sarsilan[y]) / 22) * 4;
    // seçim / ipucu halkası
    if (secili === y) {
      ctx.beginPath(); ctx.arc(x, yy, r * 1.55, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffc94a'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = 'rgba(255,201,74,.15)'; ctx.fill();
    }
    if (vurgu && (vurgu.a === y || vurgu.b === y) && simdi - vurgu.zaman < 3000) {
      var n = 0.5 + 0.5 * Math.sin((simdi - vurgu.zaman) / 120);
      ctx.beginPath(); ctx.arc(x, yy, r * (1.5 + n * 0.35), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(80,200,255,' + (0.5 + n * 0.5) + ')'; ctx.lineWidth = 3.5; ctx.stroke();
    }
    // gövde
    var g = ctx.createRadialGradient(x - r * 0.35, yy - r * 0.35, 1, x, yy, r);
    g.addColorStop(0, kilit ? '#c7b98d' : '#e3eef2'); g.addColorStop(1, kilit ? '#6b5e3a' : '#506a74');
    ctx.beginPath(); ctx.arc(x, yy, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#0d1f25'; ctx.lineWidth = 2; ctx.stroke();
    // iç renk
    ctx.beginPath(); ctx.arc(x, yy, r * 0.62, 0, Math.PI * 2);
    ctx.fillStyle = acik ? '#39d98a' : '#ff5a5f'; ctx.fill();
    // kol: açıkken boru yönünde, kapalıyken dik
    var boruDik = v.dik, kolDik = acik ? boruDik : !boruDik;
    ctx.save(); ctx.translate(x, yy); if (!kolDik) ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#f2f8fa'; ctx.strokeStyle = '#0d1f25'; ctx.lineWidth = 1.5;
    yuvarlak(-r * 0.2, -r * 1.25, r * 0.4, r * 2.5, r * 0.18); ctx.fill(); ctx.stroke();
    ctx.restore();
    if (kilit) {
      var s = r * 0.55;
      ctx.fillStyle = '#ffc94a'; ctx.strokeStyle = '#3a2c07'; ctx.lineWidth = 1.5;
      yuvarlak(x + r * 0.5, yy - r * 1.25, s * 1.2, s, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + r * 0.5 + s * 0.6, yy - r * 1.25, s * 0.38, Math.PI, 0); ctx.strokeStyle = '#ffc94a'; ctx.lineWidth = 2.5; ctx.stroke();
    }
  }

  // Taşan depodan dökülen damlalar
  function dokulme(i, simdi) {
    var d = bolum.dugumler[i], bas = akisVeri.tasma[i];
    if (bas === undefined || simdi / 1000 < bas + akisVeri.baslangic / 1000) return;
    var t = simdi / 1000 - akisVeri.baslangic / 1000 - bas;
    for (var k = 0; k < 14; k++) {
      var faz2 = ((t * 1.6 + k / 14) % 1), taraf = k % 2 ? 1 : -1;
      var px = d.x + taraf * (DEPO_G / 2 + faz2 * 0.35), py = d.y - 0.05 + faz2 * faz2 * 2.2;
      ctx.beginPath(); ctx.arc(X(px), Y(py), Math.max(2, olcek * 0.05) * (1 - faz2 * 0.5), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(95,214,255,' + (1 - faz2) + ')'; ctx.fill();
    }
  }

  function ciz(simdi) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!bolum || !$('oyun').classList.contains('acik')) return;
    var t = akisVeri ? (simdi - akisVeri.baslangic) / 1000 : 0;
    bolum.kenarlar.forEach(function (e, i) { boruCiz(i); });
    if (akisVeri) bolum.kenarlar.forEach(function (e, i) {
      var z = akisVeri.kenar[i]; if (!z) return;
      var oran = faz === 'bosalt' ? Math.max(0, 1 - (simdi - akisVeri.bosaltZaman) / 600) : Math.max(0, Math.min(1, (t - z.bas) / (z.bit - z.bas)));
      boruSuyu(i, oran, simdi);
    });
    bolum.dugumler.forEach(dugumCiz);
    depolar().forEach(function (i, k) { depoCiz(i, k, simdi); });
    if (akisVeri && faz !== 'duzen') Object.keys(akisVeri.tasma).forEach(function (i) { dokulme(+i, simdi); });
    bolum.yuvalar.forEach(function (_, y) { vanaCiz(y, simdi); });
    var kaynak = bolum.dugumler.filter(function (d) { return d.tip === 'kaynak'; })[0];
    kaynakCiz(kaynak, simdi);
    if (faz === 'akis' && akisVeri && t > akisVeri.bitis) akisBitti();
    if (takas && simdi - takas.zaman > 260) takas = null;
  }
  function dongu(simdi) { ciz(simdi); requestAnimationFrame(dongu); }

  // ---------- Akış zamanlaması ----------
  function zamanla(s) {
    var z = { kenar: {}, depo: {}, tasma: {}, bitis: 0 };
    function cikislar(n) { return M.cikislar(bolum, n).filter(function (i) { return !bolum.kenarlar[i].tasma && s.kenarSu[i] > 0; }); }
    function ilerle(n, t) {
      cikislar(n).forEach(function (i) {
        var bit = t + yollar[i].L / HIZ;
        z.kenar[i] = { bas: t, bit: bit };
        var b = bolum.kenarlar[i].b;
        if (bolum.dugumler[b].tip === 'depo') z.depo[b] = Math.min(z.depo[b] === undefined ? Infinity : z.depo[b], bit);
        else ilerle(b, bit);
        z.bitis = Math.max(z.bitis, bit);
      });
      if (s.tikanan[n]) z.bitis = Math.max(z.bitis, t + 0.4);
    }
    var kaynak = bolum.dugumler.findIndex(function (d) { return d.tip === 'kaynak'; });
    ilerle(kaynak, 0.45);
    // depolar soldan sağa: taşma borusu suyu bir sonrakine taşır
    depolar().forEach(function (i) {
      if (z.depo[i] === undefined) return;
      var d = bolum.dugumler[i], gelen = s.seviye[i] + (s.tasan[i] || 0);
      M.cikislar(bolum, i).forEach(function (k) { if (bolum.kenarlar[k].tasma && s.kenarSu[k]) gelen += s.kenarSu[k]; });
      var dolmaBitis = z.depo[i] + Math.min(gelen, d.kap) / DOLUM;
      z.bitis = Math.max(z.bitis, z.depo[i] + s.seviye[i] / DOLUM);
      M.cikislar(bolum, i).forEach(function (k) {
        if (!bolum.kenarlar[k].tasma || !s.kenarSu[k]) return;
        var bit = dolmaBitis + yollar[k].L / HIZ, b = bolum.kenarlar[k].b;
        z.kenar[k] = { bas: dolmaBitis, bit: bit };
        z.depo[b] = Math.min(z.depo[b] === undefined ? Infinity : z.depo[b], bit);
        z.bitis = Math.max(z.bitis, bit);
      });
      if (s.tasan[i]) { z.tasma[i] = dolmaBitis; z.bitis = Math.max(z.bitis, dolmaBitis + 1.3); }
    });
    // taşmadan su alan depoların bitişini yeniden hesapla
    depolar().forEach(function (i) { if (z.depo[i] !== undefined) z.bitis = Math.max(z.bitis, z.depo[i] + s.seviye[i] / DOLUM); });
    z.bitis += 0.45;
    return z;
  }
  function depoSeviye(i, simdi) {
    var s = akisVeri.sonucAkis, d = bolum.dugumler[i], son = s.seviye[i];
    if (faz === 'bosalt') return son * Math.max(0, 1 - (simdi - akisVeri.bosaltZaman) / 600);
    var bas = akisVeri.depo[i]; if (bas === undefined) return 0;
    var t = (simdi - akisVeri.baslangic) / 1000;
    return Math.max(0, Math.min(son, d.kap, (t - bas) * DOLUM));
  }

  // ---------- Ses ----------
  var ses = null, akisSesi = null;
  function sesBaslat() {
    if (!ses) { try { ses = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
    if (ses && ses.state === 'suspended') ses.resume();
  }
  function nota(f, bas, sure, guc, tip) {
    if (!ses) return;
    var o = ses.createOscillator(), g = ses.createGain();
    o.type = tip || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0, ses.currentTime + bas);
    g.gain.linearRampToValueAtTime(guc, ses.currentTime + bas + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, ses.currentTime + bas + sure);
    o.connect(g); g.connect(ses.destination);
    o.start(ses.currentTime + bas); o.stop(ses.currentTime + bas + sure + 0.05);
  }
  function metalSesi(gec) { nota(880, gec || 0, 0.08, 0.12, 'square'); nota(1320, (gec || 0) + 0.02, 0.12, 0.05, 'triangle'); }
  function suSesiBaslat() {
    if (!ses) return;
    var uz = ses.sampleRate * 2, buf = ses.createBuffer(1, uz, ses.sampleRate), v = buf.getChannelData(0);
    for (var i = 0; i < uz; i++) v[i] = Math.random() * 2 - 1;
    var kaynak = ses.createBufferSource(); kaynak.buffer = buf; kaynak.loop = true;
    var filtre = ses.createBiquadFilter(); filtre.type = 'lowpass'; filtre.frequency.value = 700;
    var g = ses.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(0.11, ses.currentTime + 0.3);
    kaynak.connect(filtre); filtre.connect(g); g.connect(ses.destination); kaynak.start();
    akisSesi = { kaynak: kaynak, g: g };
  }
  function suSesiDurdur() {
    if (!akisSesi || !ses) return;
    var a = akisSesi; akisSesi = null;
    a.g.gain.linearRampToValueAtTime(0, ses.currentTime + 0.4);
    setTimeout(function () { try { a.kaynak.stop(); } catch (e) {} }, 500);
  }
  function basariSesi() { [523, 659, 784, 1047, 1319].forEach(function (f, i) { nota(f, i * 0.1, 0.7, 0.13); nota(f * 1.5, i * 0.1 + 0.04, 0.5, 0.04); }); }
  function hataSesi() { nota(196, 0, 0.3, 0.2, 'sawtooth'); nota(147, 0.18, 0.4, 0.18, 'sawtooth'); }
  function titret(ms) { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

  // ---------- Etkileşim ----------
  tuval.addEventListener('pointerdown', function (ev) {
    sesBaslat();
    if (faz !== 'duzen' || takas) return;
    var r = tuval.getBoundingClientRect(), px = ev.clientX - r.left, py = ev.clientY - r.top;
    // Ana vana çarkı
    var kaynak = bolum.dugumler.filter(function (d) { return d.tip === 'kaynak'; })[0];
    if (Math.hypot(px - X(kaynak.x), py - Y(kaynak.y)) < Math.max(26, olcek * 0.5)) { anaVanaAc(); return; }
    var en = -1, enD = Infinity, esik = Math.max(22, olcek * 0.42);
    vanaYeri.forEach(function (v, y) { var d = Math.hypot(px - X(v.x), py - Y(v.y)); if (d < esik && d < enD) { en = y; enD = d; } });
    if (en < 0) { if (secili >= 0) { secili = -1; } return; }
    if (bolum.yuvalar[en].kilit) { sarsilan[en] = performance.now(); mesaj('Bu vana kilitli, yeri değiştirilemez.'); titret(25); nota(160, 0, 0.12, 0.15, 'triangle'); return; }
    if (secili < 0) { secili = en; metalSesi(); titret(8); return; }
    if (secili === en) { secili = -1; return; }
    if (vanaAcik(secili) === vanaAcik(en)) { secili = en; metalSesi(); mesaj('İkisi de ' + (vanaAcik(en) ? 'açık' : 'kapalı') + '. Farklı durumdaki iki vanayı seç.'); return; }
    yerDegistir(secili, en, true);
  });

  function yerDegistir(a, b, kaydet) {
    if (kaydet) gecmis.push(dizilim.slice());
    var ia = serbestNo[a], ib = serbestNo[b], t = dizilim[ia]; dizilim[ia] = dizilim[ib]; dizilim[ib] = t;
    takas = { a: a, b: b, zaman: performance.now() };
    secili = -1; hamle++; vurgu = null;
    metalSesi(); metalSesi(0.15); titret(15);
    durumYaz();
  }

  function anaVanaAc() {
    if (faz !== 'duzen') return;
    sesBaslat();
    secili = -1; vurgu = null;
    var s = M.akis(bolum, dizilim);
    akisVeri = zamanla(s);
    akisVeri.sonucAkis = s;
    akisVeri.sonuc = M.degerlendir(bolum, s);
    akisVeri.baslangic = performance.now();
    faz = 'akis'; durumYaz();
    metalSesi(); suSesiBaslat(); titret(20);
  }

  function akisBitti() {
    suSesiDurdur();
    var sonuc = akisVeri.sonuc;
    if (sonuc.basari) {
      faz = 'sonuc'; durumYaz();
      var yildiz = hamle <= bolum.par && hata === 0 ? 3 : hamle <= bolum.par + 2 && hata <= 1 ? 2 : 1;
      if (ipucuKullandi) yildiz = Math.min(yildiz, 2);
      kayit.yildiz[no] = Math.max(kayit.yildiz[no] || 0, yildiz);
      kayit.acik = Math.max(kayit.acik, Math.min(no + 1, BOLUMLER.length - 1));
      kayitYaz();
      basariSesi(); titret(60);
      var y = ''; for (var j = 0; j < 3; j++) y += j < yildiz ? '★' : '<span class="bos">★</span>';
      $('yildizlar').innerHTML = y;
      $('sonucMetin').textContent = (no === BOLUMLER.length - 1 ? 'Tebrikler, Su Ustası oldun! ' : '') + (yildiz === 3 ? 'Kusursuz! ' + hamle + ' hamle' :
        hamle + ' hamle (en az ' + bolum.par + ')' + (hata ? ', ' + hata + ' başarısız deneme' : '') + (ipucuKullandi ? ', ipucu' : ''));
      $('sonraki').style.display = no < BOLUMLER.length - 1 ? '' : 'none';
      $('oyunAlt').classList.add('bitti');
      return;
    }
    // Başarısız: sebebi söyle, suyu boşalt, düzene dön
    hata++;
    var harf = sonuc.depo !== undefined ? HARFLER[depolar().indexOf(sonuc.depo)] : '';
    var metin = { yanlis: harf + ' deposuna su girdi! O depo boş kalmalıydı.', tasti: harf + ' deposu taştı!',
      eksik: harf + ' deposu hedefe ulaşmadı.', fazla: harf + ' deposuna fazla su geldi.' }[sonuc.sebep] || 'Olmadı.';
    hataSesi(); titret([60, 40, 60]);
    mesaj(metin + ' Vanaları yeniden dene.', true, 3200);
    faz = 'hata'; durumYaz();
    setTimeout(function () {
      faz = 'bosalt'; akisVeri.bosaltZaman = performance.now(); durumYaz();
      setTimeout(function () { faz = 'duzen'; akisVeri = null; durumYaz(); }, 650);
    }, 1500);
  }

  // ---------- Butonlar ----------
  $('anaVana').onclick = anaVanaAc;
  $('geriAl').onclick = function () {
    if (faz !== 'duzen' || !gecmis.length) return;
    var onceki = gecmis.pop(), fark = [];
    for (var k = 0; k < dizilim.length; k++) if (onceki[k] !== dizilim[k]) fark.push(serbest[k]);
    dizilim = onceki; hamle = Math.max(0, hamle - 1); secili = -1;
    if (fark.length === 2) takas = { a: fark[0], b: fark[1], zaman: performance.now() };
    metalSesi(); durumYaz();
  };
  $('ipucu').onclick = function () {
    if (faz !== 'duzen') return;
    sesBaslat();
    var ip = M.ipucu(bolum, dizilim);
    if (!ip) { mesaj('Vanalar doğru dizildi. Ana Vanayı aç!'); return; }
    ipucuKullandi = true; secili = -1;
    vurgu = { a: serbest[ip.a], b: serbest[ip.b], zaman: performance.now() };
    mesaj('Parlayan iki vananın yerini değiştir. (İpucu en çok 2 yıldız verir)');
  };
  $('sifirla').onclick = function () { suSesiDurdur(); bolumYukle(no); };
  $('tekrar').onclick = function () { bolumYukle(no); };
  $('sonraki').onclick = function () { sesBaslat(); bolumYukle(no + 1); };
  $('oyunGeri').onclick = function () { suSesiDurdur(); ekran('secim'); };
  $('secimGeri').onclick = function () { ekran('menu'); };
  $('oyna').onclick = function () { sesBaslat(); bolumYukle(Math.min(kayit.son || 0, kayit.acik)); ekran('oyun'); };
  $('menuBolumler').onclick = function () { ekran('secim'); };
  $('menuNasil').onclick = function () { perde('nasilPerde', true); };
  $('nasilKapat').onclick = function () { perde('nasilPerde', false); };

  // Otomatik testler için salt okunur durum bilgisi
  window.SuDurum = function () {
    return { no: no, faz: faz, hamle: hamle, hata: hata, dizilim: dizilim.slice(), serbest: serbest.slice(),
      vanalar: vanaYeri.map(function (v) { return { x: X(v.x), y: Y(v.y) }; }),
      kaynak: (function () { var d = bolum.dugumler.filter(function (d) { return d.tip === 'kaynak'; })[0]; return { x: X(d.x), y: Y(d.y) }; })() };
  };

  ekran('menu');
  requestAnimationFrame(dongu);
})();
