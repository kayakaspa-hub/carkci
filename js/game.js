(function () {
  'use strict';
  var E = window.CarkEngine;
  var BOLUMLER = window.CARKCI_BOLUMLER;
  var RENKLER = ['#d8572a', '#1f9e89', '#7b61c9', '#d4537e', '#2f7fd1', '#b8901a'];
  var KAYIT_ANAHTARI = 'carkci-ilerleme-v1';
  var ANIM_MS = 260;

  var tuval = document.getElementById('tuval');
  var ctx = tuval.getContext('2d');
  var $ = function (id) { return document.getElementById(id); };

  // ---------- İlerleme kaydı ----------
  function kayitOku() {
    try {
      var k = JSON.parse(localStorage.getItem(KAYIT_ANAHTARI));
      if (k && typeof k.acik === 'number') return k;
    } catch (e) {}
    return { acik: 0, yildiz: {}, son: 0 };
  }
  function kayitYaz() { try { localStorage.setItem(KAYIT_ANAHTARI, JSON.stringify(kayit)); } catch (e) {} }
  var kayit = kayitOku();

  // ---------- Oyun durumu ----------
  var no, bolum, yapi, durum, hedef, gecmis, hamle, gorsel, animBas, animBit, animZaman, ipucuCark, ipucuZaman, sarsCark, sarsZaman, bitti;

  function bolumYukle(n) {
    no = Math.max(0, Math.min(n, BOLUMLER.length - 1));
    bolum = BOLUMLER[no];
    yapi = E.kur(bolum);
    durum = bolum.baslangic.slice();
    hedef = bolum.hedef.slice();
    gecmis = [];
    hamle = 0;
    gorsel = durum.slice();
    animBas = gorsel.slice(); animBit = gorsel.slice(); animZaman = 0;
    ipucuCark = -1; sarsCark = -1; bitti = false;
    kayit.son = no; kayitYaz();
    $('seviyeNo').textContent = no + 1;
    $('seviyeAd').textContent = bolum.ad;
    $('par').textContent = bolum.par;
    gostergeGuncelle();
    boyutla();
    if (no === 0 && !kayit.nasilGoruldu) { kayit.nasilGoruldu = true; kayitYaz(); perdeAc('nasilPerde'); }
  }

  function gostergeGuncelle() { $('hamle').textContent = hamle; }

  // ---------- Çizim ölçeği ----------
  var olcek = 1, ox = 0, oy = 0, dpr = 1;
  function boyutla() {
    dpr = window.devicePixelRatio || 1;
    var w = tuval.clientWidth, h = tuval.clientHeight;
    tuval.width = Math.round(w * dpr); tuval.height = Math.round(h * dpr);
    if (!yapi) return;
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    yapi.carklar.forEach(function (c) {
      var r = c.r + E.MODUL * 1.4;
      minX = Math.min(minX, c.x - r); maxX = Math.max(maxX, c.x + r);
      minY = Math.min(minY, c.y - r); maxY = Math.max(maxY, c.y + r);
    });
    var pay = 24;
    olcek = Math.min((w - pay * 2) / (maxX - minX), (h - pay * 2) / (maxY - minY), 3.2);
    ox = w / 2 - ((minX + maxX) / 2) * olcek;
    oy = h / 2 - ((minY + maxY) / 2) * olcek;
  }
  window.addEventListener('resize', boyutla);

  // ---------- Çark çizimi ----------
  function disliYol(r, t, dis) {
    var p = new Path2D();
    var adim = (Math.PI * 2) / t;
    for (var i = 0; i < t; i++) {
      var a = i * adim;
      var ic = r - dis * 0.9, dis2 = r + dis;
      var noktalar = [
        [ic, a - adim * 0.5], [ic, a - adim * 0.28], [dis2, a - adim * 0.16],
        [dis2, a + adim * 0.16], [ic, a + adim * 0.28]
      ];
      noktalar.forEach(function (n, k) {
        var x = Math.cos(n[1]) * n[0], y = Math.sin(n[1]) * n[0];
        if (i === 0 && k === 0) p.moveTo(x, y); else p.lineTo(x, y);
      });
    }
    p.closePath();
    return p;
  }

  function carkCiz(c, simdi) {
    var renk = RENKLER[c.i % RENKLER.length];
    var r = c.r * olcek, dis = E.MODUL * 1.1 * olcek;
    var aci = (gorsel[c.i] / c.t) * Math.PI * 2;
    // Dişlerin birbirine geçiyormuş gibi görünmesi için komşu çarklara yarım diş kaydırma.
    var faz = (c.i % 2) * (Math.PI / c.t);
    var x = ox + c.x * olcek, y = oy + c.y * olcek;
    if (c.i === sarsCark && simdi - sarsZaman < 350) {
      x += Math.sin((simdi - sarsZaman) / 25) * 4 * (1 - (simdi - sarsZaman) / 350);
    }
    var hizali = durum[c.i] === hedef[c.i];

    ctx.save();
    ctx.translate(x, y);

    // İpucu parıltısı
    if (c.i === ipucuCark && simdi - ipucuZaman < 1800) {
      var nab = 0.5 + 0.5 * Math.sin((simdi - ipucuZaman) / 120);
      ctx.beginPath(); ctx.arc(0, 0, r + dis * 2.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 214, 102,' + (0.25 + nab * 0.35) + ')'; ctx.fill();
    }

    // Dönen gövde
    ctx.save();
    ctx.rotate(aci + faz);
    var govde = c.kilit ? '#8d8a84' : '#c8963e';
    var koyu = c.kilit ? '#5e5b56' : '#8a5f1f';
    ctx.fillStyle = govde; ctx.strokeStyle = koyu; ctx.lineWidth = Math.max(1, olcek * 0.8);
    var yol = disliYol(r, c.t, dis);
    ctx.fill(yol); ctx.stroke(yol);
    // İç halka ve delikler
    ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.strokeStyle = koyu; ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1;
    if (c.t >= 8) {
      var delik = c.t >= 12 ? 5 : 4;
      for (var k = 0; k < delik; k++) {
        var da = (k / delik) * Math.PI * 2 + Math.PI / delik;
        ctx.beginPath(); ctx.arc(Math.cos(da) * r * 0.5, Math.sin(da) * r * 0.5, r * 0.12, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(70, 45, 20, .28)'; ctx.fill();
      }
    }
    ctx.restore();

    // Hedef nokta (sabit, dönmez)
    var ha = (hedef[c.i] / c.t) * Math.PI * 2 - Math.PI / 2;
    var hx = Math.cos(ha) * r * 0.66, hy = Math.sin(ha) * r * 0.66, hr = Math.max(4, r * 0.11);
    ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(2, r * 0.045); ctx.strokeStyle = renk;
    ctx.fillStyle = hizali ? renk : '#fff8ea';
    ctx.fill(); ctx.stroke();

    // İbre (çarkla birlikte döner)
    var ia = aci - Math.PI / 2;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ia) * r * 0.8, Math.sin(ia) * r * 0.8);
    ctx.strokeStyle = renk; ctx.lineWidth = Math.max(3, r * 0.09); ctx.stroke();
    ctx.beginPath(); ctx.arc(Math.cos(ia) * r * 0.8, Math.sin(ia) * r * 0.8, Math.max(3, r * 0.07), 0, Math.PI * 2);
    ctx.fillStyle = renk; ctx.fill();

    // Göbek
    ctx.beginPath(); ctx.arc(0, 0, Math.max(6, r * 0.16), 0, Math.PI * 2);
    ctx.fillStyle = c.kilit ? '#4a4844' : '#6b4a32'; ctx.fill();
    if (c.kilit) {
      var s = Math.max(5, r * 0.1);
      ctx.fillStyle = '#f3e6cf';
      ctx.fillRect(-s * 0.7, -s * 0.2, s * 1.4, s * 1.1);
      ctx.beginPath(); ctx.arc(0, -s * 0.2, s * 0.5, Math.PI, 0);
      ctx.strokeStyle = '#f3e6cf'; ctx.lineWidth = Math.max(1.5, s * 0.25); ctx.stroke();
    }
    ctx.restore();
  }

  function ciz(simdi) {
    var w = tuval.width / dpr, h = tuval.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!yapi) return;
    // Animasyon ilerlemesi
    var t = animZaman ? Math.min(1, (simdi - animZaman) / ANIM_MS) : 1;
    var e = 1 - Math.pow(1 - t, 3);
    if (t < 1) {
      var tasma = Math.sin(t * Math.PI) * 0.08;
      gorsel = animBas.map(function (b, i) { var d = animBit[i] - b; return b + d * e + d * tasma * (1 - t); });
    } else {
      gorsel = animBit.slice();
      if (animZaman) { animZaman = 0; kazanmaKontrol(); }
    }
    yapi.carklar.forEach(function (c) { carkCiz(c, simdi); });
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
  function kilitSesi() { nota(140, 0, 0.15, 0.2, 'triangle'); }
  function muzikKutusu() {
    var ezgi = [784, 659, 784, 1047, 988, 784, 880, 1175];
    ezgi.forEach(function (f, i) { nota(f, i * 0.16, 0.9, 0.18); nota(f * 2, i * 0.16, 0.4, 0.04); });
  }

  // ---------- Etkileşim ----------
  function carkBul(px, py) {
    var en = -1, enD = Infinity;
    yapi.carklar.forEach(function (c) {
      var d = Math.hypot(px - (ox + c.x * olcek), py - (oy + c.y * olcek));
      if (d <= (c.r + E.MODUL) * olcek && d < enD) { en = c.i; enD = d; }
    });
    return en;
  }

  tuval.addEventListener('pointerdown', function (ev) {
    sesBaslat();
    if (bitti) return;
    var k = tuval.getBoundingClientRect();
    var g = carkBul(ev.clientX - k.left, ev.clientY - k.top);
    if (g < 0) return;
    if (yapi.carklar[g].kilit) { sarsCark = g; sarsZaman = performance.now(); kilitSesi(); titret(30); return; }
    gecmis.push(durum.slice());
    hamleYap(g, 1);
    hamle++; gostergeGuncelle();
    tikSesi(); titret(10);
    if (ipucuCark === g) ipucuCark = -1;
  });

  function hamleYap(g, yon) {
    var v = E.hamleVektoru(yapi, g);
    animBas = gorsel.slice();
    animBit = animBit.map(function (b, i) { return b + v[i] * yon; });
    durum = E.uygula(yapi, durum, g, yon);
    animZaman = performance.now();
  }

  function titret(ms) { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

  function kazanmaKontrol() {
    if (bitti) return;
    if (!durum.every(function (p, i) { return p === hedef[i]; })) return;
    bitti = true;
    var yildiz = hamle <= bolum.par ? 3 : hamle <= bolum.par + 3 ? 2 : 1;
    kayit.yildiz[no] = Math.max(kayit.yildiz[no] || 0, yildiz);
    kayit.acik = Math.max(kayit.acik, Math.min(no + 1, BOLUMLER.length - 1));
    kayitYaz();
    muzikKutusu(); titret(60);
    setTimeout(function () {
      var y = '';
      for (var i = 0; i < 3; i++) y += i < yildiz ? '★' : '<span class="bos">★</span>';
      $('yildizGoster').innerHTML = y;
      $('kazanMetin').textContent = hamle + ' hamlede çözdün. En az: ' + bolum.par + '.' +
        (yildiz < 3 ? ' 3 yıldız için ' + bolum.par + ' hamlede bitir.' : '');
      $('sonraki').textContent = no < BOLUMLER.length - 1 ? 'Sonraki bölüm' : 'Bölüm listesi';
      perdeAc('kazanPerde');
    }, 900);
  }

  $('geriAl').onclick = function () {
    if (bitti || !gecmis.length) return;
    var onceki = gecmis.pop();
    animBas = gorsel.slice();
    // Görsel açıyı en kısa yönden geri getir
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
    if (bitti) return;
    var s = E.coz(yapi, durum, hedef);
    if (s.ilkHamle === null || s.ilkHamle < 0) return;
    ipucuCark = s.ilkHamle; ipucuZaman = performance.now();
  };
  $('bolumler').onclick = function () { izgaraKur(); perdeAc('bolumPerde'); };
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
      d.innerHTML = (i + 1) + '<small>' + '★'.repeat(y) + '</small>';
      d.disabled = i > kayit.acik;
      d.onclick = function () { perdeKapat('bolumPerde'); bolumYukle(i); };
      iz.appendChild(d);
    });
  }

  // Otomatik testler için salt okunur durum bilgisi
  window.CarkciDurum = function () {
    return { no: no, ox: ox, oy: oy, olcek: olcek, carklar: yapi.carklar, durum: durum.slice(), hedef: hedef.slice(), hamle: hamle };
  };

  bolumYukle(Math.min(kayit.son || 0, kayit.acik));
  requestAnimationFrame(dongu);
})();
