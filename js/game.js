(function () {
  'use strict';
  var E = window.EbruMotor;
  var BOLUMLER = window.EBRU_BOLUMLER;
  var KAYIT_ANAHTARI = 'ebru-ilerleme-v1';
  var ANIM_MS = 750;
  var COZUNURLUK = 0.6;          // tekne, ekran pikselinin bu oranında hesaplanır, sonra yumuşatılarak büyütülür
  var ESIK = [0.80, 0.90, 0.98];   // 1, 2, 3 yıldız

  var $ = function (id) { return document.getElementById(id); };
  var tekne = $('tekne'), tctx = tekne.getContext('2d');
  var ara = document.createElement('canvas'), actx = ara.getContext('2d');
  var RGB = E.RENKLER.map(function (h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; });

  // ---------- Kayıt ----------
  function kayitOku() {
    try {
      var k = JSON.parse(localStorage.getItem(KAYIT_ANAHTARI));
      if (k && typeof k.acik === 'number') { k.yildiz = k.yildiz || {}; k.anahtar = k.anahtar || {}; return k; }
    } catch (e) {}
    return { acik: 0, yildiz: {}, anahtar: {}, son: 0 };
  }
  function kayitYaz() { try { localStorage.setItem(KAYIT_ANAHTARI, JSON.stringify(kayit)); } catch (e) {} }
  var kayit = kayitOku();

  // ---------- Durum ----------
  var no, bolum, oynanan, hedefIzgara, benzer, bitti, cozduruldu, anim = null, senCoz = null, vurguKart = -1;

  function bolumYukle(n) {
    senCozDurdur();
    no = Math.max(0, Math.min(n, BOLUMLER.length - 1));
    bolum = BOLUMLER[no];
    oynanan = []; bitti = false; cozduruldu = false; anim = null; vurguKart = -1;
    hedefIzgara = E.izgara(bolum.cozum.map(function (i) { return bolum.kartlar[i]; }));
    kayit.son = no; kayitYaz();
    $('seviyeNo').textContent = 'Seviye ' + (no + 1) + ' / ' + BOLUMLER.length;
    $('seviyeAd').textContent = bolum.ad;
    $('alt').classList.remove('bitti');
    hedefCiz($('hedef')); hedefCiz($('buyukHedef'));
    kartlariKur();
    boyutla();
    benzerlikGuncelle();
    if (no === 0 && !kayit.nasilGoruldu) { kayit.nasilGoruldu = true; kayitYaz(); perdeAc('nasilPerde'); }
    else if (bolum.not) bilgi(bolum.not, 4000);
  }

  var bilgiZ = null;
  function bilgi(metin, sure) {
    var el = $('bilgi'); el.textContent = metin; el.classList.add('acik');
    clearTimeout(bilgiZ); bilgiZ = setTimeout(function () { el.classList.remove('acik'); }, sure || 3000);
  }

  // ---------- Desen çizimi ----------
  // yumusak: her pikseli 4 noktadan ölçüp ortalar (kenarlar pürüzsüz olur; animasyon sırasında kapalı)
  var ALT = [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]];
  function desenCiz(ctx, w, h, ops, yumusak) {
    var img = ctx.createImageData(w, h), d = img.data;
    for (var j = 0; j < h; j++) {
      for (var i = 0; i < w; i++) {
        var r = 0, gg = 0, b = 0, n;
        if (yumusak) {
          for (n = 0; n < 4; n++) {
            var c4 = RGB[E.renk(ops, (i + ALT[n][0]) / w * E.EN, (j + ALT[n][1]) / h * E.BOY)];
            r += c4[0]; gg += c4[1]; b += c4[2];
          }
          r /= 4; gg /= 4; b /= 4;
        } else {
          var c = RGB[E.renk(ops, (i + 0.5) / w * E.EN, (j + 0.5) / h * E.BOY)];
          r = c[0]; gg = c[1]; b = c[2];
        }
        var doku = ((i * 73856093) ^ (j * 19349663)) & 7;   // hafif kâğıt dokusu
        var o = (j * w + i) * 4;
        d[o] = r - doku; d[o + 1] = gg - doku; d[o + 2] = b - doku; d[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function hedefCiz(cv) {
    var c = cv.getContext('2d');
    desenCiz(c, cv.width, cv.height, E.hazirla(bolum.cozum.map(function (i) { return bolum.kartlar[i]; })), true);
  }

  var cssW = 200, cssH = 300;
  function boyutla() {
    var kutu = $('tekneKutu');
    var bw = kutu.clientWidth - 28, bh = kutu.clientHeight - 16;
    cssW = Math.floor(Math.min(bw, bh * 2 / 3)); cssH = Math.floor(cssW * 1.5);
    tekne.style.width = cssW + 'px'; tekne.style.height = cssH + 'px';
    var dpr = window.devicePixelRatio || 1;
    tekne.width = Math.round(cssW * dpr); tekne.height = Math.round(cssH * dpr);
    tekneCiz(1);
  }
  window.addEventListener('resize', function () { if (bolum) boyutla(); });

  // Animasyon karelerinde düşük çözünürlük (akıcılık için), duran karede yüksek çözünürlük + yumuşatma
  function tekneCiz(guc) {
    var dpr = window.devicePixelRatio || 1;
    var gen = guc >= 1 ? Math.min(360, Math.round(cssW * dpr * COZUNURLUK)) : Math.min(150, Math.round(cssW * dpr * 0.4));
    if (ara.width !== gen) { ara.width = gen; ara.height = Math.round(gen * 1.5); }
    var kartlar = oynanan.map(function (i) { return bolum.kartlar[i]; });
    desenCiz(actx, ara.width, ara.height, E.hazirla(kartlar, guc), guc >= 1);
    tctx.imageSmoothingEnabled = true; tctx.imageSmoothingQuality = 'high';
    tctx.drawImage(ara, 0, 0, tekne.width, tekne.height);
  }

  function dongu(simdi) {
    if (anim) {
      var t = Math.min(1, (simdi - anim.zaman) / ANIM_MS);
      var e = 1 - Math.pow(1 - t, 3);
      tekneCiz(e);
      if (t >= 1) { anim = null; benzerlikGuncelle(true); }
    }
    requestAnimationFrame(dongu);
  }

  // ---------- Benzerlik ----------
  function benzerlikGuncelle(hamleSonrasi) {
    var izg = E.izgara(oynanan.map(function (i) { return bolum.kartlar[i]; }));
    benzer = oynanan.length ? E.benzerlik(izg, hedefIzgara) : 0;
    var yuzde = Math.floor(benzer * 100);
    $('yuzde').textContent = '%' + yuzde;
    $('dolgu').style.width = Math.min(100, benzer * 100) + '%';
    $('bitir').classList.toggle('goster', !bitti && benzer >= ESIK[0] && benzer < ESIK[2]);
    $('bitir').textContent = 'Bitir ' + yildizMetni(yildizSayisi(benzer));
    if (hamleSonrasi && !bitti && benzer >= ESIK[2]) bitir();
  }
  function yildizSayisi(b) { return b >= ESIK[2] ? 3 : b >= ESIK[1] ? 2 : b >= ESIK[0] ? 1 : 0; }
  function yildizMetni(n) { return '★'.repeat(n); }

  // ---------- Kartlar ----------
  function kartAdi(k) {
    switch (k.tip) {
      case 'damla': return E.RENK_ADI[k.renk].charAt(0).toUpperCase() + E.RENK_ADI[k.renk].slice(1) + ' damla';
      case 'serpme': return E.RENK_ADI[k.renk].charAt(0).toUpperCase() + E.RENK_ADI[k.renk].slice(1) + ' serpme';
      case 'igne': return 'İğne';
      case 'tarak': return k.yon === 'dikey' ? 'Dikey tarak' : 'Yatay tarak';
      case 'gelgit': return 'Gelgit';
      case 'dalga': return 'Dalga';
      case 'burgu': return 'Burgu';
    }
    return '';
  }

  function ok(c, x1, y1, x2, y2, renk) {
    c.strokeStyle = renk; c.fillStyle = renk; c.lineWidth = 2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    var a = Math.atan2(y2 - y1, x2 - x1), u = 5;
    c.beginPath(); c.moveTo(x2, y2);
    c.lineTo(x2 - u * Math.cos(a - 0.5), y2 - u * Math.sin(a - 0.5));
    c.lineTo(x2 - u * Math.cos(a + 0.5), y2 - u * Math.sin(a + 0.5)); c.closePath(); c.fill();
  }

  // Kart simgesi: küçük tekne üzerinde aracın nerede ve hangi yönde çalışacağı
  function simgeCiz(cv, k) {
    var dpr = window.devicePixelRatio || 1;
    cv.width = 48 * dpr; cv.height = 60 * dpr;
    var c = cv.getContext('2d'); c.scale(dpr, dpr);
    var W = 40, H = 60, ox = 4;
    var X = function (x) { return ox + x * W; }, Y = function (y) { return y / E.BOY * H; };
    c.fillStyle = '#efe4cf'; c.fillRect(ox, 0, W, H);
    var koyu = '#3a302b';
    switch (k.tip) {
      case 'damla':
        c.fillStyle = E.RENKLER[k.renk]; c.beginPath(); c.arc(X(k.x), Y(k.y), Math.max(2.5, k.r * W), 0, Math.PI * 2); c.fill(); break;
      case 'serpme':
        c.fillStyle = E.RENKLER[k.renk];
        k.noktalar.forEach(function (n) { c.beginPath(); c.arc(X(n[0]), Y(n[1]), Math.max(2, n[2] * W), 0, Math.PI * 2); c.fill(); }); break;
      case 'igne': ok(c, X(k.x1), Y(k.y1), X(k.x2), Y(k.y2), koyu); break;
      case 'tarak': case 'gelgit': {
        var n = 0;
        for (var u = (k.ofset || 0); u <= (k.yon === 'dikey' ? 1 : E.BOY) + 1e-6; u += k.aralik) {
          if (u < 0.02) { n++; continue; }
          var ters = k.tip === 'gelgit' && (Math.round(((u - (k.ofset || 0)) / k.aralik)) & 1);
          if (k.yon === 'dikey') ters ? ok(c, X(u), H - 4, X(u), 4, koyu) : ok(c, X(u), 4, X(u), H - 4, koyu);
          else ters ? ok(c, X(1) - 3, Y(u), X(0) + 3, Y(u), koyu) : ok(c, X(0) + 3, Y(u), X(1) - 3, Y(u), koyu);
          n++;
        }
        break;
      }
      case 'dalga': {
        c.strokeStyle = koyu; c.lineWidth = 2; c.beginPath();
        for (var t = 0; t <= 1; t += 0.02) {
          if (k.yon === 'dikey') { var px = X(t), py = H / 2 + Math.sin(2 * Math.PI * t / k.boy) * 9; t ? c.lineTo(px, py) : c.moveTo(px, py); }
          else { var py2 = t * H, px2 = ox + W / 2 + Math.sin(2 * Math.PI * (t * E.BOY) / k.boy) * 9; t ? c.lineTo(px2, py2) : c.moveTo(px2, py2); }
        }
        c.stroke(); break;
      }
      case 'burgu': {
        c.strokeStyle = koyu; c.lineWidth = 2; c.beginPath();
        for (var a = 0; a < Math.PI * 5; a += 0.15) {
          var rr = 1 + a * 1.1, sx = X(k.x) + Math.cos(a) * rr, sy = Y(k.y) + Math.sin(a) * rr;
          a ? c.lineTo(sx, sy) : c.moveTo(sx, sy);
        }
        c.stroke(); break;
      }
    }
    c.strokeStyle = '#8a745f'; c.lineWidth = 1; c.strokeRect(ox + 0.5, 0.5, W - 1, H - 1);
  }

  function kartlariKur() {
    var kutu = $('kartlar'); kutu.innerHTML = '';
    bolum.kartlar.forEach(function (k, i) {
      var b = document.createElement('button');
      b.className = 'kart'; b.id = 'kart' + i;
      var cv = document.createElement('canvas'); simgeCiz(cv, k);
      b.appendChild(cv);
      b.appendChild(document.createTextNode(kartAdi(k)));
      b.onclick = function () { kartOyna(i); };
      kutu.appendChild(b);
    });
    kartDurumlari();
  }
  function kartDurumlari() {
    bolum.kartlar.forEach(function (k, i) {
      var b = $('kart' + i), sira = oynanan.indexOf(i);
      b.classList.toggle('kullanildi', sira >= 0);
      b.classList.toggle('vurgu', i === vurguKart);
      var rozet = b.querySelector('.sira');
      if (sira >= 0) { if (!rozet) { rozet = document.createElement('span'); rozet.className = 'sira'; b.appendChild(rozet); } rozet.textContent = sira + 1; }
      else if (rozet) rozet.remove();
    });
  }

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
    g.gain.linearRampToValueAtTime(guc, ses.currentTime + bas + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ses.currentTime + bas + sure);
    o.connect(g); g.connect(ses.destination);
    o.start(ses.currentTime + bas); o.stop(ses.currentTime + bas + sure + 0.05);
  }
  function kartSesi(k) {
    if (k.tip === 'damla' || k.tip === 'serpme') { nota(420, 0, 0.25, 0.18); nota(630, 0.04, 0.2, 0.06); }
    else { for (var i = 0; i < 4; i++) nota(300 + i * 60, i * 0.06, 0.18, 0.05, 'triangle'); }
  }
  function bitisSesi() { [392, 494, 587, 784, 988].forEach(function (f, i) { nota(f, i * 0.12, 0.9, 0.12); nota(f * 1.5, i * 0.12 + 0.05, 0.5, 0.03); }); }
  function titret(ms) { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

  // ---------- Hamleler ----------
  function kartOyna(i) {
    sesBaslat();
    if (bitti || anim) return;
    if (senCoz && !senCoz.oynuyor) { senCozDurdur(); }
    if (oynanan.indexOf(i) >= 0) { bilgi('Bu kartı zaten kullandın. Geri almak için ↶'); return; }
    oynanan.push(i);
    vurguKart = -1;
    kartDurumlari();
    kartSesi(bolum.kartlar[i]); titret(10);
    anim = { zaman: performance.now() };
  }

  function bitir() {
    bitti = true; senCozDurdur();
    var y = cozduruldu ? 0 : yildizSayisi(benzer);
    if (cozduruldu) kayit.anahtar[no] = true; else kayit.yildiz[no] = Math.max(kayit.yildiz[no] || 0, y);
    kayit.acik = Math.max(kayit.acik, Math.min(no + 1, BOLUMLER.length - 1));
    kayitYaz();
    bitisSesi(); titret(50);
    var s = '';
    if (cozduruldu) s = '<span class="bos">★★★</span>';
    else for (var j = 0; j < 3; j++) s += j < y ? '★' : '<span class="bos">★</span>';
    $('yildizGoster').innerHTML = s;
    $('sonucMetin').textContent = cozduruldu ? 'Usta gösterdi. Yıldız için kendin dene!'
      : y === 3 ? 'Kusursuz ebru! %' + Math.floor(benzer * 100)
      : '%' + Math.floor(benzer * 100) + ' benzerlik. 3 yıldız için %98 gerekli.';
    $('bitir').classList.remove('goster');
    $('alt').classList.add('bitti');
  }

  // Doğru yolda mıyız? (Boş tekneye uygulanan araçlar etkisizdir, sayılmaz.)
  function etkiliSira() {
    var l = [], boyaVar = false;
    oynanan.forEach(function (i) {
      var t = bolum.kartlar[i].tip;
      if (t === 'damla' || t === 'serpme') boyaVar = true;
      if (boyaVar || t === 'damla' || t === 'serpme') l.push(i);
    });
    return l;
  }
  function sonrakiDogru() {
    var e = etkiliSira();
    for (var y = 0; y < bolum.yollar.length; y++) {
      var yol = bolum.yollar[y], uyar = e.length <= yol.length;
      for (var k = 0; uyar && k < e.length; k++) if (yol[k] !== e[k]) uyar = false;
      if (uyar) return e.length < yol.length ? yol[e.length] : null;
    }
    return -1; // yoldan çıkıldı
  }

  $('geriAl').onclick = function () {
    senCozDurdur();
    if (bitti || anim || !oynanan.length) return;
    oynanan.pop(); vurguKart = -1; kartDurumlari(); tekneCiz(1); benzerlikGuncelle();
  };
  $('bastan').onclick = function () { bolumYukle(no); };
  $('ipucu').onclick = function () {
    senCozDurdur();
    if (bitti) return;
    var s = sonrakiDogru();
    if (s === -1) { bilgi('Yanlış yoldasın: son kartları geri al.'); return; }
    if (s === null) return;
    vurguKart = s; kartDurumlari();
    var el = $('kart' + s); if (el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };
  $('senCoz').onclick = function () {
    sesBaslat();
    if (bitti) return;
    if (senCoz) { senCozDurdur(); return; }
    if (sonrakiDogru() === -1) { oynanan = []; kartDurumlari(); tekneCiz(1); benzerlikGuncelle(); }
    cozduruldu = true;
    senCoz = {};
    $('senCoz').classList.add('aktif');
    senCozAdim();
  };
  function senCozAdim() {
    if (!senCoz || bitti) return;
    var s = sonrakiDogru();
    if (s === null || s === -1) { senCozDurdur(); return; }
    vurguKart = s; kartDurumlari();
    var el = $('kart' + s); if (el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    senCoz.z = setTimeout(function () {
      if (!senCoz) return;
      senCoz.oynuyor = true; kartOyna(s); senCoz.oynuyor = false;
      senCoz.z = setTimeout(senCozAdim, ANIM_MS + 350);
    }, 450);
  }
  function senCozDurdur() {
    if (senCoz) clearTimeout(senCoz.z);
    senCoz = null;
    var b = $('senCoz'); if (b) b.classList.remove('aktif');
  }
  tekne.addEventListener('pointerdown', function () { if (senCoz) { senCozDurdur(); bilgi('Sen çöz durdu, sıra sende.'); } });

  $('bitir').onclick = function () { if (!bitti && !anim && benzer >= ESIK[0]) bitir(); };
  $('hedefKutu').onclick = function () { perdeAc('hedefPerde'); };
  $('hedefKapat').onclick = function () { perdeKapat('hedefPerde'); };
  $('sonraki').onclick = function () {
    sesBaslat();
    if (no < BOLUMLER.length - 1) bolumYukle(no + 1); else { izgaraKur(); perdeAc('bolumPerde'); }
  };
  $('tekrar').onclick = function () { bolumYukle(no); };
  $('bolumler').onclick = function () { senCozDurdur(); izgaraKur(); perdeAc('bolumPerde'); };
  $('bolumKapat').onclick = function () { perdeKapat('bolumPerde'); };
  $('nasilAc').onclick = function () { perdeKapat('bolumPerde'); perdeAc('nasilPerde'); };
  $('nasilKapat').onclick = function () { perdeKapat('nasilPerde'); if (bolum.not) bilgi(bolum.not, 4000); };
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
  window.EbruDurum = function () {
    return { no: no, oynanan: oynanan.slice(), benzer: benzer, bitti: bitti, anim: !!anim, cozum: bolum.cozum.slice() };
  };

  bolumYukle(Math.min(kayit.son || 0, kayit.acik));
  requestAnimationFrame(dongu);
})();
