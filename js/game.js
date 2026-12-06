(function () {
  'use strict';
  var E = window.CarkEngine;
  var BOLUMLER = window.CARKCI_BOLUMLER;
  var RENKLER = ['#d8572a', '#1f9e89', '#7b61c9', '#d4537e', '#2f7fd1', '#b8901a'];
  var KAYIT_ANAHTARI = 'carkci-ilerleme-v2';
  var ANIM_MS = 260;
  var BASILI_TUT_MS = 380;
  var SEN_COZ_ARALIK = 750;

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
  var no, bolum, yapi, durum, hedef, gecmis, hamle, bitti;
  var gorsel, animBas, animBit, animZaman;      // dönme animasyonu (diş birimi, sürekli)
  var kalkma;                                   // 0 = inik, 1 = kalkık (görsel, yumuşak geçiş)
  var vurgu = null;                             // { g, tur, zaman } ipucu / sen çöz vurgusu
  var sarsCark = -1, sarsZaman = 0;
  var senCoz = null;                            // { yol, adim, zamanlayici }
  var cozduruldu = false;

  function bolumYukle(n) {
    senCozDurdur();
    no = Math.max(0, Math.min(n, BOLUMLER.length - 1));
    bolum = BOLUMLER[no];
    yapi = E.kur(bolum);
    durum = { p: bolum.baslangic.slice(), k: bolum.baslangic.map(function () { return false; }) };
    hedef = bolum.hedef.slice();
    gecmis = []; hamle = 0; bitti = false; cozduruldu = false;
    gorsel = durum.p.slice(); animBas = gorsel.slice(); animBit = gorsel.slice(); animZaman = 0;
    kalkma = durum.p.map(function () { return 0; });
    vurgu = null; sarsCark = -1;
    kayit.son = no; kayitYaz();
    $('seviyeNo').textContent = no + 1;
    $('seviyeAd').textContent = bolum.ad;
    $('par').textContent = bolum.par;
    gostergeGuncelle();
    boyutla();
    if (no === 0 && !kayit.nasilGoruldu) { kayit.nasilGoruldu = true; kayitYaz(); perdeAc('nasilPerde'); }
    if (no === 1 && !kayit.kaldirmaGoruldu) {
      kayit.kaldirmaGoruldu = true; kayitYaz();
      setTimeout(function () { ipucuMetni('Yeni: bir çarka basılı tut, zincirden ayrılsın. Ayrılan çark dönmez.'); }, 400);
    }
  }

  function gostergeGuncelle() { $('hamle').textContent = hamle; }

  var ipucuZamanlayici = null;
  function ipucuMetni(metin) {
    var el = $('bilgi');
    el.textContent = metin; el.classList.add('acik');
    clearTimeout(ipucuZamanlayici);
    ipucuZamanlayici = setTimeout(function () { el.classList.remove('acik'); }, 3500);
  }

  // ---------- Çizim ölçeği ----------
  var olcek = 1, ox = 0, oy = 0, dpr = 1;
  function boyutla() {
    dpr = window.devicePixelRatio || 1;
    var w = tuval.clientWidth, h = tuval.clientHeight;
    tuval.width = Math.round(w * dpr); tuval.height = Math.round(h * dpr);
    if (!yapi) return;
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    yapi.carklar.forEach(function (c) {
      var r = c.r + E.MODUL * 1.6;
      minX = Math.min(minX, c.x - r); maxX = Math.max(maxX, c.x + r);
      minY = Math.min(minY, c.y - r); maxY = Math.max(maxY, c.y + r);
    });
    var pay = 30;
    olcek = Math.min((w - pay * 2) / (maxX - minX), (h - pay * 2) / (maxY - minY), 3.2);
    ox = w / 2 - ((minX + maxX) / 2) * olcek;
    oy = h / 2 - ((minY + maxY) / 2) * olcek;
  }
  window.addEventListener('resize', boyutla);

  // ---------- Çark çizimi ----------
  function disliYol(r, t, dis) {
    var p = new Path2D(), adim = (Math.PI * 2) / t;
    for (var i = 0; i < t; i++) {
      var a = i * adim, ic = r - dis * 0.9, dis2 = r + dis;
      var nk = [[ic, a - adim * 0.5], [ic, a - adim * 0.28], [dis2, a - adim * 0.16], [dis2, a + adim * 0.16], [ic, a + adim * 0.28]];
      for (var k = 0; k < nk.length; k++) {
        var x = Math.cos(nk[k][1]) * nk[k][0], y = Math.sin(nk[k][1]) * nk[k][0];
        if (i === 0 && k === 0) p.moveTo(x, y); else p.lineTo(x, y);
      }
    }
    p.closePath();
    return p;
  }

  function carkCiz(c, simdi) {
    var renk = RENKLER[c.i % RENKLER.length];
    var r = c.r * olcek, dis = E.MODUL * 1.1 * olcek;
    var aci = (gorsel[c.i] / c.t) * Math.PI * 2;
    var faz = (c.i % 2) * (Math.PI / c.t);
    var x = ox + c.x * olcek, y = oy + c.y * olcek;
    var kk = kalkma[c.i];
    if (c.i === sarsCark && simdi - sarsZaman < 350) {
      x += Math.sin((simdi - sarsZaman) / 25) * 4 * (1 - (simdi - sarsZaman) / 350);
    }
    var hizali = durum.p[c.i] === hedef[c.i];

    ctx.save();
    ctx.translate(x, y);

    // Kalkık çarkın gölgesi ve mil
    if (kk > 0.01) {
      ctx.beginPath(); ctx.arc(4 * kk, 10 * kk, r + dis, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(59, 42, 30,' + (0.22 * kk) + ')'; ctx.fill();
      ctx.translate(-3 * kk, -9 * kk);
      ctx.scale(1 + 0.06 * kk, 1 + 0.06 * kk);
    }

    // Vurgu (ipucu / sen çöz)
    if (vurgu && vurgu.g === c.i && simdi - vurgu.zaman < 2200) {
      var nab = 0.5 + 0.5 * Math.sin((simdi - vurgu.zaman) / 120);
      ctx.beginPath(); ctx.arc(0, 0, r + dis * 2.4, 0, Math.PI * 2);
      ctx.fillStyle = vurgu.tur === 'cevir' ? 'rgba(255, 200, 70,' + (0.25 + nab * 0.35) + ')' : 'rgba(80, 160, 255,' + (0.2 + nab * 0.3) + ')';
      ctx.fill();
    }

    ctx.save();
    ctx.rotate(aci + faz);
    var govde = c.sabit ? '#8d8a84' : (kk > 0.5 ? '#ddb06a' : '#c8963e');
    var koyu = c.sabit ? '#5e5b56' : '#8a5f1f';
    ctx.fillStyle = govde; ctx.strokeStyle = koyu; ctx.lineWidth = Math.max(1, olcek * 0.8);
    var yol = disliYol(r, c.t, dis);
    ctx.fill(yol); ctx.stroke(yol);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1;
    if (c.t >= 8) {
      var delik = c.t >= 12 ? 5 : 4;
      for (var k = 0; k < delik; k++) {
        var da = (k / delik) * Math.PI * 2 + Math.PI / delik;
        ctx.beginPath(); ctx.arc(Math.cos(da) * r * 0.5, Math.sin(da) * r * 0.5, r * 0.12, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(70, 45, 20, .28)'; ctx.fill();
      }
    }
    ctx.restore();

    // Hedef nokta (sabit)
    var ha = (hedef[c.i] / c.t) * Math.PI * 2 - Math.PI / 2;
    var hx = Math.cos(ha) * r * 0.66, hy = Math.sin(ha) * r * 0.66, hr = Math.max(4, r * 0.11);
    ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(2, r * 0.045); ctx.strokeStyle = renk;
    ctx.fillStyle = hizali ? renk : '#fff8ea';
    ctx.fill(); ctx.stroke();

    // İbre
    var ia = aci - Math.PI / 2;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ia) * r * 0.8, Math.sin(ia) * r * 0.8);
    ctx.strokeStyle = renk; ctx.lineWidth = Math.max(3, r * 0.09); ctx.stroke();
    ctx.beginPath(); ctx.arc(Math.cos(ia) * r * 0.8, Math.sin(ia) * r * 0.8, Math.max(3, r * 0.07), 0, Math.PI * 2);
    ctx.fillStyle = renk; ctx.fill();

    // Göbek
    ctx.beginPath(); ctx.arc(0, 0, Math.max(6, r * 0.16), 0, Math.PI * 2);
    ctx.fillStyle = c.sabit ? '#4a4844' : '#6b4a32'; ctx.fill();
    if (c.sabit) {
      var s = Math.max(5, r * 0.1);
      ctx.fillStyle = '#f3e6cf';
      ctx.fillRect(-s * 0.7, -s * 0.2, s * 1.4, s * 1.1);
      ctx.beginPath(); ctx.arc(0, -s * 0.2, s * 0.5, Math.PI, 0);
      ctx.strokeStyle = '#f3e6cf'; ctx.lineWidth = Math.max(1.5, s * 0.25); ctx.stroke();
    }

    // Vurgu etiketi
    if (vurgu && vurgu.g === c.i && simdi - vurgu.zaman < 2200) {
      var etiket = vurgu.tur === 'cevir' ? 'Dokun: çevir' : vurgu.tur === 'kaldir' ? 'Basılı tut: kaldır' : 'Dokun: indir';
      ctx.font = '600 13px system-ui, sans-serif';
      var w = ctx.measureText(etiket).width + 16;
      var ey = -r - dis - 26;
      ctx.fillStyle = '#3b2a1e';
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-w / 2, ey, w, 22, 11) : ctx.rect(-w / 2, ey, w, 22); ctx.fill();
      ctx.fillStyle = '#fff3dc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(etiket, 0, ey + 11);
    }
    ctx.restore();
  }

  function ciz(simdi) {
    var w = tuval.width / dpr, h = tuval.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!yapi) return;
    var t = animZaman ? Math.min(1, (simdi - animZaman) / ANIM_MS) : 1;
    var e = 1 - Math.pow(1 - t, 3);
    if (t < 1) {
      var tasma = Math.sin(t * Math.PI) * 0.08;
      gorsel = animBas.map(function (b, i) { var d = animBit[i] - b; return b + d * e + d * tasma * (1 - t); });
    } else {
      gorsel = animBit.slice();
      if (animZaman) { animZaman = 0; kazanmaKontrol(); }
    }
    for (var i = 0; i < kalkma.length; i++) {
      var hedefK = durum.k[i] ? 1 : 0;
      kalkma[i] += (hedefK - kalkma[i]) * 0.25;
    }
    // Önce inik çarklar, sonra kalkıklar (üstte görünsünler)
    var sira = yapi.carklar.slice().sort(function (a, b) { return kalkma[a.i] - kalkma[b.i]; });
    sira.forEach(function (c) { carkCiz(c, simdi); });
  }

  function dongu(simdi) { ciz(simdi); requestAnimationFrame(dongu); }

  // ---------- Ses ----------
  var ses = null;
  function sesBaslat() {
    if (!ses) { try { ses = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
    if (ses && ses.state === 'suspended') ses.resume();
  }
  function nota(frekans, bas, sure, guc, tip) {
    if (!ses) return;
    var o = ses.createOscillator(), g = ses.createGain();
    o.type = tip || 'sine'; o.frequency.value = frekans;
    g.gain.setValueAtTime(0, ses.currentTime + bas);
    g.gain.linearRampToValueAtTime(guc, ses.currentTime + bas + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, ses.currentTime + bas + sure);
    o.connect(g); g.connect(ses.destination);
    o.start(ses.currentTime + bas); o.stop(ses.currentTime + bas + sure + 0.05);
  }
  function tikSesi() { nota(1800, 0, 0.04, 0.12, 'square'); nota(900, 0.05, 0.05, 0.08, 'square'); }
  function kaldirSesi() { nota(520, 0, 0.12, 0.12, 'triangle'); nota(780, 0.06, 0.12, 0.1, 'triangle'); }
  function indirSesi() { nota(780, 0, 0.1, 0.1, 'triangle'); nota(390, 0.05, 0.14, 0.14, 'triangle'); }
  function hataSesi() { nota(140, 0, 0.15, 0.2, 'triangle'); }
  function muzikKutusu() {
    [784, 659, 784, 1047, 988, 784, 880, 1175].forEach(function (f, i) { nota(f, i * 0.16, 0.9, 0.18); nota(f * 2, i * 0.16, 0.4, 0.04); });
  }
  function titret(ms) { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

  // ---------- Hamle ----------
  function sars(g) { sarsCark = g; sarsZaman = performance.now(); hataSesi(); titret(30); }

  function hamleYap(h, kayitla) {
    if (bitti) return false;
    var yeni = E.uygula(yapi, durum, h);
    if (!yeni) {
      sars(h.g);
      if (h.tur === 'cevir') ipucuMetni('Dişliler sıkıştı: bu zincir dönemez.');
      else if (yapi.carklar[h.g].sabit) ipucuMetni('Kilitli çark yerinden kaldırılamaz.');
      return false;
    }
    if (kayitla !== false) gecmis.push({ p: durum.p.slice(), k: durum.k.slice() });
    if (h.tur === 'cevir') {
      var v = E.donusVektoru(yapi, durum.k, h.g);
      animBas = gorsel.slice();
      animBit = animBit.map(function (b, i) { return b + v[i]; });
      animZaman = performance.now();
      tikSesi(); titret(10);
    } else if (h.tur === 'kaldir') { kaldirSesi(); titret(15); }
    else { indirSesi(); titret(15); }
    durum = yeni;
    hamle++; gostergeGuncelle();
    if (vurgu && vurgu.g === h.g) vurgu = null;
    if (h.tur !== 'cevir') setTimeout(kazanmaKontrol, 200);
    return true;
  }

  function kazanmaKontrol() {
    if (bitti || !E.bitti(durum, hedef)) return;
    bitti = true;
    senCozDurdur();
    var yildiz = 0;
    if (cozduruldu) kayit.anahtar[no] = true;
    else {
      yildiz = hamle <= bolum.par ? 3 : hamle <= bolum.par + 4 ? 2 : 1;
      kayit.yildiz[no] = Math.max(kayit.yildiz[no] || 0, yildiz);
    }
    kayit.acik = Math.max(kayit.acik, Math.min(no + 1, BOLUMLER.length - 1));
    kayitYaz();
    muzikKutusu(); titret(60);
    setTimeout(function () {
      if (cozduruldu) {
        $('yildizGoster').innerHTML = '<span class="bos">★★★</span>';
        $('kazanMetin').textContent = 'Bu bölümü Çarkçı çözdü (' + bolum.par + ' hamle). Yıldız için kendin dene!';
      } else {
        var y = '';
        for (var i = 0; i < 3; i++) y += i < yildiz ? '★' : '<span class="bos">★</span>';
        $('yildizGoster').innerHTML = y;
        $('kazanMetin').textContent = hamle + ' hamlede çözdün. En az: ' + bolum.par + '.' +
          (yildiz < 3 ? ' 3 yıldız için ' + bolum.par + ' hamlede bitir.' : '');
      }
      $('sonraki').textContent = no < BOLUMLER.length - 1 ? 'Sonraki bölüm' : 'Bölüm listesi';
      perdeAc('kazanPerde');
    }, 900);
  }

  // ---------- Dokunma: kısa dokun = çevir / indir, basılı tut = kaldır ----------
  function carkBul(px, py) {
    var en = -1, enD = Infinity;
    yapi.carklar.forEach(function (c) {
      var kx = ox + c.x * olcek - 3 * kalkma[c.i], ky = oy + c.y * olcek - 9 * kalkma[c.i];
      var d = Math.hypot(px - kx, py - ky);
      // Kalkık çark üstte durduğu için önceliklidir
      var oncelik = d - kalkma[c.i] * 1000;
      if (d <= (c.r + E.MODUL) * olcek && oncelik < enD) { en = c.i; enD = oncelik; }
    });
    return en;
  }

  var basma = null;
  tuval.addEventListener('pointerdown', function (ev) {
    sesBaslat();
    if (senCoz) { senCozDurdur(); ipucuMetni('Sen çöz durdu, sıra sende.'); return; }
    if (bitti) return;
    var k = tuval.getBoundingClientRect();
    var g = carkBul(ev.clientX - k.left, ev.clientY - k.top);
    if (g < 0) return;
    basma = { g: g, uzun: false, id: ev.pointerId };
    basma.zamanlayici = setTimeout(function () {
      if (!basma || basma.g !== g) return;
      basma.uzun = true;
      if (!durum.k[g]) hamleYap({ g: g, tur: 'kaldir' });
    }, BASILI_TUT_MS);
  });
  function birak() {
    if (!basma) return;
    clearTimeout(basma.zamanlayici);
    var b = basma; basma = null;
    if (b.uzun) return;
    hamleYap({ g: b.g, tur: durum.k[b.g] ? 'indir' : 'cevir' });
  }
  tuval.addEventListener('pointerup', birak);
  tuval.addEventListener('pointercancel', function () { if (basma) clearTimeout(basma.zamanlayici); basma = null; });
  tuval.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // ---------- Butonlar ----------
  $('geriAl').onclick = function () {
    senCozDurdur();
    if (bitti || !gecmis.length) return;
    var onceki = gecmis.pop();
    animBas = gorsel.slice();
    animBit = animBit.map(function (b, i) {
      var t = yapi.carklar[i].t, fark = ((onceki.p[i] - durum.p[i]) % t + t) % t;
      if (fark > t / 2) fark -= t;
      return b + fark;
    });
    durum = onceki; hamle = Math.max(0, hamle - 1); gostergeGuncelle();
    animZaman = performance.now(); tikSesi();
  };
  $('bastan').onclick = function () { bolumYukle(no); };
  $('ipucu').onclick = function () {
    senCozDurdur();
    if (bitti) return;
    var s = E.coz(yapi, durum, hedef);
    if (!s.yol.length) return;
    vurgu = { g: s.yol[0].g, tur: s.yol[0].tur, zaman: performance.now() };
  };
  $('senCoz').onclick = function () {
    if (bitti) return;
    if (senCoz) { senCozDurdur(); return; }
    var s = E.coz(yapi, durum, hedef);
    if (s.mesafe < 0) return;
    cozduruldu = true;
    senCoz = { yol: s.yol, adim: 0 };
    $('senCoz').classList.add('aktif');
    senCozAdim();
  };
  function senCozAdim() {
    if (!senCoz) return;
    if (senCoz.adim >= senCoz.yol.length) { senCozDurdur(); return; }
    var h = senCoz.yol[senCoz.adim];
    vurgu = { g: h.g, tur: h.tur, zaman: performance.now() };
    senCoz.zamanlayici = setTimeout(function () {
      if (!senCoz) return;
      hamleYap(h);
      senCoz.adim++;
      senCoz.zamanlayici = setTimeout(senCozAdim, SEN_COZ_ARALIK - 400);
    }, 400);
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
      var alt = y ? '★'.repeat(y) : kayit.anahtar[i] ? '🔑' : '';
      d.innerHTML = (i + 1) + '<small>' + alt + '</small>';
      d.disabled = i > kayit.acik;
      d.onclick = function () { perdeKapat('bolumPerde'); bolumYukle(i); };
      iz.appendChild(d);
    });
  }

  // Otomatik testler için salt okunur durum bilgisi
  window.CarkciDurum = function () {
    return { no: no, ox: ox, oy: oy, olcek: olcek, carklar: yapi.carklar, durum: { p: durum.p.slice(), k: durum.k.slice() }, hedef: hedef.slice(), hamle: hamle, bitti: bitti, senCoz: !!senCoz };
  };

  bolumYukle(Math.min(kayit.son || 0, kayit.acik));
  requestAnimationFrame(dongu);
})();
