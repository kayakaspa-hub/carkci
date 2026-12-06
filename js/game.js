(function () {
  'use strict';
  var M = window.IsikMotor;
  var BOLUMLER = window.ISIK_BOLUMLER;
  var RENK = { 1: '#ff4d5e', 2: '#4d9dff', 4: '#ffd84d', 3: '#c06bff', 5: '#ff9f3d', 6: '#49e08a', 7: '#ffffff' };
  var KAYIT_ANAHTARI = 'isik-ilerleme-v1';
  var DONME_MS = 170;
  var SEN_COZ_ARALIK = 650;

  var tuval = document.getElementById('tuval');
  var ctx = tuval.getContext('2d');
  var $ = function (id) { return document.getElementById(id); };

  // ---------- İlerleme kaydı ----------
  function kayitOku() {
    try {
      var k = JSON.parse(localStorage.getItem(KAYIT_ANAHTARI));
      if (k && typeof k.acik === 'number') { k.yildiz = k.yildiz || {}; k.anahtar = k.anahtar || {}; return k; }
    } catch (e) {}
    return { acik: 0, yildiz: {}, anahtar: {}, son: 0 };
  }
  function kayitYaz() { try { localStorage.setItem(KAYIT_ANAHTARI, JSON.stringify(kayit)); } catch (e) {} }
  var kayit = kayitOku();

  // ---------- Oyun durumu ----------
  var no, sv, dokun, yonler, gecmis, hamle, bitti, cozduruldu, sonuc;
  var aciGorsel, aciHedef, aciBas, aciZaman;   // aynaların dönme animasyonu (derece)
  var vurgu = null;                             // { k: dokunulabilir sırası, zaman }
  var senCoz = null;
  var kazanZaman = 0;

  var TANITIM = [
    { anahtar: 'iki', kosul: function (b) { return b.parcalar.filter(function (p) { return p.tip === 'kaynak'; }).length > 1; },
      metin: 'İki lazer var. Her kristal kendi renginde yanmalı.' },
    { anahtar: 'karisim', kosul: function (b) { return b.parcalar.some(function (p) { return p.tip === 'kristal' && [3, 5, 6, 7].indexOf(p.renk) >= 0; }); },
      metin: 'Renk karışımı: iki ışığı aynı kristalden geçir. Kırmızı + mavi = mor, mavi + sarı = yeşil, kırmızı + sarı = turuncu.' },
    { anahtar: 'sabit', kosul: function (b) { return b.parcalar.some(function (p) { return p.sabit; }); },
      metin: 'Cıvatalı aynalar kilitli, döndürülemez.' },
    { anahtar: 'bolucu', kosul: function (b) { return b.parcalar.some(function (p) { return p.tip === 'bolucu'; }); },
      metin: 'Yeni: bölücü cam. Işığın bir kısmı düz geçer, bir kısmı yansır. O da dokununca döner.' }
  ];

  function bolumYukle(n) {
    senCozDurdur();
    no = Math.max(0, Math.min(n, BOLUMLER.length - 1));
    sv = BOLUMLER[no];
    dokun = M.dokunulabilir(sv);
    yonler = sv.baslangic.slice();
    gecmis = []; hamle = 0; bitti = false; cozduruldu = false; vurgu = null; kazanZaman = 0;
    aciGorsel = {}; aciHedef = {}; aciBas = {}; aciZaman = {};
    sv.parcalar.forEach(function (p, i) {
      if (p.tip !== 'ayna' && p.tip !== 'bolucu') return;
      var k = dokun.indexOf(i), o = k >= 0 ? yonler[k] : p.o;
      aciGorsel[i] = aciHedef[i] = o === 0 ? -45 : 45;
    });
    sonuc = M.isle(sv, yonler);
    kayit.son = no; kayitYaz();
    $('seviyeNo').textContent = no + 1;
    $('seviyeAd').textContent = sv.ad;
    $('par').textContent = sv.par;
    $('hamle').textContent = 0;
    boyutla();
    if (no === 0 && !kayit.nasilGoruldu) { kayit.nasilGoruldu = true; kayitYaz(); perdeAc('nasilPerde'); return; }
    for (var i = 0; i < TANITIM.length; i++) {
      var t = TANITIM[i];
      if (!kayit['tanit_' + t.anahtar] && t.kosul(sv)) { kayit['tanit_' + t.anahtar] = true; kayitYaz(); bilgi(t.metin, 6000); break; }
    }
  }

  var bilgiZamanlayici = null;
  function bilgi(metin, sure) {
    var el = $('bilgi');
    el.textContent = metin; el.classList.add('acik');
    clearTimeout(bilgiZamanlayici);
    bilgiZamanlayici = setTimeout(function () { el.classList.remove('acik'); }, sure || 3500);
  }

  // ---------- Ölçek ----------
  var hucre = 40, ox = 0, oy = 0, dpr = 1;
  function boyutla() {
    dpr = window.devicePixelRatio || 1;
    var w = tuval.clientWidth, h = tuval.clientHeight;
    tuval.width = Math.round(w * dpr); tuval.height = Math.round(h * dpr);
    if (!sv) return;
    hucre = Math.floor(Math.min((w - 20) / sv.w, (h - 20) / sv.h, 78));
    ox = Math.round((w - hucre * sv.w) / 2);
    oy = Math.round((h - hucre * sv.h) / 2);
  }
  window.addEventListener('resize', boyutla);
  function mx(x) { return ox + (x + 0.5) * hucre; }
  function my(y) { return oy + (y + 0.5) * hucre; }

  // ---------- Çizim ----------
  function yuvarlak(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function zeminCiz() {
    for (var y = 0; y < sv.h; y++) for (var x = 0; x < sv.w; x++) {
      yuvarlak(ox + x * hucre + 2, oy + y * hucre + 2, hucre - 4, hucre - 4, hucre * 0.14);
      ctx.fillStyle = (x + y) % 2 ? '#171a33' : '#191c37'; ctx.fill();
    }
  }

  function isinCiz(simdi) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    var nabiz = 0.85 + 0.15 * Math.sin(simdi / 260);
    sonuc.isinlar.forEach(function (isin) {
      var renk = RENK[isin.renk];
      [[hucre * 0.34, 0.10 * nabiz], [hucre * 0.16, 0.22], [hucre * 0.06, 0.95]].forEach(function (k) {
        ctx.strokeStyle = renk; ctx.globalAlpha = k[1]; ctx.lineWidth = k[0];
        ctx.beginPath();
        isin.parcalar.forEach(function (s) { ctx.moveTo(mx(s[0]), my(s[1])); ctx.lineTo(mx(s[2]), my(s[3])); });
        ctx.stroke();
      });
    });
    ctx.restore();
  }

  function aynaCiz(p, i, simdi) {
    var cx = mx(p.x), cy = my(p.y), L = hucre * 0.40;
    // dönme animasyonu
    if (aciZaman[i]) {
      var t = Math.min(1, (simdi - aciZaman[i]) / DONME_MS), e = 1 - Math.pow(1 - t, 3);
      aciGorsel[i] = aciBas[i] + (aciHedef[i] - aciBas[i]) * e;
      if (t >= 1) aciZaman[i] = 0;
    }
    var k = dokun.indexOf(i);
    if (k >= 0) {
      ctx.beginPath(); ctx.arc(cx, cy, hucre * 0.42, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(143, 148, 196, .22)'; ctx.lineWidth = 2; ctx.stroke();
    }
    if (vurgu && vurgu.k === k && k >= 0) {
      var n = 0.5 + 0.5 * Math.sin((simdi - vurgu.zaman) / 110);
      ctx.beginPath(); ctx.arc(cx, cy, hucre * (0.44 + n * 0.05), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 216, 77,' + (0.55 + n * 0.45) + ')'; ctx.lineWidth = 4; ctx.stroke();
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(aciGorsel[i] * Math.PI / 180);
    if (p.tip === 'bolucu') {
      ctx.fillStyle = 'rgba(120, 230, 255, .28)';
      ctx.fillRect(-L, -hucre * 0.07, L * 2, hucre * 0.14);
      ctx.strokeStyle = 'rgba(200, 245, 255, .9)'; ctx.lineWidth = 1.5;
      ctx.setLineDash([hucre * 0.08, hucre * 0.06]);
      ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(L, 0); ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.fillStyle = p.sabit ? '#4b4f78' : '#5a5f8c';
      yuvarlak(-L, -hucre * 0.075, L * 2, hucre * 0.15, hucre * 0.05); ctx.fill();
      ctx.fillStyle = '#e9ecff';
      yuvarlak(-L + 2, -hucre * 0.075, L * 2 - 4, hucre * 0.06, hucre * 0.03); ctx.fill();
      if (p.sabit) {
        ctx.fillStyle = '#c9a54a';
        [-L * 0.65, L * 0.65].forEach(function (bx) { ctx.beginPath(); ctx.arc(bx, hucre * 0.02, hucre * 0.045, 0, Math.PI * 2); ctx.fill(); });
      }
    }
    ctx.restore();
  }

  function kaynakCiz(p) {
    var cx = mx(p.x), cy = my(p.y), s = hucre * 0.78;
    yuvarlak(cx - s / 2, cy - s / 2, s, s, hucre * 0.16);
    ctx.fillStyle = '#2b2f55'; ctx.fill();
    ctx.strokeStyle = '#444a80'; ctx.lineWidth = 2; ctx.stroke();
    var d = M.YON[p.yon];
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(Math.atan2(d[1], d[0]));
    ctx.fillStyle = '#444a80';
    ctx.fillRect(hucre * 0.18, -hucre * 0.12, hucre * 0.22, hucre * 0.24);
    ctx.restore();
    ctx.save();
    ctx.shadowColor = RENK[p.renk]; ctx.shadowBlur = hucre * 0.4;
    ctx.beginPath(); ctx.arc(cx, cy, hucre * 0.17, 0, Math.PI * 2);
    ctx.fillStyle = RENK[p.renk]; ctx.fill();
    ctx.restore();
  }

  function duvarCiz(p) {
    var x = ox + p.x * hucre + 3, y = oy + p.y * hucre + 3, s = hucre - 6;
    yuvarlak(x, y, s, s, hucre * 0.12);
    ctx.fillStyle = '#34375e'; ctx.fill();
    ctx.strokeStyle = '#262947'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + s / 3); ctx.lineTo(x + s, y + s / 3);
    ctx.moveTo(x, y + 2 * s / 3); ctx.lineTo(x + s, y + 2 * s / 3);
    ctx.moveTo(x + s / 2, y); ctx.lineTo(x + s / 2, y + s / 3);
    ctx.moveTo(x + s / 4, y + s / 3); ctx.lineTo(x + s / 4, y + 2 * s / 3);
    ctx.moveTo(x + 3 * s / 4, y + s / 3); ctx.lineTo(x + 3 * s / 4, y + 2 * s / 3);
    ctx.moveTo(x + s / 2, y + 2 * s / 3); ctx.lineTo(x + s / 2, y + s);
    ctx.stroke();
  }

  function kristalCiz(p, i, simdi) {
    var cx = mx(p.x), cy = my(p.y), r = hucre * 0.3;
    var gelen = sonuc.kristal[i], dogru = gelen === p.renk;
    var sarsil = kazanZaman ? Math.max(0, 1 - (simdi - kazanZaman) / 900) : 0;
    r *= 1 + 0.18 * Math.sin(sarsil * 12) * sarsil;
    function sekil() {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.8, cy - r * 0.2); ctx.lineTo(cx + r * 0.5, cy + r);
      ctx.lineTo(cx - r * 0.5, cy + r); ctx.lineTo(cx - r * 0.8, cy - r * 0.2); ctx.closePath();
    }
    ctx.save();
    if (dogru) {
      ctx.shadowColor = RENK[p.renk]; ctx.shadowBlur = hucre * 0.6;
      sekil(); ctx.fillStyle = RENK[p.renk]; ctx.fill();
      ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.moveTo(cx - r * 0.3, cy - r * 0.35); ctx.lineTo(cx, cy - r * 0.75); ctx.lineTo(cx + r * 0.25, cy - r * 0.3);
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.stroke();
    } else {
      sekil(); ctx.fillStyle = gelen ? RENK[gelen] : '#141630'; ctx.globalAlpha = gelen ? 0.45 : 1; ctx.fill();
      ctx.globalAlpha = 1;
      sekil(); ctx.strokeStyle = RENK[p.renk]; ctx.lineWidth = Math.max(2.5, hucre * 0.06); ctx.stroke();
      if (gelen) { // yanlış renk: küçük çarpı
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; var q = r * 0.22;
        ctx.beginPath(); ctx.moveTo(cx - q, cy + r * 0.25 - q); ctx.lineTo(cx + q, cy + r * 0.25 + q);
        ctx.moveTo(cx + q, cy + r * 0.25 - q); ctx.lineTo(cx - q, cy + r * 0.25 + q); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function ciz(simdi) {
    var w = tuval.width / dpr, h = tuval.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!sv) return;
    zeminCiz();
    sv.parcalar.forEach(function (p) { if (p.tip === 'duvar') duvarCiz(p); });
    isinCiz(simdi);
    sv.parcalar.forEach(function (p, i) {
      if (p.tip === 'ayna' || p.tip === 'bolucu') aynaCiz(p, i, simdi);
      else if (p.tip === 'kaynak') kaynakCiz(p);
      else if (p.tip === 'kristal') kristalCiz(p, i, simdi);
    });
  }
  function dongu(simdi) { ciz(simdi); requestAnimationFrame(dongu); }

  // ---------- Ses ----------
  var ses = null;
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
  function donmeSesi() { nota(1400, 0, 0.05, 0.08, 'triangle'); }
  function yanmaSesi(adet) { for (var i = 0; i < adet; i++) nota(1046 * Math.pow(1.26, i), i * 0.07, 0.35, 0.09); }
  function kazanmaSesi() { [523, 659, 784, 1047, 1319].forEach(function (f, i) { nota(f, i * 0.11, 0.8, 0.13); nota(f * 1.5, i * 0.11 + 0.05, 0.6, 0.04); }); }
  function titret(ms) { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

  // ---------- Hamle ----------
  function dogruSayisi(s) {
    var n = 0;
    sv.parcalar.forEach(function (p, i) { if (p.tip === 'kristal' && s.kristal[i] === p.renk) n++; });
    return n;
  }
  function cevir(k, kayitla) {
    if (bitti) return;
    var i = dokun[k];
    if (kayitla !== false) gecmis.push(yonler.slice());
    yonler[k] = 1 - yonler[k];
    aciBas[i] = aciGorsel[i]; aciHedef[i] = aciGorsel[i] + 90; aciZaman[i] = performance.now();
    var once = dogruSayisi(sonuc);
    sonuc = M.isle(sv, yonler);
    var sonra = dogruSayisi(sonuc);
    hamle++; $('hamle').textContent = hamle;
    donmeSesi(); titret(8);
    if (sonra > once) yanmaSesi(sonra - once);
    if (vurgu && vurgu.k === k) vurgu = null;
    if (M.tamamMi(sv, sonuc)) kazandi();
  }

  function kazandi() {
    bitti = true; senCozDurdur();
    kazanZaman = performance.now();
    var yildiz = 0;
    if (cozduruldu) kayit.anahtar[no] = true;
    else {
      yildiz = hamle <= sv.par ? 3 : hamle <= sv.par + 3 ? 2 : 1;
      kayit.yildiz[no] = Math.max(kayit.yildiz[no] || 0, yildiz);
    }
    kayit.acik = Math.max(kayit.acik, Math.min(no + 1, BOLUMLER.length - 1));
    kayitYaz();
    kazanmaSesi(); titret(60);
    setTimeout(function () {
      if (cozduruldu) {
        $('yildizGoster').innerHTML = '<span class="bos">★★★</span>';
        $('kazanMetin').textContent = 'Bu bölümü Işık Ustası çözdü (' + sv.par + ' hamle). Yıldız için kendin dene!';
      } else {
        var y = '';
        for (var j = 0; j < 3; j++) y += j < yildiz ? '★' : '<span class="bos">★</span>';
        $('yildizGoster').innerHTML = y;
        $('kazanMetin').textContent = hamle + ' hamlede çözdün. En az: ' + sv.par + '.' +
          (yildiz < 3 ? ' 3 yıldız için ' + sv.par + ' hamlede bitir.' : '');
      }
      $('sonraki').textContent = no < BOLUMLER.length - 1 ? 'Sonraki bölüm' : 'Bölüm listesi';
      perdeAc('kazanPerde');
    }, 1100);
  }

  // ---------- Dokunma ----------
  tuval.addEventListener('pointerdown', function (ev) {
    sesBaslat();
    if (senCoz) { senCozDurdur(); bilgi('Sen çöz durdu, sıra sende.'); return; }
    if (bitti) return;
    var r = tuval.getBoundingClientRect();
    var x = Math.floor((ev.clientX - r.left - ox) / hucre), y = Math.floor((ev.clientY - r.top - oy) / hucre);
    for (var i = 0; i < sv.parcalar.length; i++) {
      var p = sv.parcalar[i];
      if (p.x !== x || p.y !== y) continue;
      var k = dokun.indexOf(i);
      if (k >= 0) cevir(k);
      else if (p.sabit) { bilgi('Bu ayna cıvatalı, döndürülemez.'); titret(25); }
      return;
    }
  });

  // ---------- Butonlar ----------
  $('geriAl').onclick = function () {
    senCozDurdur();
    if (bitti || !gecmis.length) return;
    var onceki = gecmis.pop();
    for (var k = 0; k < yonler.length; k++) if (onceki[k] !== yonler[k]) {
      var i = dokun[k];
      aciBas[i] = aciGorsel[i]; aciHedef[i] = aciGorsel[i] - 90; aciZaman[i] = performance.now();
    }
    yonler = onceki; sonuc = M.isle(sv, yonler);
    hamle = Math.max(0, hamle - 1); $('hamle').textContent = hamle; donmeSesi();
  };
  $('bastan').onclick = function () { bolumYukle(no); };
  $('ipucu').onclick = function () {
    senCozDurdur();
    if (bitti) return;
    var c = M.enYakinCozum(sv, yonler);
    if (c && c.fark.length) vurgu = { k: c.fark[0], zaman: performance.now() };
  };
  $('senCoz').onclick = function () {
    sesBaslat();
    if (bitti) return;
    if (senCoz) { senCozDurdur(); return; }
    var c = M.enYakinCozum(sv, yonler);
    if (!c) return;
    cozduruldu = true;
    senCoz = { sira: c.fark, adim: 0 };
    $('senCoz').classList.add('aktif');
    senCozAdim();
  };
  function senCozAdim() {
    if (!senCoz) return;
    if (senCoz.adim >= senCoz.sira.length) { senCozDurdur(); return; }
    var k = senCoz.sira[senCoz.adim];
    vurgu = { k: k, zaman: performance.now() };
    senCoz.zamanlayici = setTimeout(function () {
      if (!senCoz) return;
      cevir(k);
      if (!senCoz) return; // son hamle bölümü bitirdi
      senCoz.adim++;
      senCoz.zamanlayici = setTimeout(senCozAdim, SEN_COZ_ARALIK - 350);
    }, 350);
  }
  function senCozDurdur() {
    if (senCoz) clearTimeout(senCoz.zamanlayici);
    senCoz = null;
    var b = $('senCoz'); if (b) b.classList.remove('aktif');
  }

  $('bolumler').onclick = function () { senCozDurdur(); izgaraKur(); perdeAc('bolumPerde'); };
  $('bolumKapat').onclick = function () { perdeKapat('bolumPerde'); };
  $('nasilAc').onclick = function () { perdeKapat('bolumPerde'); perdeAc('nasilPerde'); };
  $('nasilKapat').onclick = function () { perdeKapat('nasilPerde'); };
  $('sonraki').onclick = function () {
    perdeKapat('kazanPerde');
    if (no < BOLUMLER.length - 1) bolumYukle(no + 1); else { izgaraKur(); perdeAc('bolumPerde'); }
  };
  $('tekrar').onclick = function () { perdeKapat('kazanPerde'); bolumYukle(no); };
  function perdeAc(id) { $(id).classList.add('acik'); }
  function perdeKapat(id) { $(id).classList.remove('acik'); }

  function izgaraKur() {
    var iz = $('bolumIzgara'); iz.innerHTML = '';
    BOLUMLER.forEach(function (b, i) {
      var d = document.createElement('button');
      var y = kayit.yildiz[i] || 0;
      d.innerHTML = (i + 1) + '<small>' + (y ? '★'.repeat(y) : kayit.anahtar[i] ? '🔑' : '') + '</small>';
      d.disabled = i > kayit.acik;
      d.onclick = function () { perdeKapat('bolumPerde'); bolumYukle(i); };
      iz.appendChild(d);
    });
  }

  // Otomatik testler için salt okunur durum bilgisi
  window.IsikDurum = function () {
    return { no: no, yonler: yonler.slice(), dokun: dokun.slice(), hamle: hamle, bitti: bitti, senCoz: !!senCoz, hucre: hucre, ox: ox, oy: oy };
  };

  bolumYukle(Math.min(kayit.son || 0, kayit.acik));
  requestAnimationFrame(dongu);
})();
