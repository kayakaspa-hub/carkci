(function () {
  'use strict';
  var BOLUMLER = window.KELIME_BOLUMLER;
  var KAYIT_ANAHTARI = 'kelime-sandigi-v2';
  var CAN = 3, HARF_AC = 10, KELIME_AC = 25, BASLANGIC_ALTIN = 40;
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Kayıt ----------
  function kayitOku() {
    try {
      var k = JSON.parse(localStorage.getItem(KAYIT_ANAHTARI));
      if (k && typeof k.acik === 'number') { k.yildiz = k.yildiz || {}; if (typeof k.altin !== 'number') k.altin = BASLANGIC_ALTIN; return k; }
    } catch (e) {}
    return { acik: 0, yildiz: {}, son: 0, altin: BASLANGIC_ALTIN };
  }
  function kayitYaz() { try { localStorage.setItem(KAYIT_ANAHTARI, JSON.stringify(kayit)); } catch (e) {} }
  var kayit = kayitOku();

  // ---------- Durum ----------
  // hucre: { harf (doğru harf), tas: taş no | -1, sabit: joker açtı, kilitli: doğru kelimenin parçası, kelimeler: [kelime no] }
  // kelime: { kelime, hucreler: ["x,y", ...], yon, cozuldu }
  // tas: { harf, kullanildi }
  var no, bolum, hucreler, kelimeler, taslar, secili, can, bitti, kilit;

  function karistir(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function bolumYukle(n) {
    no = Math.max(0, Math.min(n, BOLUMLER.length - 1));
    bolum = BOLUMLER[no];
    hucreler = {}; kelimeler = [];
    bolum.yerlesim.forEach(function (p, ki) {
      var liste = [];
      for (var i = 0; i < p.kelime.length; i++) {
        var x = p.x + (p.yon === 'y' ? i : 0), y = p.y + (p.yon === 'd' ? i : 0), a = x + ',' + y;
        if (!hucreler[a]) hucreler[a] = { harf: p.kelime[i], tas: -1, sabit: false, kilitli: false, kelimeler: [] };
        hucreler[a].kelimeler.push(ki);
        liste.push(a);
      }
      kelimeler.push({ kelime: p.kelime, hucreler: liste, yon: p.yon, cozuldu: false });
    });
    // Her hücre için bir harf taşı (kesişimdeki harf bir kez)
    var harfler = Object.keys(hucreler).map(function (a) { return hucreler[a].harf; });
    for (var d = 0; d < 20; d++) {
      karistir(harfler);
      var dizi = harfler.join('');
      if (!kelimeler.some(function (k) { return k.kelime.length > 2 && dizi.indexOf(k.kelime) >= 0; })) break;
    }
    taslar = harfler.map(function (h) { return { harf: h, kullanildi: false }; });
    secili = 0; can = CAN; bitti = false; kilit = false;
    kayit.son = no; kayitYaz();
    $('seviyeNo').textContent = (no + 1) + ' / ' + BOLUMLER.length;
    $('temaAd').textContent = bolum.tema;
    $('alt').classList.remove('bitti', 'kaybetti');
    $('tekrar').textContent = '⟲';
    ciz();
    boyutla();
    if (no === 0 && !kayit.nasilGoruldu) { kayit.nasilGoruldu = true; kayitYaz(); perdeAc('nasilPerde'); }
  }

  var bilgiZ = null;
  function bilgi(metin, sure) {
    var el = $('bilgi'); el.textContent = metin; el.classList.add('acik');
    clearTimeout(bilgiZ); bilgiZ = setTimeout(function () { el.classList.remove('acik'); }, sure || 2500);
  }

  // ---------- Boyutlar ----------
  // Izgara kutusu (--k) ve harf taşı (--t) boyutu: taşlar küçüldükçe ızgaraya yer açılır.
  function boyutla() {
    var kok = document.documentElement.style;
    var w = Math.min(window.innerWidth, 520);
    var kGen = Math.min(54, Math.floor((w - 24 - (bolum.w - 1) * 4) / bolum.w));
    var t = Math.min(46, Math.floor((w - 20) / 8) - 6), k = 24;
    for (; t >= 26; t -= 2) {
      kok.setProperty('--t', t + 'px');
      kok.setProperty('--k', '8px');
      var alan = $('kelimeler').clientHeight - 12;
      k = Math.min(kGen, Math.floor((alan - (bolum.h - 1) * 4) / bolum.h));
      if (k >= 34) break;
    }
    kok.setProperty('--k', Math.max(20, k) + 'px');
  }
  window.addEventListener('resize', function () { if (bolum) boyutla(); });

  // ---------- Çizim ----------
  function imlecHucresi() {
    if (secili < 0 || !kelimeler[secili] || kelimeler[secili].cozuldu) return null;
    var k = kelimeler[secili];
    for (var i = 0; i < k.hucreler.length; i++) if (hucreler[k.hucreler[i]].tas < 0) return k.hucreler[i];
    return null;
  }
  function ciz(parlayan) {
    var iz = $('kelimeler'); iz.innerHTML = '';
    var g = document.createElement('div');
    g.className = 'izgara';
    g.style.gridTemplateColumns = 'repeat(' + bolum.w + ', var(--k))';
    var seciliSet = {};
    if (!bitti && secili >= 0 && kelimeler[secili] && !kelimeler[secili].cozuldu) kelimeler[secili].hucreler.forEach(function (a) { seciliSet[a] = true; });
    var imlec = bitti ? null : imlecHucresi();
    for (var y = 0; y < bolum.h; y++) for (var x = 0; x < bolum.w; x++) {
      var a = x + ',' + y, h = hucreler[a], el = document.createElement('div');
      if (!h) { el.className = 'hucre'; g.appendChild(el); continue; }
      el.className = 'kutu'; el.id = 'h' + x + '_' + y;
      if (h.kilitli) { el.classList.add('kilitli'); el.textContent = h.harf; }
      else if (h.tas >= 0) { el.textContent = taslar[h.tas].harf; el.classList.add(h.sabit ? 'sabit' : 'dolu'); }
      if (seciliSet[a] && !h.kilitli) el.classList.add('secili');
      if (a === imlec) el.classList.add('imlec');
      if (parlayan && parlayan[a] !== undefined) { el.classList.add('parla'); el.style.animationDelay = (parlayan[a] * 0.05) + 's'; }
      (function (a) { el.onclick = function () { hucreDokun(a); }; })(a);
      g.appendChild(el);
    }
    iz.appendChild(g);
    var hv = $('havuz'); hv.innerHTML = '';
    taslar.forEach(function (t, ti) {
      var b = document.createElement('button');
      b.className = 'tas' + (t.kullanildi ? ' kullanildi' : '');
      b.textContent = t.harf; b.id = 'tas' + ti;
      b.onclick = function () { tasDokun(ti); };
      hv.appendChild(b);
    });
    var c = '';
    for (var i = 0; i < CAN; i++) c += i < can ? '❤️' : '<span class="bos">❤️</span>';
    $('canlar').innerHTML = c;
    $('altin').textContent = kayit.altin;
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
    g.gain.linearRampToValueAtTime(guc, ses.currentTime + bas + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, ses.currentTime + bas + sure);
    o.connect(g); g.connect(ses.destination);
    o.start(ses.currentTime + bas); o.stop(ses.currentTime + bas + sure + 0.05);
  }
  function tikSesi() { nota(900, 0, 0.05, 0.08, 'triangle'); }
  function dogruSesi() { [523, 659, 784, 1047].forEach(function (f, i) { nota(f, i * 0.07, 0.3, 0.12); }); }
  function yanlisSesi() { nota(220, 0, 0.18, 0.18, 'square'); nota(165, 0.12, 0.25, 0.16, 'square'); }
  function bitisSesi() { [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { nota(f, i * 0.1, 0.7, 0.12); nota(f / 2, i * 0.1, 0.5, 0.05); }); }
  function titret(ms) { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

  // ---------- Yardımcılar ----------
  function ilkCozulmemis(bas) {
    for (var k = 0; k < kelimeler.length; k++) { var i = (bas + k) % kelimeler.length; if (!kelimeler[i].cozuldu) return i; }
    return -1;
  }
  function dolu(k) { return k.hucreler.every(function (a) { return hucreler[a].tas >= 0 || hucreler[a].kilitli; }); }
  function yazilan(k) { return k.hucreler.map(function (a) { var h = hucreler[a]; return h.kilitli ? h.harf : taslar[h.tas].harf; }).join(''); }
  function bosalt(a) { var h = hucreler[a]; if (h.tas >= 0 && !h.sabit && !h.kilitli) { taslar[h.tas].kullanildi = false; h.tas = -1; } }

  // ---------- Hamleler ----------
  function hucreDokun(a) {
    sesBaslat();
    if (bitti || kilit) return;
    var h = hucreler[a], geriAlindi = false;
    // Dolu (ve sabit/kilitli olmayan) kutu: harfi geri al
    if (h.tas >= 0 && !h.sabit && !h.kilitli) { bosalt(a); tikSesi(); geriAlindi = true; }
    var adaylar = h.kelimeler.filter(function (ki) { return !kelimeler[ki].cozuldu; });
    if (adaylar.length) {
      var simdiki = adaylar.indexOf(secili);
      // Kesişim kutusunda: zaten seçili kelimedeyse diğer yöne geç
      if (simdiki >= 0 && adaylar.length > 1 && !geriAlindi) secili = adaylar[(simdiki + 1) % adaylar.length];
      else if (simdiki < 0) secili = adaylar[0];
    }
    ciz();
  }

  function tasDokun(ti) {
    sesBaslat();
    if (bitti || kilit || taslar[ti].kullanildi) return;
    if (secili < 0 || kelimeler[secili].cozuldu) secili = ilkCozulmemis(0);
    var hedef = imlecHucresi();
    if (!hedef) return;
    hucreler[hedef].tas = ti; taslar[ti].kullanildi = true;
    tikSesi(); titret(6);
    kontrolEt(hedef);
  }

  // Bir hücre dolunca: o hücreden geçen ve tamamen dolmuş kelimeleri değerlendir
  function kontrolEt(a) {
    var biten = hucreler[a].kelimeler.filter(function (ki) { return !kelimeler[ki].cozuldu && dolu(kelimeler[ki]); });
    ciz();
    if (!biten.length) return;
    kilit = true;
    setTimeout(function () { degerlendir(biten); }, 180);
  }

  function degerlendir(liste) {
    var dogrular = [], yanlislar = [];
    liste.forEach(function (ki) { (yazilan(kelimeler[ki]) === kelimeler[ki].kelime ? dogrular : yanlislar).push(ki); });
    var parlayan = {};
    dogrular.forEach(function (ki) {
      var k = kelimeler[ki];
      k.cozuldu = true;
      k.hucreler.forEach(function (a, i) {
        var h = hucreler[a];
        if (h.tas >= 0) { taslar[h.tas].kullanildi = true; }
        h.kilitli = true; parlayan[a] = i;
      });
    });
    if (dogrular.length) { dogruSesi(); titret(20); }
    // Doğru kelimenin kilitlediği kesişim harfleri, kesen kelimeyi tamamlamış olabilir
    var zincir = [];
    dogrular.forEach(function (ki) {
      kelimeler[ki].hucreler.forEach(function (a) {
        hucreler[a].kelimeler.forEach(function (kj) {
          if (!kelimeler[kj].cozuldu && liste.indexOf(kj) < 0 && zincir.indexOf(kj) < 0 && dolu(kelimeler[kj])) zincir.push(kj);
        });
      });
    });
    if (kelimeler.every(function (k) { return k.cozuldu; })) { kilit = false; ciz(parlayan); kazandi(); return; }
    if (dogrular.length && !yanlislar.length) {
      if (kelimeler[secili].cozuldu) secili = ilkCozulmemis(secili + 1);
      kilit = false; ciz(parlayan);
      if (zincir.length) { kilit = true; setTimeout(function () { degerlendir(zincir); }, 400); }
      return;
    }
    // Yanlış: sarı yan, bir can gitsin, kilitli olmayan harfler geri dönsün
    can--; yanlisSesi(); titret([40, 40, 40]);
    ciz(parlayan);
    yanlislar.forEach(function (ki) { kelimeler[ki].hucreler.forEach(function (a) { var el = $('h' + a.replace(',', '_')); if (el && !hucreler[a].kilitli) el.classList.add('yanlis'); }); });
    setTimeout(function () {
      yanlislar.forEach(function (ki) { kelimeler[ki].hucreler.forEach(bosalt); });
      kilit = false;
      if (can <= 0) { kaybetti(); return; }
      ciz();
      if (can === 1) bilgi('Son canın kaldı! Emin olmadan kelimeyi tamamlama.');
    }, 750);
  }

  function kazandi() {
    bitti = true;
    var yildiz = can, odul = 10 + yildiz * 5;
    kayit.yildiz[no] = Math.max(kayit.yildiz[no] || 0, yildiz);
    kayit.acik = Math.max(kayit.acik, Math.min(no + 1, BOLUMLER.length - 1));
    kayit.altin += odul;
    kayitYaz();
    setTimeout(function () {
      bitisSesi(); titret(50);
      var y = '';
      for (var j = 0; j < 3; j++) y += j < yildiz ? '★' : '<span class="bos">★</span>';
      $('yildizGoster').innerHTML = y;
      $('sonucMetin').textContent = (yildiz === 3 ? 'Hatasız! ' : '') + '+' + odul + ' altın';
      $('altin').textContent = kayit.altin;
      $('alt').classList.add('bitti');
    }, 500);
  }
  function kaybetti() {
    bitti = true;
    ciz();
    $('yildizGoster').innerHTML = '<span class="bos">★★★</span>';
    $('sonucMetin').textContent = 'Canların bitti. Bir daha dene!';
    $('tekrar').textContent = 'Tekrar dene';
    $('alt').classList.add('bitti', 'kaybetti');
  }

  // ---------- Jokerler ----------
  // İstenen harfte bir taş bul: boştaysa onu, değilse kilitsiz bir kutudan geri alıp onu kullan
  function tasBul(harf, haric) {
    for (var i = 0; i < taslar.length; i++) if (!taslar[i].kullanildi && taslar[i].harf === harf) return i;
    var anahtarlar = Object.keys(hucreler);
    for (var j = 0; j < anahtarlar.length; j++) {
      var a = anahtarlar[j], h = hucreler[a];
      if (a !== haric && h.tas >= 0 && !h.sabit && !h.kilitli && taslar[h.tas].harf === harf) { var t = h.tas; bosalt(a); return t; }
    }
    return -1;
  }
  function harfYerlestir(a) {
    var h = hucreler[a];
    if (h.kilitli || h.sabit) return;
    if (h.tas >= 0 && taslar[h.tas].harf === h.harf) { h.sabit = true; return; }
    bosalt(a);
    var t = tasBul(h.harf, a);
    if (t < 0) return;
    h.tas = t; h.sabit = true; taslar[t].kullanildi = true;
  }
  function altinHarca(miktar) {
    if (kayit.altin < miktar) { bilgi('Yeterli altının yok. Bölüm bitirerek altın kazanırsın.'); return false; }
    kayit.altin -= miktar; kayitYaz(); return true;
  }
  $('harfAc').onclick = function () {
    sesBaslat();
    if (bitti || kilit) return;
    if (secili < 0 || kelimeler[secili].cozuldu) secili = ilkCozulmemis(0);
    var k = kelimeler[secili];
    var adaylar = k.hucreler.filter(function (a) {
      var h = hucreler[a]; return !h.kilitli && !h.sabit && (h.tas < 0 || taslar[h.tas].harf !== h.harf);
    });
    if (!adaylar.length) return;
    if (!altinHarca(HARF_AC)) return;
    var a = adaylar[Math.floor(Math.random() * adaylar.length)];
    harfYerlestir(a);
    nota(1300, 0, 0.2, 0.1);
    kontrolEt(a);
  };
  $('kelimeAc').onclick = function () {
    sesBaslat();
    if (bitti || kilit) return;
    if (secili < 0 || kelimeler[secili].cozuldu) secili = ilkCozulmemis(0);
    if (!altinHarca(KELIME_AC)) return;
    var k = kelimeler[secili];
    k.hucreler.forEach(bosalt);
    k.hucreler.forEach(harfYerlestir);
    kontrolEt(k.hucreler[k.hucreler.length - 1]);
  };
  $('karistir').onclick = function () {
    if (bitti || kilit) return;
    var sira = karistir(taslar.map(function (_, i) { return i; }));
    var yeni = sira.map(function (i) { return taslar[i]; }), eski = {};
    sira.forEach(function (eskiNo, yeniNo) { eski[eskiNo] = yeniNo; });
    Object.keys(hucreler).forEach(function (a) { var h = hucreler[a]; if (h.tas >= 0) h.tas = eski[h.tas]; });
    taslar = yeni; tikSesi(); ciz();
  };

  // ---------- Diğer butonlar ----------
  $('sonraki').onclick = function () {
    sesBaslat();
    if (no < BOLUMLER.length - 1) bolumYukle(no + 1); else { izgaraKur(); perdeAc('bolumPerde'); }
  };
  $('tekrar').onclick = function () { bolumYukle(no); };
  $('bolumler').onclick = function () { izgaraKur(); perdeAc('bolumPerde'); };
  $('bolumKapat').onclick = function () { perdeKapat('bolumPerde'); };
  $('nasilAc').onclick = function () { perdeKapat('bolumPerde'); perdeAc('nasilPerde'); };
  $('nasilKapat').onclick = function () { sesBaslat(); perdeKapat('nasilPerde'); };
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
  window.KelimeDurum = function () {
    return { no: no, can: can, bitti: bitti, kilit: kilit, secili: secili, altin: kayit.altin,
      kelimeler: kelimeler.map(function (k) { return { kelime: k.kelime, hucreler: k.hucreler.slice(), cozuldu: k.cozuldu }; }),
      hucreler: JSON.parse(JSON.stringify(hucreler)),
      taslar: taslar.map(function (t) { return { harf: t.harf, kullanildi: t.kullanildi }; }) };
  };

  bolumYukle(Math.min(kayit.son || 0, kayit.acik));
})();
