(function () {
  'use strict';
  var BOLUMLER = window.KELIME_BOLUMLER;
  var KAYIT_ANAHTARI = 'kelime-sandigi-v1';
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
  // slot: { plan: hedef kelime, kutular: [{ tas: taş no | -1, sabit: bool }], cozuldu }
  // tas:  { harf, kullanildi }
  var no, bolum, slotlar, taslar, secili, can, bitti, kilit;

  function karistir(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function bolumYukle(n) {
    no = Math.max(0, Math.min(n, BOLUMLER.length - 1));
    bolum = BOLUMLER[no];
    slotlar = bolum.kelimeler.map(function (k) {
      return { plan: k, cozuldu: false, kutular: Array.from(k).map(function () { return { tas: -1, sabit: false }; }) };
    });
    // Ekranda uzunluk sırasına değil, bölümdeki sıraya göre; ama aynı kelimeler alt alta karışık dursun
    var harfler = [];
    bolum.kelimeler.forEach(function (k) { Array.from(k).forEach(function (h) { harfler.push(h); }); });
    // Harfler karıştırılır; yan yana hiçbir kelime düz okunmasın diye birkaç kez denenir
    for (var d = 0; d < 20; d++) {
      karistir(harfler);
      var dizi = harfler.join('');
      if (!bolum.kelimeler.some(function (k) { return k.length > 2 && dizi.indexOf(k) >= 0; })) break;
    }
    taslar = harfler.map(function (h) { return { harf: h, kullanildi: false }; });
    secili = 0; can = CAN; bitti = false; kilit = false;
    kayit.son = no; kayitYaz();
    $('seviyeNo').textContent = (no + 1) + ' / ' + BOLUMLER.length;
    $('temaAd').textContent = bolum.tema;
    $('alt').classList.remove('bitti', 'kaybetti');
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
  // Ekranı ölçerek kutu (--k) ve taş (--t) boyutlarını seçer: taşlar küçüldükçe satıra daha çok sığar,
  // kelime alanına kalan yükseklik artar. Kelime kutuları en az 34 piksel olana kadar taşlar küçültülür.
  function boyutla() {
    var kok = document.documentElement.style;
    var w = Math.min(window.innerWidth, 520);
    var enUzun = Math.max.apply(null, bolum.kelimeler.map(function (k) { return k.length; }));
    var satir = bolum.kelimeler.length;
    var kGenislik = Math.min(52, Math.floor((w - 40) / enUzun) - 6);
    var t = Math.min(46, Math.floor((w - 20) / 8) - 6), k = 26;
    for (; t >= 26; t -= 2) {
      kok.setProperty('--t', t + 'px');
      kok.setProperty('--k', '10px');
      var alan = $('kelimeler').clientHeight - 12;
      k = Math.min(kGenislik, Math.floor((alan - (satir - 1) * 8) / satir) - 14);
      if (k >= 34) break;
    }
    kok.setProperty('--k', Math.max(22, k) + 'px');
    $('kelimeler').style.gap = (k < 30 ? 4 : 8) + 'px';
  }
  window.addEventListener('resize', function () { if (bolum) boyutla(); });

  // ---------- Çizim ----------
  function ciz() {
    var kk = $('kelimeler'); kk.innerHTML = '';
    slotlar.forEach(function (s, si) {
      var satir = document.createElement('div');
      satir.className = 'kelime' + (si === secili && !s.cozuldu && !bitti ? ' secili' : '') + (s.cozuldu ? ' dogru' : '');
      satir.id = 'slot' + si;
      s.kutular.forEach(function (kt, bi) {
        var kutu = document.createElement('div');
        kutu.className = 'kutu';
        if (s.cozuldu) { kutu.textContent = s.plan[bi]; kutu.style.animationDelay = (bi * 0.05) + 's'; }
        else if (kt.tas >= 0) { kutu.textContent = taslar[kt.tas].harf; kutu.classList.add(kt.sabit ? 'sabit' : 'dolu'); }
        kutu.onclick = function (e) { e.stopPropagation(); kutuDokun(si, bi); };
        satir.appendChild(kutu);
      });
      satir.onclick = function () { slotSec(si); };
      kk.appendChild(satir);
    });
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

  // ---------- Hamleler ----------
  function ilkCozulmemis(baslangic) {
    for (var k = 0; k < slotlar.length; k++) {
      var i = (baslangic + k) % slotlar.length;
      if (!slotlar[i].cozuldu) return i;
    }
    return -1;
  }
  function slotSec(si) {
    if (bitti || kilit || slotlar[si].cozuldu) return;
    secili = si; ciz();
  }
  function tasDokun(ti) {
    sesBaslat();
    if (bitti || kilit || taslar[ti].kullanildi) return;
    if (secili < 0 || slotlar[secili].cozuldu) secili = ilkCozulmemis(0);
    var s = slotlar[secili];
    var bos = s.kutular.findIndex(function (k) { return k.tas < 0; });
    if (bos < 0) return;
    s.kutular[bos].tas = ti; taslar[ti].kullanildi = true;
    tikSesi(); titret(6);
    ciz();
    if (s.kutular.every(function (k) { return k.tas >= 0; })) { kilit = true; setTimeout(function () { degerlendir(secili); }, 180); }
  }
  function kutuDokun(si, bi) {
    if (bitti || kilit) return;
    var s = slotlar[si];
    if (s.cozuldu) return;
    var k = s.kutular[bi];
    if (k.tas >= 0 && !k.sabit) { taslar[k.tas].kullanildi = false; k.tas = -1; tikSesi(); }
    secili = si; ciz();
  }
  function kelimesi(s) { return s.kutular.map(function (k) { return taslar[k.tas].harf; }).join(''); }
  function sabitVar(s) { return s.kutular.some(function (k) { return k.sabit; }); }
  function bosalt(s) { s.kutular.forEach(function (k) { if (k.tas >= 0 && !k.sabit) { taslar[k.tas].kullanildi = false; k.tas = -1; } }); }

  function degerlendir(si) {
    var s = slotlar[si], kelime = kelimesi(s), dogru = kelime === s.plan;
    // Aynı uzunlukta başka bir çözülmemiş kelime yazıldıysa o da doğru sayılır (planlar yer değiştirir)
    if (!dogru && !sabitVar(s)) {
      for (var j = 0; j < slotlar.length; j++) {
        var o = slotlar[j];
        if (j !== si && !o.cozuldu && o.plan === kelime && !sabitVar(o)) { o.plan = s.plan; s.plan = kelime; dogru = true; break; }
      }
    }
    if (dogru) {
      s.cozuldu = true; kilit = false;
      dogruSesi(); titret(20);
      if (slotlar.every(function (x) { return x.cozuldu; })) { ciz(); kazandi(); return; }
      secili = ilkCozulmemis(si + 1);
      ciz();
      return;
    }
    // Yanlış: sarı yan, can gitsin, harfler geri dönsün
    can--; yanlisSesi(); titret([40, 40, 40]);
    var satir = $('slot' + si); satir.classList.add('yanlis');
    ciz(); $('slot' + si).classList.add('yanlis');
    setTimeout(function () {
      bosalt(s); kilit = false;
      if (can <= 0) { kaybetti(); return; }
      ciz();
      if (can === 1) bilgi('Son canın kaldı! Emin olmadan kelimeyi tamamlama.');
    }, 750);
  }

  function kazandi() {
    bitti = true;
    var yildiz = can;
    var odul = 10 + yildiz * 5;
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
  function tasBul(harf) {
    for (var i = 0; i < taslar.length; i++) if (!taslar[i].kullanildi && taslar[i].harf === harf) return i;
    // Boşta yoksa: diğer kelimelere konmuş (sabit olmayan) harfleri geri topla
    slotlar.forEach(function (s) { if (!s.cozuldu) bosalt(s); });
    for (var j = 0; j < taslar.length; j++) if (!taslar[j].kullanildi && taslar[j].harf === harf) return j;
    return -1;
  }
  function harfYerlestir(s, bi) {
    var k = s.kutular[bi];
    if (k.tas >= 0) { taslar[k.tas].kullanildi = false; k.tas = -1; }
    var t = tasBul(s.plan[bi]);
    if (t < 0) return false;
    k.tas = t; k.sabit = true; taslar[t].kullanildi = true;
    return true;
  }
  function altinHarca(miktar) {
    if (kayit.altin < miktar) { bilgi('Yeterli altının yok. Bölüm bitirerek altın kazanırsın.'); return false; }
    kayit.altin -= miktar; kayitYaz(); return true;
  }
  $('harfAc').onclick = function () {
    sesBaslat();
    if (bitti || kilit) return;
    if (secili < 0 || slotlar[secili].cozuldu) secili = ilkCozulmemis(0);
    var s = slotlar[secili];
    // Önce yanlış harf olan, yoksa boş bir kutu aç
    var adaylar = [];
    s.kutular.forEach(function (k, bi) { if (!k.sabit && (k.tas < 0 || taslar[k.tas].harf !== s.plan[bi])) adaylar.push(bi); });
    if (!adaylar.length) return;
    if (!altinHarca(HARF_AC)) return;
    harfYerlestir(s, adaylar[Math.floor(Math.random() * adaylar.length)]);
    nota(1300, 0, 0.2, 0.1);
    ciz();
    if (s.kutular.every(function (k) { return k.tas >= 0; })) { kilit = true; setTimeout(function () { degerlendir(secili); }, 220); }
  };
  $('kelimeAc').onclick = function () {
    sesBaslat();
    if (bitti || kilit) return;
    if (secili < 0 || slotlar[secili].cozuldu) secili = ilkCozulmemis(0);
    if (!altinHarca(KELIME_AC)) return;
    var s = slotlar[secili];
    bosalt(s);
    s.kutular.forEach(function (k, bi) { if (!k.sabit) harfYerlestir(s, bi); });
    ciz();
    kilit = true; setTimeout(function () { degerlendir(secili); }, 220);
  };
  $('karistir').onclick = function () {
    if (bitti || kilit) return;
    // Taşların sırasını karıştır (kutulardaki referanslar korunur)
    var sira = karistir(taslar.map(function (_, i) { return i; }));
    var yeni = sira.map(function (i) { return taslar[i]; }), eski = {};
    sira.forEach(function (eskiNo, yeniNo) { eski[eskiNo] = yeniNo; });
    slotlar.forEach(function (s) { s.kutular.forEach(function (k) { if (k.tas >= 0) k.tas = eski[k.tas]; }); });
    taslar = yeni; tikSesi(); ciz();
  };

  // ---------- Diğer butonlar ----------
  $('sonraki').onclick = function () {
    sesBaslat();
    if (no < BOLUMLER.length - 1) bolumYukle(no + 1); else { izgaraKur(); perdeAc('bolumPerde'); }
  };
  $('tekrar').onclick = function () { $('tekrar').textContent = '⟲'; bolumYukle(no); };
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
      d.onclick = function () { perdeKapat('bolumPerde'); $('tekrar').textContent = '⟲'; bolumYukle(i); };
      iz.appendChild(d);
    });
  }

  // Otomatik testler için salt okunur durum bilgisi
  window.KelimeDurum = function () {
    return { no: no, can: can, bitti: bitti, kilit: kilit, secili: secili, altin: kayit.altin,
      slotlar: slotlar.map(function (s) { return { plan: s.plan, cozuldu: s.cozuldu, dolu: s.kutular.filter(function (k) { return k.tas >= 0; }).length }; }),
      taslar: taslar.map(function (t) { return { harf: t.harf, kullanildi: t.kullanildi }; }) };
  };

  bolumYukle(Math.min(kayit.son || 0, kayit.acik));
})();
