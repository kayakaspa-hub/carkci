// Takımyıldız — rahatlatıcı müzik ve sesler (WebAudio ile oyunun içinde üretilir, ses dosyası yok)
(function (root) {
  'use strict';
  var ctx = null, ana, muzikBus, efektBus, yanki, calisiyor = false, zamanlayici = 0;
  var muzikAcik = true, efektAcik = true;
  var MUZIK_SES = 1.0, EFEKT_SES = 1.9;
  // Do majör pentatonik (C D E G A) — hangi notalar birlikte çalsa uyumlu
  var PENTA = [0, 2, 4, 7, 9];
  // Akor dizisi: Fmaj7 – Am7 – Cmaj7 – G6sus (yarım ton, C4=60 MIDI)
  var AKORLAR = [[53, 57, 60, 64], [57, 60, 64, 67], [48, 55, 59, 64], [55, 60, 62, 64]];
  var akorNo = 0, sonrakiAkor = 0, siradakiCan = 0;

  function frek(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function pentaNota(adim, taban) { // adim: 0,1,2... pentatonik basamak
    var okt = Math.floor(adim / 5), d = ((adim % 5) + 5) % 5;
    return (taban || 72) + okt * 12 + PENTA[d];
  }

  function kur() {
    if (ctx) return true;
    // Telefonda çıtırtıyı önlemek için büyük ses tamponu (oyun seslerinde gecikme fark edilmez)
    var AC = window.AudioContext || window.webkitAudioContext;
    try { ctx = new AC({ latencyHint: 'playback' }); } catch (e) { try { ctx = new AC(); } catch (e2) { return false; } }
    // Çıkış: sınırlayıcı (taşmayı engeller) -> ana ses
    var sinir = ctx.createDynamicsCompressor();
    sinir.threshold.value = -9; sinir.knee.value = 6; sinir.ratio.value = 12; sinir.attack.value = 0.003; sinir.release.value = 0.25;
    ana = ctx.createGain(); ana.gain.value = 1; ana.connect(sinir); sinir.connect(ctx.destination);
    // Gürültüsüz yumuşak yankı: geri beslemeli iki gecikme hattı, geri beslemede alçak geçiren filtre
    yanki = ctx.createGain(); yanki.gain.value = 1;
    var yCikis = ctx.createGain(); yCikis.gain.value = 0.3; yCikis.connect(ana);
    [[0.143, 0.47, -0.6], [0.211, 0.43, 0.6], [0.293, 0.38, 0]].forEach(function (h) {
      var d = ctx.createDelay(1); d.delayTime.value = h[0];
      var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1900;
      var g = ctx.createGain(); g.gain.value = h[1];
      yanki.connect(d); d.connect(f); f.connect(g); g.connect(d);
      var o = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (o) { o.pan.value = h[2]; f.connect(o); o.connect(yCikis); } else f.connect(yCikis);
    });
    muzikBus = ctx.createGain(); muzikBus.gain.value = muzikAcik ? MUZIK_SES : 0; muzikBus.connect(ana); muzikBus.connect(yanki);
    efektBus = ctx.createGain(); efektBus.gain.value = efektAcik ? EFEKT_SES : 0; efektBus.connect(ana); efektBus.connect(yanki);
    return true;
  }

  // Yumuşak pad sesi: hafif kaydırılmış iki osilatör + alçak geçiren filtre
  function pad(nota, bas, sure, hacim) {
    var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 760; f.Q.value = 0.3;
    var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, bas);
    g.gain.linearRampToValueAtTime(hacim, bas + sure * 0.35);
    g.gain.linearRampToValueAtTime(hacim * 0.8, bas + sure * 0.7);
    g.gain.linearRampToValueAtTime(0.0001, bas + sure);
    [-6, 6].forEach(function (sap) {
      var o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = frek(nota); o.detune.value = sap;
      o.connect(f); o.start(bas); o.stop(bas + sure + 0.1);
    });
    f.connect(g); g.connect(muzikBus);
  }

  // Çan / kristal sesi
  function can(nota, bas, hacim, hedef, uzun) {
    var g = ctx.createGain(), d = uzun || 2.2;
    g.gain.setValueAtTime(0.0001, bas); g.gain.exponentialRampToValueAtTime(hacim, bas + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, bas + d);
    var o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = frek(nota);
    var o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = frek(nota) * 2.01;
    var g2 = ctx.createGain(); g2.gain.value = frek(nota) > 1200 ? 0.06 : 0.12; // yumuşak üst ton
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(hedef || efektBus);
    o1.start(bas); o2.start(bas); o1.stop(bas + d + 0.1); o2.stop(bas + d + 0.1);
  }

  // Arka plan döngüsü: ileriye doğru zamanlama
  function zamanla() {
    if (!ctx || !calisiyor) return;
    var t = ctx.currentTime;
    while (sonrakiAkor < t + 1.5) {
      var a = AKORLAR[akorNo % AKORLAR.length], s = Math.max(sonrakiAkor, t + 0.05);
      a.forEach(function (n, i) { pad(n, s + i * 0.08, 9.5, i === 0 ? 0.05 : 0.035); });
      pad(a[0] - 12, s, 9.5, 0.04); // derin bas
      sonrakiAkor = s + 8; akorNo++;
    }
    // Ara sıra uzaktan gelen tek tük çan notaları
    while (siradakiCan < t + 1.5) {
      var s2 = Math.max(siradakiCan, t + 0.05);
      can(pentaNota(5 + Math.floor(Math.random() * 7), 72), s2, 0.025, muzikBus, 3);
      siradakiCan = s2 + 2.5 + Math.random() * 3.5;
    }
  }

  var M = {
    baslat: function () {
      if (!kur()) return;
      if (ctx.state === 'suspended') ctx.resume();
      if (calisiyor) return;
      calisiyor = true;
      sonrakiAkor = ctx.currentTime + 0.1; siradakiCan = ctx.currentTime + 3;
      zamanla(); zamanlayici = setInterval(zamanla, 400);
    },
    // Açılışta beliren her yıldız için küçük bir çan
    yildizBelirdi: function (i) {
      if (!ctx) return;
      can(pentaNota(5 + (i * 3) % 10, 72), ctx.currentTime, 0.035, efektBus, 1.4);
    },
    // Her bağlantıda farklı bir nota/küçük ezgi. adim: kaçıncı bağlantı, toplam: bölümdeki çözüm çizgisi sayısı
    baglanti: function (adim, toplam, bolum) {
      if (!ctx) return;
      var t = ctx.currentTime;
      // Bölüm ilerledikçe yükselen ama her bölümde farklı dolaşan bir ezgi
      var ilerleme = Math.round((adim / Math.max(1, toplam)) * 7);
      var sus = [0, 2, -1, 1, 3, 0, 2, 4, 1, 3][(adim + bolum * 3) % 10];
      var n = pentaNota(ilerleme + sus + 2, 67);
      can(n, t, 0.12);
      can(n + (adim % 2 ? 7 : 4), t + 0.16, 0.06);
    },
    // Bir renk tamamlanınca o renge özel akor (arpej)
    renkTamam: function (renk) {
      if (!ctx) return;
      var t = ctx.currentTime, kok = [0, 2, 4, 5, 7, 9, 11][renk % 7];
      var a = [60 + kok, 64 + kok, 67 + kok, 72 + kok];
      // Pentatonik dışına düşen notaları en yakın uyumlu notaya kaydır
      a = a.map(function (m) { var d = ((m % 12) + 12) % 12; while (PENTA.indexOf(d) < 0) { m--; d = ((m % 12) + 12) % 12; } return m; });
      a.forEach(function (m, i) { can(m, t + i * 0.11, 0.09, efektBus, 2.8); });
    },
    // Son dokunuş: kapanış melodisi
    bitti: function () {
      if (!ctx) return;
      var t = ctx.currentTime;
      var ezgi = [72, 76, 79, 81, 79, 84, 86, 88];
      ezgi.forEach(function (m, i) { can(m, t + i * 0.17, 0.1, efektBus, 2.6); });
      [60, 64, 67, 72].forEach(function (m) { pad(m, t + 0.4, 4.5, 0.06); });
      can(96, t + ezgi.length * 0.17 + 0.1, 0.06, efektBus, 4);
    },
    // Hata: rahatsız etmeyen, yumuşak ve alçak bir ses
    hata: function () {
      if (!ctx) return;
      var t = ctx.currentTime, g = ctx.createGain(), o = ctx.createOscillator();
      o.type = 'sine'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(165, t + 0.35);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      o.connect(g); g.connect(efektBus); o.start(t); o.stop(t + 0.5);
    },
    sil: function () { if (ctx) can(62, ctx.currentTime, 0.05, efektBus, 0.8); },
    muzik: function (acik) {
      muzikAcik = acik;
      if (muzikBus) muzikBus.gain.setTargetAtTime(acik ? MUZIK_SES : 0, ctx.currentTime, 0.3);
    },
    efekt: function (acik) {
      efektAcik = acik;
      if (efektBus) efektBus.gain.setTargetAtTime(acik ? EFEKT_SES : 0, ctx.currentTime, 0.05);
    },
    durum: function () { return { calisiyor: calisiyor, muzik: muzikAcik, efekt: efektAcik, ctx: ctx ? ctx.state : null }; }
  };
  root.Muzik = M;
})(this);
