(function () {
  'use strict';
  var E = window.CarkEngine;
  var BOLUMLER = window.CARKCI_BOLUMLER;
  var RENKLER = ['#d8572a', '#1f9e89', '#7b61c9', '#d4537e', '#2f7fd1', '#b8901a'];
  var KAYIT_ANAHTARI = 'carkci-ilerleme-v3';
  var ANIM_MS = 230;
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
  var no, bolum, yapi, durum, hedef, gecmis, hamle, bitti, cozduruldu;
  var gorsel, animBas, animBit, animZaman;
  var kayanlar = [], kaymaZaman = 0;   // mandalı boşa kayan çarklar (görsel titreme)
  var senCoz = null;

  // Yeni öğeler ilk göründüğünde bir kez anlatılır
  var TANITIM = [
    { anahtar: 'mandal', kosul: function (b) { return b.carklar.some(function (c) { return c.mandal; }); },
      metin: 'Yeni: mandallı çark. Sadece üstündeki ok yönünde döner. Ters yöne itilirse boşa kayar; arkasındaki çarkları da döndürmez.' },
    { anahtar: 'eksik', kosul: function (b) { return b.carklar.some(function (c) { return c.eksik; }); },
      metin: 'Yeni: eksik dişli çark. Dişsiz kısmı komşusuna gelince onu döndürmez. Hamle sırası önemli!' }
  ];

  function bolumYukle(n) {
    senCozDurdur();
    no = Math.max(0, Math.min(n, BOLUMLER.length - 1));
    bolum = BOLUMLER[no];
    yapi = E.kur(bolum);
    durum = bolum.baslangic.slice();
    hedef = bolum.hedef.slice();
    gecmis = []; hamle = 0; bitti = false; cozduruldu = false;
    gorsel = durum.slice(); animBas = gorsel.slice(); animBit = gorsel.slice(); animZaman = 0;
    kayanlar = [];
    kayit.son = no; kayitYaz();
    $('seviyeNo').textContent = no + 1;
    $('seviyeAd').textContent = bolum.ad;
    $('par').textContent = bolum.par;
    gostergeGuncelle();
    boyutla();
    if (no === 0 && !kayit.nasilGoruldu) { kayit.nasilGoruldu = true; kayitYaz(); perdeAc('nasilPerde'); return; }
    for (var i = 0; i < TANITIM.length; i++) {
      var t = TANITIM[i];
      if (!kayit['tanit_' + t.anahtar] && t.kosul(bolum)) {
        kayit['tanit_' + t.anahtar] = true; kayitYaz();
        bilgi(t.metin, 6000);
        break;
      }
    }
  }

  function gostergeGuncelle() { $('hamle').textContent = hamle; }

  var bilgiZamanlayici = null;
  function bilgi(metin, sure) {
    var el = $('bilgi');
    el.textContent = metin; el.classList.add('acik');
    clearTimeout(bilgiZamanlayici);
    bilgiZamanlayici = setTimeout(function () { el.classList.remove('acik'); }, sure || 3500);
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
      var r = c.r * (c.krank ? 1.25 : 1) + E.MODUL * 1.6;
      minX = Math.min(minX, c.x - r); maxX = Math.max(maxX, c.x + r);
      minY = Math.min(minY, c.y - r); maxY = Math.max(maxY, c.y + r);
    });
    var pay = 26;
    olcek = Math.min((w - pay * 2) / (maxX - minX), (h - pay * 2) / (maxY - minY), 3.2);
    ox = w / 2 - ((minX + maxX) / 2) * olcek;
    oy = h / 2 - ((minY + maxY) / 2) * olcek;
  }
  window.addEventListener('resize', boyutla);

  // ---------- Çark çizimi ----------
  function disliYol(c, r, dis) {
    var p = new Path2D(), t = c.t, adim = (Math.PI * 2) / t;
    for (var i = 0; i < t; i++) {
      var a = i * adim, ic = r - dis * 0.9, dis2 = E.disVar(c, i) ? r + dis : ic;
      var nk = [[ic, a - adim * 0.5], [ic, a - adim * 0.28], [dis2, a - adim * 0.16], [dis2, a + adim * 0.16], [ic, a + adim * 0.28]];
      for (var k = 0; k < nk.length; k++) {
        var x = Math.cos(nk[k][1]) * nk[k][0], y = Math.sin(nk[k][1]) * nk[k][0];
        if (i === 0 && k === 0) p.moveTo(x, y); else p.lineTo(x, y);
      }
    }
    p.closePath();
    return p;
  }

  function okCiz(r, yon, renk) {
    // Mandal yönünü gösteren kavisli ok (çarkla dönmez)
    var R = r * 0.34, bas = -Math.PI * 0.85, son = -Math.PI * 0.15;
    if (yon < 0) { var tmp = bas; bas = son; son = tmp; }
    ctx.beginPath(); ctx.arc(0, 0, R, Math.min(bas, son), Math.max(bas, son));
    ctx.strokeStyle = renk; ctx.lineWidth = Math.max(2.5, r * 0.07); ctx.lineCap = 'round'; ctx.stroke();
    var ux = Math.cos(son) * R, uy = Math.sin(son) * R;
    var tan = son + (yon > 0 ? Math.PI / 2 : -Math.PI / 2);
    var b = Math.max(6, r * 0.16);
    ctx.beginPath();
    ctx.moveTo(ux + Math.cos(tan) * b * 0.6, uy + Math.sin(tan) * b * 0.6);
    ctx.lineTo(ux + Math.cos(tan + 2.5) * b * 0.6, uy + Math.sin(tan + 2.5) * b * 0.6);
    ctx.lineTo(ux + Math.cos(tan - 2.5) * b * 0.6, uy + Math.sin(tan - 2.5) * b * 0.6);
    ctx.closePath(); ctx.fillStyle = renk; ctx.fill();
  }

  function carkCiz(c, simdi) {
    var renk = RENKLER[c.i % RENKLER.length];
    var r = c.r * olcek, dis = E.MODUL * 1.1 * olcek;
    var aci = (gorsel[c.i] / c.t) * Math.PI * 2;
    var x = ox + c.x * olcek, y = oy + c.y * olcek;
    var kayma = kayanlar.indexOf(c.i) >= 0 ? Math.max(0, 1 - (simdi - kaymaZaman) / 300) : 0;
    var hizali = durum[c.i] === hedef[c.i];

    ctx.save();
    ctx.translate(x, y);

    ctx.save();
    ctx.rotate(aci + c.faz + Math.sin(kayma * 30) * 0.06 * kayma);
    var govde = c.krank ? '#b9783a' : c.mandal ? '#a9a39a' : '#c8963e';
    var koyu = c.krank ? '#6e3f17' : c.mandal ? '#5e5b56' : '#8a5f1f';
    ctx.fillStyle = govde; ctx.strokeStyle = koyu; ctx.lineWidth = Math.max(1, olcek * 0.8);
    var yol = disliYol(c, r, dis);
    ctx.fill(yol); ctx.stroke(yol);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1;
    if (c.t >= 8 && !c.mandal) {
      var delik = c.t >= 12 ? 5 : 4;
      for (var k = 0; k < delik; k++) {
        var da = (k / delik) * Math.PI * 2 + Math.PI / delik;
        ctx.beginPath(); ctx.arc(Math.cos(da) * r * 0.5, Math.sin(da) * r * 0.5, r * 0.12, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(70, 45, 20, .28)'; ctx.fill();
      }
    }
    ctx.restore();

    // Hedef nokta
    var ha = (hedef[c.i] / c.t) * Math.PI * 2 - Math.PI / 2;
    var hx = Math.cos(ha) * r * 0.66, hy = Math.sin(ha) * r * 0.66, hr = Math.max(4, r * 0.11);
    ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(2, r * 0.045); ctx.strokeStyle = renk;
    ctx.fillStyle = hizali ? renk : '#fff8ea';
    ctx.fill(); ctx.stroke();

    // Mandal oku
    if (c.mandal) okCiz(r, c.mandal, '#3b2a1e');

    // İbre
    var ia = aci - Math.PI / 2;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ia) * r * 0.8, Math.sin(ia) * r * 0.8);
    ctx.strokeStyle = renk; ctx.lineWidth = Math.max(3, r * 0.09); ctx.stroke();
    ctx.beginPath(); ctx.arc(Math.cos(ia) * r * 0.8, Math.sin(ia) * r * 0.8, Math.max(3, r * 0.07), 0, Math.PI * 2);
    ctx.fillStyle = renk; ctx.fill();

    // Krank kolu (ibrenin tersi yönünde, çarkın dışına uzanır)
    if (c.krank) {
      var ka = ia + Math.PI, L = r * 1.18;
      var kx = Math.cos(ka) * L, ky = Math.sin(ka) * L;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(kx, ky);
      ctx.strokeStyle = '#4a2c12'; ctx.lineWidth = Math.max(5, r * 0.13); ctx.stroke();
      ctx.beginPath(); ctx.arc(kx, ky, Math.max(7, r * 0.17), 0, Math.PI * 2);
      ctx.fillStyle = '#7a1f1f'; ctx.fill();
      ctx.strokeStyle = '#4a2c12'; ctx.lineWidth = 2; ctx.stroke();
    }

    // Göbek
    ctx.beginPath(); ctx.arc(0, 0, Math.max(6, r * 0.14), 0, Math.PI * 2);
    ctx.fillStyle = c.krank ? '#4a2c12' : '#6b4a32'; ctx.fill();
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
    // Krank en son çizilir ki kolu üstte kalsın
    yapi.carklar.forEach(function (c) { if (!c.krank) carkCiz(c, simdi); });
    carkCiz(yapi.carklar[yapi.krank], simdi);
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
  function mandalSesi() { nota(2600, 0.02, 0.02, 0.06, 'square'); nota(2600, 0.09, 0.02, 0.06, 'square'); }
  function muzikKutusu() {
    [784, 659, 784, 1047, 988, 784, 880, 1175].forEach(function (f, i) { nota(f, i * 0.16, 0.9, 0.18); nota(f * 2, i * 0.16, 0.4, 0.04); });
  }
  function titret(ms) { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

  // ---------- Hamle ----------
  function cevir(yon, kayitla) {
    if (bitti) return;
    var v = E.donusVektoru(yapi, durum, yon);
    // Boşa kayan mandallar: komşusu döndü, temas var ama kendisi durdu
    kayanlar = [];
    yapi.carklar.forEach(function (c) {
      if (!c.mandal || v[c.i] !== 0) return;
      var itildi = yapi.komsu[c.i].some(function (k) { return v[k] !== 0 && E.temas(yapi, durum, k, c.i); });
      if (itildi) kayanlar.push(c.i);
    });
    kaymaZaman = performance.now();
    if (kayitla !== false) gecmis.push(durum.slice());
    durum = E.uygula(yapi, durum, yon);
    animBas = gorsel.slice();
    animBit = animBit.map(function (b, i) { return b + v[i]; });
    animZaman = performance.now();
    hamle++; gostergeGuncelle();
    tikSesi(); if (kayanlar.length) mandalSesi(); titret(10);
    butonVurgu(null);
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

  function butonVurgu(yon) {
    $('sol').classList.toggle('vurgu', yon === -1);
    $('sag').classList.toggle('vurgu', yon === 1);
  }

  // ---------- Kontroller ----------
  function oyuncuCevir(yon) {
    sesBaslat();
    if (senCoz) { senCozDurdur(); }
    cevir(yon);
  }
  $('sol').onclick = function () { oyuncuCevir(-1); };
  $('sag').onclick = function () { oyuncuCevir(1); };
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') oyuncuCevir(-1);
    else if (e.key === 'ArrowRight') oyuncuCevir(1);
  });
  // Krank çarkına dokunmak da çevirir: sağ yarısı sağa, sol yarısı sola
  tuval.addEventListener('pointerdown', function (ev) {
    sesBaslat();
    if (senCoz) { senCozDurdur(); bilgi('Sen çöz durdu, sıra sende.'); return; }
    var k = tuval.getBoundingClientRect(), px = ev.clientX - k.left, py = ev.clientY - k.top;
    var c = yapi.carklar[yapi.krank], cx = ox + c.x * olcek, cy = oy + c.y * olcek;
    if (Math.hypot(px - cx, py - cy) <= c.r * olcek * 1.3) cevir(px >= cx ? 1 : -1);
  });

  $('geriAl').onclick = function () {
    senCozDurdur();
    if (bitti || !gecmis.length) return;
    var onceki = gecmis.pop();
    animBas = gorsel.slice();
    animBit = animBit.map(function (b, i) {
      var t = yapi.carklar[i].t, fark = ((onceki[i] - durum[i]) % t + t) % t;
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
    butonVurgu(s.yol[0]);
  };
  $('senCoz').onclick = function () {
    sesBaslat();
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
    var y = senCoz.yol[senCoz.adim];
    butonVurgu(y);
    senCoz.zamanlayici = setTimeout(function () {
      if (!senCoz) return;
      cevir(y);
      senCoz.adim++;
      senCoz.zamanlayici = setTimeout(senCozAdim, SEN_COZ_ARALIK - 300);
    }, 300);
  }
  function senCozDurdur() {
    if (senCoz) clearTimeout(senCoz.zamanlayici);
    senCoz = null;
    var b = $('senCoz'); if (b) b.classList.remove('aktif');
    butonVurgu(null);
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
    return { no: no, durum: durum.slice(), hedef: hedef.slice(), hamle: hamle, bitti: bitti, senCoz: !!senCoz, ox: ox, oy: oy, olcek: olcek, carklar: yapi.carklar, krank: yapi.krank };
  };

  bolumYukle(Math.min(kayit.son || 0, kayit.acik));
  requestAnimationFrame(dongu);
})();
