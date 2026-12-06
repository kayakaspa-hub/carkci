(function () {
  'use strict';
  var H = window.HalkaMotor;
  var BOLUMLER = window.HALKA_BOLUMLER;
  var RENKLER = ['#ef5350', '#42a5f5', '#66bb6a', '#ffb300', '#ab47bc', '#ff7043', '#26c6da'];
  var KAYIT_ANAHTARI = 'halka-ilerleme-v1';
  var ACIKLIK = 46 * Math.PI / 180;      // açıklığın genişliği
  var ADIM_MS = 70;                      // dönerken bir adımın süresi
  var DUSME_MS = 380, UCMA_MS = 520;

  var tuval = document.getElementById('tuval');
  var ctx = tuval.getContext('2d');
  var $ = function (id) { return document.getElementById(id); };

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
  var no, bolum, yapi, durum, gecmis, hata, bitti, cozduruldu;
  var gorsel;          // her halkanın görsel açısı (adım biriminde, sürekli)
  var donme = {};      // i -> { bas, bit, zaman, sure }
  var dusenler = [];   // { k, zaman }
  var ucanlar = [];    // { i, zaman }
  var sarsilan = {};   // i -> zaman
  var parlayan = {};   // bağ k -> zaman (kilitleyen kelepçeler)
  var vurgu = null;    // { i, zaman }
  var senCoz = null;
  var poz = [];        // halkaların ekrandaki merkezleri

  function bolumYukle(n) {
    senCozDurdur();
    no = Math.max(0, Math.min(n, BOLUMLER.length - 1));
    bolum = BOLUMLER[no];
    yapi = H.kur(bolum);
    durum = H.baslangic(yapi);
    gecmis = []; hata = 0; bitti = false; cozduruldu = false;
    gorsel = durum.g.slice();
    donme = {}; dusenler = []; ucanlar = []; sarsilan = {}; parlayan = {}; vurgu = null;
    kayit.son = no; kayitYaz();
    $('seviyeNo').textContent = no + 1;
    $('alt').classList.remove('bitti');
    gostergeler();
    boyutla();
    if (no === 0 && !kayit.nasilGoruldu) { kayit.nasilGoruldu = true; kayitYaz(); perdeAc('nasilPerde'); }
    else if (no === 3 && !kayit.kapaliGoruldu) { kayit.kapaliGoruldu = true; kayitYaz(); bilgi('Kapalı halkaların açıklığı yok: tuttukları halkalar kurtulunca kendiliğinden uçarlar.', 5500); }
  }

  function gostergeler() {
    $('kalan').textContent = durum.var.filter(Boolean).length;
    $('hata').textContent = hata;
  }

  var bilgiZ = null;
  function bilgi(metin, sure) {
    var el = $('bilgi'); el.textContent = metin; el.classList.add('acik');
    clearTimeout(bilgiZ); bilgiZ = setTimeout(function () { el.classList.remove('acik'); }, sure || 3000);
  }

  // ---------- Ölçek ----------
  var S = 60, R = 20, W = 6, dpr = 1, merkezX = 0, merkezY = 0;
  function boyutla() {
    dpr = window.devicePixelRatio || 1;
    var w = tuval.clientWidth, h = tuval.clientHeight;
    tuval.width = Math.round(w * dpr); tuval.height = Math.round(h * dpr);
    if (!bolum) return;
    var ks = bolum.halkalar.map(H.konum);
    var minX = Math.min.apply(null, ks.map(function (k) { return k.x; })), maxX = Math.max.apply(null, ks.map(function (k) { return k.x; }));
    var minY = Math.min.apply(null, ks.map(function (k) { return k.y; })), maxY = Math.max.apply(null, ks.map(function (k) { return k.y; }));
    S = Math.min((w - 24) / (maxX - minX + 1), (h - 24) / (maxY - minY + 1), 150);
    R = S * 0.37; W = Math.max(4, R * 0.24);
    merkezX = w / 2; merkezY = h / 2;
    var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    poz = ks.map(function (k) { return { x: merkezX + (k.x - cx) * S, y: merkezY + (k.y - cy) * S }; });
  }
  window.addEventListener('resize', boyutla);

  // ---------- Renk yardımcıları ----------
  function karistir(hex, hedef, oran) {
    var a = parseInt(hex.slice(1), 16), b = parseInt(hedef.slice(1), 16);
    var r = Math.round(((a >> 16) & 255) * (1 - oran) + ((b >> 16) & 255) * oran);
    var g = Math.round(((a >> 8) & 255) * (1 - oran) + ((b >> 8) & 255) * oran);
    var bl = Math.round((a & 255) * (1 - oran) + (b & 255) * oran);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  // ---------- Çizim ----------
  function halkaCiz(i, x, y, olcek, alfa, simdi) {
    var h = bolum.halkalar[i], renk = RENKLER[h.renk];
    var r = R * olcek, w = W * olcek;
    ctx.save();
    ctx.globalAlpha = alfa;
    // İpucu / sen çöz parıltısı
    if (vurgu && vurgu.i === i && durum.var[i]) {
      var n = 0.5 + 0.5 * Math.sin((simdi - vurgu.zaman) / 120);
      ctx.beginPath(); ctx.arc(x, y, r + w * (1.4 + n), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 190, 60,' + (0.18 + n * 0.25) + ')'; ctx.fill();
    }
    var bas, bit;
    if (h.kapali) { bas = 0; bit = Math.PI * 2; }
    else {
      var a = gorsel[i] * Math.PI * 2 / H.ADIM;
      bas = a + ACIKLIK / 2; bit = a + Math.PI * 2 - ACIKLIK / 2;
    }
    ctx.lineCap = 'round';
    // gölge
    ctx.beginPath(); ctx.arc(x, y + w * 0.35, r, bas, bit);
    ctx.strokeStyle = 'rgba(120, 80, 40, .16)'; ctx.lineWidth = w; ctx.stroke();
    // gövde
    ctx.beginPath(); ctx.arc(x, y, r, bas, bit);
    ctx.strokeStyle = karistir(renk, '#000000', 0.12); ctx.lineWidth = w; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r, bas, bit);
    ctx.strokeStyle = renk; ctx.lineWidth = w * 0.78; ctx.stroke();
    // parlaklık
    ctx.beginPath(); ctx.arc(x, y, r - w * 0.14, bas + 0.08, bit - 0.08);
    ctx.strokeStyle = karistir(renk, '#ffffff', 0.55); ctx.lineWidth = w * 0.22; ctx.stroke();
    ctx.restore();
  }

  function kelepceCiz(k, simdi, dusme) {
    var b = yapi.baglar[k], A = poz[b.sahip], B = poz[b.tutulan];
    var renk = RENKLER[bolum.halkalar[b.sahip].renk];
    var dx = A.x - B.x, dy = A.y - B.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    var px = B.x + ux * R, py = B.y + uy * R;        // tutulan halkanın kenarındaki nokta
    var sx = A.x - ux * R, sy = A.y - uy * R;        // sahibin kenarı
    ctx.save();
    if (dusme !== undefined) {
      var t = dusme, e = t * t;
      ctx.globalAlpha = 1 - t;
      ctx.translate(px, py); ctx.rotate(t * 2.5); ctx.translate(-px, -py);
      ctx.translate(-ux * S * 0.25 * t, S * 0.9 * e);
    }
    var vurgulu = parlayan[k] && simdi - parlayan[k] < 900;
    var nab = vurgulu ? 0.5 + 0.5 * Math.sin((simdi - parlayan[k]) / 70) : 0;
    // sap
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(px, py);
    ctx.strokeStyle = karistir(renk, '#000000', 0.15); ctx.lineWidth = W * 0.62; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(px, py);
    ctx.strokeStyle = renk; ctx.lineWidth = W * 0.42; ctx.stroke();
    // kelepçe (tutulan halkanın kenarına sarılı)
    ctx.translate(px, py); ctx.rotate(Math.atan2(uy, ux));
    var kal = W * 1.75, gen = W * 1.35;
    if (vurgulu) { ctx.beginPath(); ctx.arc(0, 0, kal * (0.9 + nab * 0.4), 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,60,60,' + (0.25 + nab * 0.3) + ')'; ctx.fill(); }
    ctx.fillStyle = karistir(renk, '#000000', 0.18);
    yuvarlakDik(-kal / 2, -gen / 2, kal, gen, W * 0.35); ctx.fill();
    ctx.fillStyle = renk;
    yuvarlakDik(-kal / 2 + W * 0.12, -gen / 2 + W * 0.12, kal - W * 0.24, gen - W * 0.3, W * 0.28); ctx.fill();
    ctx.fillStyle = karistir(renk, '#ffffff', 0.45);
    ctx.fillRect(-kal / 2 + W * 0.3, -gen / 2 + W * 0.18, kal - W * 0.6, W * 0.16);
    ctx.restore();
  }
  function yuvarlakDik(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function ciz(simdi) {
    var w = tuval.width / dpr, h = tuval.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!bolum) return;
    // dönme animasyonları
    Object.keys(donme).forEach(function (i) {
      var d = donme[i], t = Math.min(1, (simdi - d.zaman) / d.sure);
      var e = t < 1 ? 1 - Math.pow(1 - t, 2) : 1;
      gorsel[i] = d.bas + (d.bit - d.bas) * e;
      if (t >= 1) delete donme[i];
    });
    // halkalar
    bolum.halkalar.forEach(function (hk, i) {
      if (!durum.var[i]) return;
      var p = poz[i], x = p.x;
      if (sarsilan[i] && simdi - sarsilan[i] < 380) { var s = (simdi - sarsilan[i]) / 380; x += Math.sin(s * 28) * W * 0.9 * (1 - s); }
      halkaCiz(i, x, p.y, 1, 1, simdi);
    });
    // uçan halkalar
    ucanlar = ucanlar.filter(function (u) {
      var t = (simdi - u.zaman) / UCMA_MS;
      if (t < 0) { halkaCiz(u.i, poz[u.i].x, poz[u.i].y, 1, 1, simdi); return true; }
      if (t >= 1) return false;
      var p = poz[u.i], dx = p.x - merkezX, dy = p.y - merkezY, L = Math.hypot(dx, dy) || 1;
      var e = t * t;
      halkaCiz(u.i, p.x + dx / L * S * 2.5 * e, p.y + dy / L * S * 2.5 * e - S * 0.6 * Math.sin(t * Math.PI), 1 + t * 0.5, 1 - t, simdi);
      return true;
    });
    // kelepçeler
    yapi.baglar.forEach(function (b, k) { if (durum.aktif[k]) kelepceCiz(k, simdi); });
    dusenler = dusenler.filter(function (d) {
      var t = (simdi - d.zaman) / DUSME_MS;
      if (t < 0) { kelepceCiz(d.k, simdi); return true; }
      if (t >= 1) return false;
      kelepceCiz(d.k, simdi, t);
      return true;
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
  var seri = 0, seriZaman = 0;
  function klikSesi(gecikme) { nota(1200, gecikme, 0.05, 0.1, 'triangle'); nota(600, gecikme + 0.02, 0.08, 0.08, 'triangle'); }
  function pitSesi(gecikme) {
    var f = 520 * Math.pow(1.122, Math.min(seri, 12));
    nota(f, gecikme, 0.18, 0.16); nota(f * 2, gecikme + 0.03, 0.12, 0.05);
  }
  function kilitSesi() { nota(150, 0, 0.18, 0.22, 'triangle'); nota(110, 0.06, 0.18, 0.18, 'triangle'); }
  function bitisSesi() { [523, 659, 784, 1047, 1319].forEach(function (f, i) { nota(f, i * 0.1, 0.6, 0.14); }); }
  function titret(ms) { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

  // ---------- Hamle ----------
  function dokun(i, kayitla) {
    if (bitti) return;
    var sonuc = H.dokun(yapi, durum, i);
    if (sonuc.sonuc === 'yok') return;
    var simdi = performance.now();
    if (sonuc.sonuc === 'kilitli') {
      sarsilan[i] = simdi;
      (sonuc.kilitleyen || []).forEach(function (k) { parlayan[k] = simdi; });
      hata++; gostergeler(); kilitSesi(); titret(40); seri = 0;
      if (hata === 1 && no < 3) bilgi(bolum.halkalar[i].kapali ? 'Kapalı halka dönemez; tuttuğu halkalar kurtulunca kendiliğinden uçar.' : 'Bu halka kilitli: kendi kelepçesi hâlâ başka bir halkayı tutuyor.');
      return;
    }
    if (kayitla !== false) gecmis.push({ durum: durum, hata: hata });
    var sure = sonuc.adim * ADIM_MS + 60;
    donme[i] = { bas: gorsel[i], bit: gorsel[i] + sonuc.adim, zaman: simdi, sure: sure };
    durum = sonuc.durum;
    // kelepçe düşer, ardından bağı kalmayan halkalar uçar
    dusenler.push({ k: sonuc.dusen, zaman: simdi + sure });
    if (simdi - seriZaman > 1500) seri = 0;
    seriZaman = simdi;
    klikSesi(sure / 1000);
    sonuc.giden.forEach(function (g, n) { ucanlar.push({ i: g, zaman: simdi + sure + 90 + n * 80 }); pitSesi(sure / 1000 + 0.09 + n * 0.08); seri++; });
    titret(12);
    if (vurgu && vurgu.i === i) vurgu = null;
    gostergeler();
    if (H.bitti(durum)) bitir(sure + 400);
  }

  function bitir(gecikme) {
    bitti = true; senCozDurdur();
    var yildiz = 0;
    if (cozduruldu) kayit.anahtar[no] = true;
    else { yildiz = hata === 0 ? 3 : hata <= 2 ? 2 : 1; kayit.yildiz[no] = Math.max(kayit.yildiz[no] || 0, yildiz); }
    kayit.acik = Math.max(kayit.acik, Math.min(no + 1, BOLUMLER.length - 1));
    kayitYaz();
    setTimeout(function () {
      bitisSesi(); titret(50);
      var y = '';
      if (cozduruldu) y = '<span class="bos">★★★</span>';
      else for (var j = 0; j < 3; j++) y += j < yildiz ? '★' : '<span class="bos">★</span>';
      $('yildizGoster').innerHTML = y;
      $('sonucMetin').textContent = cozduruldu ? 'Oyun çözdü. Yıldız için kendin dene!'
        : hata === 0 ? 'Hatasız! ' + bolum.ad + ' tamam.' : hata + ' kilitli halkaya dokundun.';
      $('alt').classList.add('bitti');
    }, gecikme);
  }

  // ---------- Dokunma ----------
  tuval.addEventListener('pointerdown', function (ev) {
    sesBaslat();
    if (senCoz) { senCozDurdur(); bilgi('Sen çöz durdu, sıra sende.'); return; }
    var r = tuval.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    var en = -1, enD = Infinity;
    bolum.halkalar.forEach(function (h, i) {
      if (!durum.var[i]) return;
      var d = Math.hypot(x - poz[i].x, y - poz[i].y);
      if (d < R * 1.3 && d < enD) { en = i; enD = d; }
    });
    if (en >= 0) dokun(en);
  });

  // ---------- Butonlar ----------
  $('geriAl').onclick = function () {
    senCozDurdur();
    if (bitti || !gecmis.length) return;
    var o = gecmis.pop();
    durum = o.durum; gorsel = durum.g.slice(); donme = {}; dusenler = []; ucanlar = [];
    gostergeler(); klikSesi(0);
  };
  $('bastan').onclick = function () { bolumYukle(no); };
  $('ipucu').onclick = function () {
    senCozDurdur();
    if (bitti) return;
    for (var i = 0; i < bolum.halkalar.length; i++) if (H.serbest(yapi, durum, i)) { vurgu = { i: i, zaman: performance.now() }; return; }
  };
  $('senCoz').onclick = function () {
    sesBaslat();
    if (bitti) return;
    if (senCoz) { senCozDurdur(); return; }
    cozduruldu = true;
    senCoz = {};
    $('senCoz').classList.add('aktif');
    senCozAdim();
  };
  function senCozAdim() {
    if (!senCoz) return;
    var i = -1;
    for (var k = 0; k < bolum.halkalar.length; k++) if (H.serbest(yapi, durum, k)) { i = k; break; }
    if (i < 0) { senCozDurdur(); return; }
    vurgu = { i: i, zaman: performance.now() };
    senCoz.z = setTimeout(function () {
      if (!senCoz) return;
      dokun(i);
      if (!senCoz) return;
      senCoz.z = setTimeout(senCozAdim, 320);
    }, 260);
  }
  function senCozDurdur() {
    if (senCoz) clearTimeout(senCoz.z);
    senCoz = null;
    var b = $('senCoz'); if (b) b.classList.remove('aktif');
  }

  $('sonraki').onclick = function () {
    sesBaslat();
    if (no < BOLUMLER.length - 1) bolumYukle(no + 1); else { izgaraKur(); perdeAc('bolumPerde'); }
  };
  $('tekrar').onclick = function () { bolumYukle(no); };
  $('bolumler').onclick = function () { senCozDurdur(); izgaraKur(); perdeAc('bolumPerde'); };
  $('bolumKapat').onclick = function () { perdeKapat('bolumPerde'); };
  $('nasilAc').onclick = function () { perdeKapat('bolumPerde'); perdeAc('nasilPerde'); };
  $('nasilKapat').onclick = function () { perdeKapat('nasilPerde'); };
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
  window.HalkaDurum = function () {
    return { no: no, poz: poz, var: durum.var.slice(), hata: hata, bitti: bitti, senCoz: !!senCoz,
      serbest: bolum.halkalar.map(function (h, i) { return H.serbest(yapi, durum, i); }) };
  };

  bolumYukle(Math.min(kayit.son || 0, kayit.acik));
  requestAnimationFrame(dongu);
})();
