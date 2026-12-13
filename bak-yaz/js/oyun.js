// Bak & Yaz: kelimeyi 3 saniye gör, kart kapanınca harfi harfine yaz. 30 bölüm × 8 kelime.
(() => {
  'use strict';
  const BOLUMLER = window.BOLUMLER;
  const KELIME_SAYISI = 8;  // her bölümde kelime
  const KELIMELER = BOLUMLER.flat();
  const SURE = 3;           // kelimenin göründüğü saniye
  const CAN = 5;            // bölüm başına can (8 kelime boyunca)
  const IPUCU_FIYAT = 3;
  const GEC_FIYAT = 2;
  const KAYIT = 'bakyaz-v2';

  const $ = (id) => document.getElementById(id);
  const el = {
    uyg: $('uygulama'), puan: $('puan'), can: $('can'), seviye: $('seviyeYazi'), kart: $('kart'), kelime: $('kelime'), anlam: $('anlam'), okunus: $('okunus'),
    halka: document.querySelector('#halka .dolgu'), sure: $('sure'), durum: $('durumYazi'), ilerleme: $('ilerleme'), panel: $('panel'),
    kutular: $('kutular'), klavye: $('klavye'), altin: $('altin'), ses: $('ses'), ipucu: $('ipucu'), kontrol: $('kontrol'), gec: $('gec'),
    alt: $('alt'), yildizlar: $('yildizlar'), sonucMetin: $('sonucMetin'), sonraki: $('sonraki'), tekrar: $('tekrar'), bilgi: $('bilgi'),
    acilis: $('acilis'), dinle: $('dinle'), hecele: $('hecele'), sira: $('kelimeSira'), basla: $('basla'), sifirla: $('sifirla'),
  };

  // ---------- Kayıt ----------
  const varsayilan = () => ({ seviye: 0, can: CAN, puan: 0, altin: 10, ses: true, yildiz: {} });
  let kayit;
  try { kayit = Object.assign(varsayilan(), JSON.parse(localStorage.getItem(KAYIT)) || {}); } catch (e) { kayit = varsayilan(); }
  const kaydet = () => { try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (e) {} };

  // ---------- Ses ----------
  let ses = null;
  function sesAc() {
    if (ses) return;
    try { ses = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ses = null; }
  }
  function ton(frek, sure = 0.12, tip = 'sine', guc = 0.18, gecikme = 0) {
    if (!kayit.ses || !ses) return;
    const t = ses.currentTime + gecikme;
    const o = ses.createOscillator(), g = ses.createGain();
    o.type = tip; o.frequency.setValueAtTime(frek, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(guc, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g).connect(ses.destination); o.start(t); o.stop(t + sure + 0.02);
  }
  const sesler = {
    tus: () => ton(660, 0.06, 'triangle', 0.08),
    sil: () => ton(330, 0.07, 'triangle', 0.08),
    bolum: () => [523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, 0.3, 'triangle', 0.14, i * 0.11)),
    dogru: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.25, 'sine', 0.16, i * 0.09)),
    yanlis: () => { ton(220, 0.22, 'square', 0.06); ton(180, 0.28, 'square', 0.06, 0.12); },
    ipucu: () => { ton(990, 0.12, 'sine', 0.12); ton(1320, 0.16, 'sine', 0.1, 0.07); },
  };

  // ---------- Bölüm durumu ----------
  let kelime = '', anlam = '', okunus = '';
  let girilen = [], sabit = [];
  let hata = 0, ipucuSayisi = 0;
  let faz = 'bekle';           // bekle | goster | yaz | bitti | kaybetti
  let baslangic = 0, sonSaniye = -1, kare = 0;
  const CEVRE = 2 * Math.PI * 20;
  el.halka.style.strokeDasharray = CEVRE;

  const bolumNo = () => Math.floor(Math.min(kayit.seviye, KELIMELER.length - 1) / KELIME_SAYISI);
  function baslikYaz() {
    const i = Math.min(kayit.seviye, KELIMELER.length - 1);
    el.seviye.textContent = 'BÖLÜM ' + (bolumNo() + 1);
    el.sira.textContent = (i % KELIME_SAYISI + 1) + ' / ' + KELIME_SAYISI;
  }

  function kelimeKur() {
    sesiKes();
    const i = Math.min(kayit.seviye, KELIMELER.length - 1);
    [kelime, anlam, okunus] = KELIMELER[i];
    girilen = Array(kelime.length).fill('');
    sabit = Array(kelime.length).fill(false);
    if (!(kayit.can > 0)) kayit.can = CAN;
    hata = 0; ipucuSayisi = 0;
    faz = 'bekle';
    el.uyg.classList.remove('bitti', 'kaybetti', 'bolumBitti');
    baslikYaz();
    ilerlemeCiz();
    ustGuncelle();
    kutulariCiz();
    gosterBasla();
  }

  function ustGuncelle() {
    el.puan.textContent = kayit.puan;
    el.can.textContent = kayit.can;
    el.altin.textContent = kayit.altin;
    el.ses.textContent = kayit.ses ? '🔊' : '🔇';
  }

  function ilerlemeCiz() {
    // Bitmiş bir bölümün sonunda (seviye 8'in katı) çubuk dolu görünsün
    const bitmis = faz === 'bitti' && kayit.seviye % KELIME_SAYISI === 0;
    const paket = (bitmis ? kayit.seviye - KELIME_SAYISI : Math.floor(kayit.seviye / KELIME_SAYISI) * KELIME_SAYISI);
    el.ilerleme.innerHTML = '';
    for (let k = 0; k < KELIME_SAYISI; k++) {
      const s = document.createElement('span');
      const n = paket + k;
      if (n < kayit.seviye) s.className = 'tamam';
      else if (n === kayit.seviye) s.className = 'simdi';
      el.ilerleme.appendChild(s);
    }
  }

  // ---------- Kart ----------
  function kartYazi(metin, aralik) {
    el.kelime.textContent = metin;
    const gen = el.kart.clientWidth - 40;
    const boy = Math.max(22, Math.min(66, gen / (Math.max(metin.length, 4) * (aralik ? 0.95 : 0.74))));
    el.kelime.style.fontSize = boy + 'px';
  }
  function kartDurum(sinif) {
    el.kart.classList.remove('kapali', 'dogru', 'hatali', 'gir');
    void el.kart.offsetWidth;
    if (sinif) el.kart.classList.add(sinif);
    el.kart.classList.add('gir');
  }

  function anlamGoster(acik) {
    el.anlam.textContent = acik ? anlam : '';
    el.okunus.textContent = acik ? okunus : '';
    if (acik) {
      // Kelimeyi biraz küçült ki anlam ve okunuş karta sığsın
      const boy = parseFloat(el.kelime.style.fontSize) || 60;
      el.kelime.style.fontSize = Math.min(boy, 54) + 'px';
    }
  }

  // ---------- Gösterme fazı ----------
  function gosterBasla() {
    faz = 'goster';
    kartDurum('');
    kartYazi(kelime);
    anlamGoster(false);
    el.panel.classList.add('pasif');
    el.durum.textContent = 'Süre dolunca kelime kapanacak';
    baslangic = performance.now();
    sonSaniye = -1;
    cancelAnimationFrame(kare);
    kare = requestAnimationFrame(sayacAdim);
    butonlariGuncelle();
  }

  function sayacAdim(simdi) {
    if (faz !== 'goster') return;
    const gecen = (simdi - baslangic) / 1000;
    const kalan = Math.max(0, SURE - gecen);
    el.halka.style.strokeDashoffset = CEVRE * (1 - kalan / SURE);
    const sn = Math.ceil(kalan);
    if (sn !== sonSaniye) {
      sonSaniye = sn;
      el.sure.innerHTML = sn + '<small>sn</small>';
    }
    if (kalan <= 0) { yazBasla(); return; }
    kare = requestAnimationFrame(sayacAdim);
  }

  // ---------- Yazma fazı ----------
  function yazBasla() {
    faz = 'yaz';
    cancelAnimationFrame(kare);
    el.halka.style.strokeDashoffset = CEVRE;
    el.sure.innerHTML = '0<small>sn</small>';
    kartDurum('kapali');
    kartYazi('?'.repeat(Math.min(kelime.length, 3)), true);
    anlamGoster(false);
    el.okunus.textContent = kelime.length + ' harf';
    el.panel.classList.remove('pasif');
    el.durum.textContent = 'Kelime kapandı, şimdi yaz!';
    kutulariCiz();
    butonlariGuncelle();
  }

  function kutuBoyu() {
    const gen = el.panel.clientWidth - 20;
    const n = kelime.length;
    const boy = Math.floor(Math.min(48, (gen - (n - 1) * 6) / n));
    el.kutular.style.setProperty('--kutu', boy + 'px');
    el.kutular.style.gap = (n > 10 ? 4 : 6) + 'px';
  }

  function kutulariCiz(siniflar) {
    kutuBoyu();
    const imlec = faz === 'yaz' ? girilen.findIndex((h, i) => !h && !sabit[i]) : -1;
    el.kutular.innerHTML = '';
    girilen.forEach((h, i) => {
      const k = document.createElement('div');
      k.className = 'kutu';
      if (h) k.classList.add('dolu');
      if (sabit[i]) k.classList.add('sabit');
      if (i === imlec) k.classList.add('imlec');
      if (siniflar) { k.classList.add(siniflar); k.style.animationDelay = (siniflar === 'dogru' ? i * 0.05 : 0) + 's'; }
      k.textContent = h;
      el.kutular.appendChild(k);
    });
  }

  function harfYaz(h) {
    if (faz !== 'yaz') return;
    const i = girilen.findIndex((x, j) => !x && !sabit[j]);
    if (i < 0) return;
    girilen[i] = h;
    sesler.tus();
    kutulariCiz();
    butonlariGuncelle();
  }

  function harfSil() {
    if (faz !== 'yaz') return;
    for (let i = girilen.length - 1; i >= 0; i--) {
      if (girilen[i] && !sabit[i]) { girilen[i] = ''; sesler.sil(); break; }
    }
    kutulariCiz();
    butonlariGuncelle();
  }

  function temizle() {
    if (faz !== 'yaz') return;
    girilen = girilen.map((h, i) => (sabit[i] ? h : ''));
    sesler.sil();
    kutulariCiz();
    butonlariGuncelle();
  }

  const doluMu = () => girilen.every((h) => h);

  function butonlariGuncelle() {
    el.kontrol.disabled = !(faz === 'yaz' && doluMu());
  }

  // ---------- Kontrol ----------
  function kontrolEt() {
    if (faz !== 'yaz' || !doluMu()) return;
    if (girilen.join('') === kelime) kazandi();
    else yanildi();
  }

  function kazandi() {
    faz = 'bitti';
    const yildiz = hata === 0 && ipucuSayisi === 0 ? 3 : hata <= 1 ? 2 : 1;
    const puan = Math.max(10, kelime.length * 10 - hata * 10 - ipucuSayisi * 5);
    const altin = 1 + (yildiz === 3 ? 1 : 0);
    kayit.puan += puan;
    kayit.altin += altin;
    kayit.yildiz[kayit.seviye] = Math.max(kayit.yildiz[kayit.seviye] || 0, yildiz);
    kayit.seviye += 1;
    const bolumBitti = kayit.seviye % KELIME_SAYISI === 0;
    kaydet();

    kutulariCiz('dogru');
    kartDurum('dogru');
    kartYazi(kelime);
    anlamGoster(true);
    el.durum.textContent = 'Doğru! Harika hafıza';
    el.panel.classList.add('pasif');
    el.yildizlar.innerHTML = '★'.repeat(yildiz) + '<span class="bos">' + '★'.repeat(3 - yildiz) + '</span>';
    el.sonucMetin.innerHTML = (bolumBitti ? '<b>Bölüm ' + (Math.floor((kayit.seviye - 1) / KELIME_SAYISI) + 1) + ' tamam!</b><br>' : '') +
      '+' + puan + ' puan · +' + altin + ' <span class="para"></span>';
    el.uyg.classList.add('bitti');
    if (bolumBitti) { el.uyg.classList.add('bolumBitti'); sesler.bolum(); } else sesler.dogru();
    ustGuncelle();
    ilerlemeCiz();
    butonlariGuncelle();
  }

  function yanildi() {
    hata += 1;
    kayit.can -= 1;
    kaydet();
    sesler.yanlis();
    if (navigator.vibrate) navigator.vibrate(120);
    kutulariCiz('yanlis');
    ustGuncelle();
    if (kayit.can <= 0) {
      faz = 'kaybetti';
      kartDurum('hatali');
      kartYazi(kelime);
      anlamGoster(true);
      el.durum.textContent = 'Canın bitti, doğrusu bu';
      // Bölüm baştan başlar
      kayit.seviye = bolumNo() * KELIME_SAYISI;
      kayit.can = CAN;
      kaydet();
      el.panel.classList.add('pasif');
      el.yildizlar.innerHTML = '<span class="bos">★★★</span>';
      el.sonucMetin.textContent = 'Bölüm ' + (bolumNo() + 1) + ' baştan başlayacak.';
      el.uyg.classList.add('kaybetti');
      butonlariGuncelle();
      return;
    }
    faz = 'bekle';
    el.durum.textContent = 'Yanlış! Bir daha bak';
    butonlariGuncelle();
    setTimeout(() => {
      girilen = girilen.map((h, i) => (sabit[i] ? h : ''));
      kutulariCiz();
      gosterBasla();
      el.durum.textContent = 'Yanlış! Bir daha bak · ' + kayit.can + ' can kaldı';
    }, 900);
  }

  // ---------- Jokerler ----------
  function bilgi(metin) {
    el.bilgi.textContent = metin;
    el.bilgi.classList.add('acik');
    clearTimeout(bilgi.t);
    bilgi.t = setTimeout(() => el.bilgi.classList.remove('acik'), 2200);
  }

  function ipucuVer() {
    if (faz === 'goster') { bilgi('Önce kelimeye iyi bak!'); return; }
    if (faz !== 'yaz') return;
    const adaylar = [];
    girilen.forEach((h, i) => { if (!sabit[i] && h !== kelime[i]) adaylar.push(i); });
    if (!adaylar.length) { bilgi('Açılacak harf kalmadı.'); return; }
    if (kayit.altin < IPUCU_FIYAT) { bilgi('Yeterli altın yok (' + IPUCU_FIYAT + ' gerekli).'); return; }
    kayit.altin -= IPUCU_FIYAT;
    ipucuSayisi += 1;
    const i = adaylar[Math.floor(Math.random() * adaylar.length)];
    girilen[i] = kelime[i];
    sabit[i] = true;
    kaydet();
    sesler.ipucu();
    ustGuncelle();
    kutulariCiz();
    butonlariGuncelle();
  }

  function gec() {
    if (faz !== 'goster' && faz !== 'yaz') return;
    if (kayit.altin < GEC_FIYAT) { bilgi('Yeterli altın yok (' + GEC_FIYAT + ' gerekli).'); return; }
    kayit.altin -= GEC_FIYAT;
    bilgi('Geçildi: ' + kelime + ' = ' + anlam);
    kayit.seviye += 1;
    if (kayit.seviye % KELIME_SAYISI === 0) kayit.can = CAN;
    kaydet();
    sonraki();
  }

  function sonraki() {
    cancelAnimationFrame(kare);
    heceKapat();
    if (faz === 'bitti' && kayit.seviye % KELIME_SAYISI === 0) { kayit.can = CAN; kaydet(); }
    if (kayit.seviye >= KELIMELER.length) { tumuBitti(); return; }
    kelimeKur();
  }

  function tumuBitti() {
    faz = 'bekle';
    el.acilis.querySelector('h1').textContent = 'Tebrikler!';
    el.acilis.querySelector('p').innerHTML = 'Bütün ' + BOLUMLER.length + ' bölümü bitirdin.<br>Toplam puanın: <b>' + kayit.puan + '</b>';
    el.basla.textContent = 'BAŞTAN OYNA';
    el.basla.onclick = () => { kayit.seviye = 0; kayit.can = CAN; kaydet(); el.acilis.classList.remove('acik'); kelimeKur(); };
    el.acilis.classList.add('acik');
  }

  // ---------- Seslendirme: önce İngilizce, sonra Türkçe ----------
  const konusma = window.speechSynthesis;
  function sesSec(dil) {
    const sesler = konusma ? konusma.getVoices() : [];
    const tam = { en: ['en-US', 'en_US', 'en-GB', 'en_GB'], tr: ['tr-TR', 'tr_TR'] }[dil];
    return sesler.find((v) => tam.includes(v.lang)) || sesler.find((v) => v.lang.toLowerCase().startsWith(dil)) || null;
  }
  function soyle(metin, dil, hiz) {
    const u = new SpeechSynthesisUtterance(metin);
    u.lang = dil === 'en' ? 'en-US' : 'tr-TR';
    const v = sesSec(dil);
    if (v) u.voice = v;
    u.rate = hiz;
    return u;
  }
  function dinlet(e) {
    if (e) e.stopPropagation();
    if (!konusma) { bilgi('Bu cihaz seslendirmeyi desteklemiyor.'); return; }
    konusma.cancel();
    const en = soyle(kelime.toLowerCase(), 'en', 0.85);
    const tr = soyle(anlam, 'tr', 1);
    el.dinle.classList.add('caliyor');
    en.onend = () => setTimeout(() => konusma.speak(tr), 350);
    tr.onend = tr.onerror = () => el.dinle.classList.remove('caliyor');
    en.onerror = () => el.dinle.classList.remove('caliyor');
    konusma.speak(en);
  }
  if (konusma) { konusma.getVoices(); konusma.onvoiceschanged = () => konusma.getVoices(); }
  function sesiKes() { if (konusma) konusma.cancel(); el.dinle.classList.remove('caliyor'); }
  el.dinle.addEventListener('click', () => { heceSira++; });

  // ---------- Heceleme sayfası (ders) ----------
  const hp = {
    perde: $('hecePerde'), ders: document.querySelector('#hecePerde .heceIc'), kelime: $('heceKelime'), anlam: $('heceAnlam'),
    ipa: $('heceIpa'), vurgu: $('heceVurgu'), kartlar: $('heceKartlar'), birles: $('heceBirles'), aciklama: $('heceAciklama'),
    dinle: $('heceDinle'), tum: $('heceTum'), yavas: $('heceYavas'), kapat: $('heceKapat'), adim: $('heceAdim'), denemeAc: $('denemeAc'),
  };
  let heceSira = 0; // her okuma için numara: eski okuma yarıda kesilince durur
  const heceler = () => okunus.split('-');
  const HECE_VERI = window.HECELER || {};
  const veri = () => HECE_VERI[kelime] || null;
  const enHeceler = () => (veri() ? veri().h.map((x) => x[0].map((p) => p[0]).join('')) : heceler().map((h) => h.toUpperCase()));
  const kacis = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // İngilizce heceyi işaretli yazar: birlikte tek ses veren harfler mor, okunmayanlar üstü çizili
  const isaretli = (parcalar) => parcalar.map(([m, t]) => t === 'g' ? '<span class="hg">' + m + '</span>' : t === 's' ? '<span class="hs">' + m + '</span>' : m).join('');

  function heceAc(e) {
    if (e) e.stopPropagation();
    sesiKes();
    const v = veri();
    hp.kelime.textContent = kelime;
    hp.anlam.textContent = anlam;
    hp.ipa.textContent = v ? v.ipa : '';
    hp.vurgu.textContent = v && heceler().length > 1 ? 'Vurgu ' + (v.vurgu + 1) + '. hecede: ' + enHeceler()[v.vurgu] : '';
    hp.kartlar.classList.remove('birlesik');
    hp.kartlar.innerHTML = '';
    heceler().forEach((h, i) => {
      if (i) { const a = document.createElement('span'); a.className = 'arti'; a.textContent = '+'; hp.kartlar.appendChild(a); }
      const b = document.createElement('button');
      const hv = v && v.h[i];
      b.className = 'hece' + (v && v.vurgu === i && heceler().length > 1 ? ' vurgulu' : '');
      b.innerHTML = '<small>' + (i + 1) + '</small>' + (v && v.vurgu === i && heceler().length > 1 ? '<span class="vbadge">VURGU</span>' : '') +
        (hv ? '<span class="en">' + isaretli(hv[0]) + '</span>' : '') + h + (hv ? '<span class="hipa">' + hv[2] + '</span>' : '');
      b.onclick = () => heceTek(i);
      hp.kartlar.appendChild(b);
    });
    hp.birles.innerHTML = enHeceler().join(' <i>+</i> ') + ' <b>=</b> <span>' + kelime + '</span>' +
      '<span class="satir2">' + heceler().join(' + ') + ' → ' + kelime.toLowerCase() + '</span>';
    hp.aciklama.innerHTML = (v ? v.h : []).map(([parca, tr, ipa, notlar], i) =>
      '<div class="acSatir"><div class="acNo">' + (i + 1) + '</div><div class="acIc">' +
      '<div class="acBas">' + isaretli(parca) + '<span class="ok">→</span><span class="tr">' + tr + '</span><span class="aipa">' + ipa + '</span></div>' +
      '<ul>' + notlar.map((n) => '<li>' + kacis(n) + '</li>').join('') + '</ul></div></div>').join('');
    hp.aciklama.parentElement.style.display = v ? '' : 'none';
    hp.adim.textContent = heceler().length > 1
      ? 'Kelimede ' + heceler().length + ' hece var. Önce her heceyi ayrı ayrı dinle ve söyle, sonra hepsini birleştirip tek seferde oku.'
      : 'Bu kelime tek hecede okunur. Dinle ve aynen tekrarla.';
    hp.ders.hidden = false;
    dn.kutu.hidden = true;
    harfKur();
    tumKur();
    modSec('hece');
    hp.perde.classList.add('acik');
    hp.perde.scrollTop = 0;
    setTimeout(() => heceOku(1), 350);
  }

  function heceKapat() {
    heceSira++;
    birlestirNo++;
    if (konusma) konusma.cancel();
    mikrofonDur();
    hp.perde.classList.remove('acik');
  }

  function heceIsaretle(i) {
    hp.kartlar.classList.toggle('birlesik', i === 'hepsi');
    [...hp.kartlar.querySelectorAll('.hece')].forEach((b, j) => {
      b.classList.toggle('simdi', j === i);
      b.classList.toggle('okundu', typeof i === 'number' && j < i);
    });
    hp.birles.classList.toggle('parla', i === 'hepsi');
    [...hp.aciklama.children].forEach((r, j) => r.classList.toggle('simdi', j === i));
  }

  function heceTek(i) {
    if (!konusma) { bilgi('Bu cihaz seslendirmeyi desteklemiyor.'); return; }
    heceSira++;
    konusma.cancel();
    heceIsaretle(i);
    const u = soyle(heceler()[i], 'tr', 0.8);
    u.onend = () => heceIsaretle(-1);
    konusma.speak(u);
  }

  function kelimeSoyle(hiz, bitti) {
    if (!konusma) { bilgi('Bu cihaz seslendirmeyi desteklemiyor.'); return; }
    heceSira++;
    konusma.cancel();
    const u = soyle(kelime.toLowerCase(), 'en', hiz);
    if (bitti) u.onend = u.onerror = bitti;
    konusma.speak(u);
  }

  // Heceleri sırayla (Türkçe yaklaşık sesle) oku, kartları birleştir, sonra kelimenin tamamını İngilizce oku
  function heceOku(hiz) {
    if (!konusma) { bilgi('Bu cihaz seslendirmeyi desteklemiyor.'); return; }
    const no = ++heceSira;
    konusma.cancel();
    const liste = heceler();
    let i = 0;
    const adim = () => {
      if (no !== heceSira) return;
      if (i < liste.length) {
        heceIsaretle(i);
        const u = soyle(liste[i], 'tr', 0.8 * hiz);
        i++;
        u.onend = u.onerror = () => setTimeout(adim, 450 / hiz);
        konusma.speak(u);
      } else {
        heceIsaretle('hepsi');
        setTimeout(() => {
          if (no !== heceSira) return;
          // Yavaş modda İngilizce kelime iki kez: önce yavaş, sonra normal hızda
          const u = soyle(kelime.toLowerCase(), 'en', hiz < 1 ? 0.6 : 0.9);
          if (hiz < 1) u.onend = () => setTimeout(() => { if (no === heceSira) konusma.speak(soyle(kelime.toLowerCase(), 'en', 0.95)); }, 600);
          konusma.speak(u);
        }, 500);
      }
    };
    adim();
  }

  hp.dinle.onclick = () => heceOku(1);
  hp.yavas.onclick = () => heceOku(0.7);
  hp.tum.onclick = () => { heceIsaretle('hepsi'); kelimeSoyle(0.9); };
  hp.kapat.onclick = heceKapat;
  hp.denemeAc.onclick = denemeBasla;

  // ---------- Öğrenme modları: harf harf · hece hece · bütün kelime ----------
  const md = {
    butonlar: [...document.querySelectorAll('.modlar .mod')],
    bol: { harf: $('bolHarf'), hece: $('bolHece'), tum: $('bolTum') },
    harfAdim: $('harfAdim'), harfKartlar: $('harfKartlar'), harfDetay: $('harfDetay'), harfBirles: $('harfBirles'),
    harfIleri: $('harfIleri'), harfBirlestir: $('harfBirlestir'),
    tumHeceler: $('tumHeceler'), tumIpa: $('tumIpa'), tumTr: $('tumTr'), tumNormal: $('tumNormal'), tumYavas: $('tumYavas'),
  };
  // Harflerin alfabedeki adları (kelimedeki sesleriyle karıştırılmasın diye gösterilir)
  const HARF_ADI = { A: 'ey', B: 'bi', C: 'si', D: 'di', E: 'i', F: 'ef', G: 'ci', H: 'eyç', I: 'ay', J: 'cey', K: 'key', L: 'el', M: 'em',
    N: 'en', O: 'ou', P: 'pi', Q: 'kyu', R: 'ar', S: 'es', T: 'ti', U: 'yu', V: 'vi', W: 'dabılyu', X: 'eks', Y: 'uay', Z: 'zi' };
  let harfIdx = -1, birlestirNo = 0;

  function modSec(mod) {
    heceSira++; birlestirNo++;
    if (konusma) konusma.cancel();
    md.butonlar.forEach((b) => b.classList.toggle('aktif', b.dataset.mod === mod));
    Object.entries(md.bol).forEach(([k, e]) => { e.hidden = k !== mod; });
    heceIsaretle(-1);
  }
  md.butonlar.forEach((b) => { b.onclick = () => modSec(b.dataset.mod); });

  function harfKur() {
    const v = veri();
    const hf = v ? v.hf : [];
    harfIdx = -1; birlestirNo++;
    md.harfAdim.textContent = '1) Kelimeyi tanı. 2) Harflere sırayla dokun ya da "Sıradaki harf" ile ilerle; her harfin bu kelimedeki sesini oku. 3) Sonra "Birleştir" ile sesleri birleştir.';
    md.harfKartlar.className = '';
    md.harfKartlar.innerHTML = '';
    hf.forEach(([g, ipa, , vurgu], i) => {
      const b = document.createElement('button');
      b.className = 'harf' + (!ipa ? ' sessiz' : g.length > 1 ? ' grup' : '') + (vurgu ? ' vurgu' : '');
      b.innerHTML = '<span class="hb">' + g + '</span><span class="hi">' + (ipa || 'okunmaz') + '</span>';
      b.onclick = () => harfSec(i);
      md.harfKartlar.appendChild(b);
    });
    md.harfDetay.innerHTML = '<div class="dt">Bir harfe dokun ya da "Sıradaki harf" ile başla.</div>' +
      '<div class="dn">Mor kartlar: birlikte tek ses veren harfler · Üstü çizili: okunmayan harf · Turuncu nokta: vurgulu ses</div>';
    const sesli = hf.filter((x) => x[1]);
    md.harfBirles.className = '';
    md.harfBirles.innerHTML = '<div class="ipaz">' + sesli.map((x) => '<span class="nw">' + x[1] + '</span>').join(' <i>+</i> ') + ' <i>→</i> ' + kelime + '</div>' +
      '<div class="insa"><span>' + kelime + '</span></div>';
  }

  function harfSec(i) {
    const v = veri();
    if (!v || i < 0 || i >= v.hf.length) return;
    birlestirNo++;
    md.harfKartlar.classList.remove('yakin');
    const kartlar = [...md.harfKartlar.children];
    kartlar.forEach((k, j) => { k.classList.remove('birlesti'); if (k.classList.contains('simdi') && j !== i) k.classList.add('ogrenildi'); k.classList.toggle('simdi', j === i); });
    harfIdx = i;
    const [g, ipa, acik, vurgu] = v.hf[i];
    let html = '<div class="db">' + g + '<span class="ok">→</span><span class="ip">' + (ipa || '∅') + '</span></div>';
    if (!ipa) {
      html += '<div class="dt">' + g + (g.length > 1 ? ' harfleri' : ' harfi') + ' bu kelimede yazılır ama okunmaz.</div>';
    } else {
      html += '<div class="dt">Yaklaşık: ' + kacis(acik) + '</div>';
      if (g.length > 1) html += '<div class="dn">' + g.split('').join(' + ') + ' burada birlikte tek ses birimi olarak okunur.</div>';
      else if (HARF_ADI[g]) html += '<div class="dn">Dikkat: ' + g + ' harfinin adı "' + HARF_ADI[g] + '", ama bu kelimedeki sesi ' + ipa + '.</div>';
      if (vurgu) html += '<div class="dn">Bu ses vurgulu hecede; biraz daha güçlü söylenir.</div>';
    }
    html += '<div class="dn">Türkçe karşılıklar yaklaşıktır.</div>';
    md.harfDetay.innerHTML = html;
    sesler.tus();
  }

  function harfBirlestir() {
    const v = veri();
    if (!v) return;
    const no = ++birlestirNo;
    heceSira++;
    if (konusma) konusma.cancel();
    const kartlar = [...md.harfKartlar.children];
    kartlar.forEach((k) => k.classList.remove('simdi', 'birlesti'));
    md.harfKartlar.classList.remove('yakin');
    md.harfBirles.classList.remove('parla');
    const insa = md.harfBirles.querySelector('.insa');
    const parcalar = v.hf.map((x) => x[0]);
    md.harfDetay.innerHTML = '<div class="dt">Sesleri sırayla birleştiriyoruz…</div>';
    let k = 0;
    const adim = () => {
      if (no !== birlestirNo) return;
      if (k < parcalar.length) {
        kartlar[k].classList.add('birlesti', 'ogrenildi');
        const yapilan = parcalar.slice(0, k + 1).join(''), kalan = parcalar.slice(k + 1).join('');
        insa.innerHTML = kacis(yapilan) + '<span>' + kacis(kalan) + '</span>';
        md.harfDetay.innerHTML = '<div class="db">' + (k ? kacis(parcalar.slice(0, k).join('')) + ' + ' : '') + parcalar[k] + '<span class="ok">→</span>' + kacis(yapilan) + '</div>';
        k++;
        setTimeout(adim, 650);
      } else {
        md.harfKartlar.classList.add('yakin');
        md.harfBirles.classList.add('parla');
        insa.textContent = kelime + ' = ' + anlam;
        md.harfDetay.innerHTML = '<div class="dt">Şimdi kelimenin tamamını dinle: önce yavaş, sonra normal hızda.</div>';
        setTimeout(() => {
          if (no !== birlestirNo) return;
          kelimeSoyle(0.6, () => setTimeout(() => { if (no === birlestirNo) kelimeSoyle(0.95); }, 600));
        }, 500);
      }
    };
    adim();
  }

  md.harfIleri.onclick = () => harfSec(harfIdx + 1 < (veri() ? veri().hf.length : 0) ? harfIdx + 1 : 0);
  md.harfBirlestir.onclick = harfBirlestir;

  function tumKur() {
    const v = veri();
    const en = enHeceler();
    md.tumHeceler.innerHTML = en.map((h, i) => '<span class="' + (v && v.vurgu === i && en.length > 1 ? 'v' : '') + '">' + h + '</span>').join('<span class="nokta">·</span>');
    md.tumIpa.textContent = v ? v.ipa : '';
    md.tumTr.innerHTML = 'Yaklaşık okunuş: <b>' + kacis(okunus) + '</b><br>Anlamı: <b>' + kacis(anlam) + '</b>';
  }
  md.tumNormal.onclick = () => kelimeSoyle(0.95);
  md.tumYavas.onclick = () => kelimeSoyle(0.6);

  // ---------- Kendini dene ----------
  const dn = {
    kutu: $('deneme'), soru: $('denemeSoru'), alan: $('denemeAlan'), sonuc: $('denemeSonuc'), ilerleme: $('denemeIlerleme'),
    adimNo: $('denemeAdimNo'), atla: $('denemeAtla'), ileri: $('denemeIleri'), kapat: $('denemeKapat'),
  };
  const TanimaSinifi = window.SpeechRecognition || window.webkitSpeechRecognition;
  let adimlar = [], adimNo = 0, sonuclar = [], tanima = null;
  const karistir = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  function denemeBasla() {
    heceSira++;
    if (konusma) konusma.cancel();
    const cok = heceler().length > 1;
    adimlar = [];
    if (cok) adimlar.push(adimSirala, adimDuydugun);
    adimlar.push(adimEksik, adimOkunus);
    if (TanimaSinifi) adimlar.push(adimSoyle);
    adimNo = 0; sonuclar = [];
    hp.ders.hidden = true;
    dn.kutu.hidden = false;
    hp.perde.scrollTop = 0;
    adimGoster();
  }

  function ilerlemeYaz() {
    dn.ilerleme.innerHTML = adimlar.map((_, i) => '<span class="' + (sonuclar[i] === true ? 'dogru' : sonuclar[i] === false ? 'yanlis' : i === adimNo ? 'simdi' : '') + '"></span>').join('');
    dn.adimNo.textContent = adimNo < adimlar.length ? (adimNo + 1) + ' / ' + adimlar.length : 'Sonuç';
  }

  function adimGoster() {
    mikrofonDur();
    dn.sonuc.className = ''; dn.sonuc.innerHTML = '';
    dn.alan.innerHTML = '';
    dn.ileri.hidden = true; dn.atla.hidden = false;
    ilerlemeYaz();
    if (adimNo >= adimlar.length) { sonucGoster(); return; }
    adimlar[adimNo]();
  }

  function adimBitti(dogru, mesaj, ek) {
    if (sonuclar[adimNo] === undefined) sonuclar[adimNo] = dogru;
    dn.sonuc.className = dogru ? 'iyi' : 'kotu';
    dn.sonuc.innerHTML = kacis(mesaj) + (ek ? '<small>' + kacis(ek) + '</small>' : '');
    dn.alan.querySelectorAll('button.secenek').forEach((b) => { b.disabled = true; });
    dn.ileri.hidden = false; dn.atla.hidden = true;
    if (dogru) sesler.dogru(); else sesler.yanlis();
    ilerlemeYaz();
  }

  const dugme = (metin, sinif, tik) => {
    const b = document.createElement('button');
    b.className = 'secenek' + (sinif ? ' ' + sinif : '');
    b.innerHTML = metin;
    b.onclick = () => tik(b);
    dn.alan.appendChild(b);
    return b;
  };

  // 1) Heceleri doğru sıraya koy
  function adimSirala() {
    const en = enHeceler();
    dn.soru.innerHTML = 'Heceleri doğru sıraya koy.<span class="ipucu">Anlamı: ' + kacis(anlam) + '</span>';
    const yuvalar = document.createElement('div');
    yuvalar.className = 'yuvalar';
    const kutular = en.map(() => { const y = document.createElement('div'); y.className = 'yuva'; yuvalar.appendChild(y); return y; });
    dn.alan.appendChild(yuvalar);
    let sira = 0, hata = false;
    let karisik = karistir(en.map((h, i) => i));
    if (karisik.every((x, i) => x === i)) karisik = karisik.reverse();
    karisik.forEach((i) => {
      dugme(en[i], '', (b) => {
        if (en[i] === en[sira]) {
          kutular[sira].textContent = en[i]; kutular[sira].classList.add('dolu');
          b.classList.add('kullanildi'); b.disabled = true;
          sesler.tus();
          if (++sira === en.length) adimBitti(!hata, hata ? 'Tamamlandı, ama bir yanlış oldu.' : 'Doğru sıra!', en.join(' + ') + ' = ' + kelime);
        } else {
          hata = true;
          b.classList.remove('yanlis'); void b.offsetWidth; b.classList.add('yanlis');
          sesler.yanlis();
        }
      });
    });
  }

  // 2) Duyduğun heceyi seç
  function adimDuydugun() {
    const en = enHeceler(), tr = heceler();
    const hedef = Math.floor(Math.random() * en.length);
    const cal = () => { if (konusma) { konusma.cancel(); konusma.speak(soyle(tr[hedef], 'tr', 0.8)); } };
    dn.soru.innerHTML = 'Dinlediğin hece hangisi?<span class="ipucu">Tekrar dinlemek için 🔊 düğmesine bas.</span>';
    const d = document.createElement('button'); d.className = 'dinleDugme'; d.textContent = '🔊'; d.onclick = cal;
    const sar = document.createElement('div'); sar.style.width = '100%'; sar.appendChild(d); dn.alan.appendChild(sar);
    karistir(en.map((h, i) => i)).forEach((i) => {
      dugme(en[i], '', (b) => {
        const dogru = en[i] === en[hedef];
        b.classList.add(dogru ? 'dogru' : 'yanlis');
        if (!dogru) [...dn.alan.querySelectorAll('.secenek')].find((x) => x.textContent === en[hedef]).classList.add('dogru');
        adimBitti(dogru, dogru ? 'Doğru!' : 'Duyduğun hece ' + en[hedef] + ' idi.', en[hedef] + ' → yaklaşık "' + tr[hedef] + '"');
      });
    });
    setTimeout(cal, 300);
  }

  // 3) Eksik harfi tamamla: önce okunmayan ya da birlikte ses veren harflerden seç
  function adimEksik() {
    const v = veri();
    let adaylar = [];
    if (v) {
      let k = 0;
      v.h.forEach(([parca]) => parca.forEach(([m, t]) => { for (let j = 0; j < m.length; j++) { if (t !== 'n') adaylar.push(k + j); } k += m.length; }));
    }
    if (!adaylar.length) adaylar = [...kelime].map((_, i) => i).filter((i) => 'AEIOUY'.includes(kelime[i]));
    if (!adaylar.length) adaylar = [...kelime].map((_, i) => i);
    const yer = adaylar[Math.floor(Math.random() * adaylar.length)];
    const harf = kelime[yer];
    let sik = karistir([...'ABCDEFGHIKLMNOPRSTUWY'].filter((h) => h !== harf)).slice(0, 3);
    sik = karistir([harf, ...sik]);
    const yaz = (h) => kacis(kelime.slice(0, yer)) + '<b>' + h + '</b>' + kacis(kelime.slice(yer + 1));
    dn.soru.innerHTML = 'Eksik harfi tamamla.<span class="ipucu">' + kacis(anlam) + ' · okunuşu: ' + kacis(okunus) + '</span>';
    const k = document.createElement('div'); k.className = 'eksikKelime'; k.innerHTML = yaz('_'); dn.alan.appendChild(k);
    sik.forEach((h) => dugme(h, '', (b) => {
      const dogru = h === harf;
      b.classList.add(dogru ? 'dogru' : 'yanlis');
      k.innerHTML = yaz(harf);
      const sessiz = v && (() => { let n = 0; for (const [parca] of v.h) for (const [m, t] of parca) { if (yer >= n && yer < n + m.length) return t; n += m.length; } return 'n'; })();
      const not = sessiz === 's' ? harf + ' bu kelimede yazılır ama okunmaz.' : sessiz === 'g' ? harf + ' yanındaki harfle birlikte tek bir ses verir.' : '';
      adimBitti(dogru, dogru ? 'Doğru: ' + kelime : 'Doğrusu: ' + kelime, not);
    }));
  }

  // 4) Doğru okunuşu seç
  function adimOkunus() {
    const dogru = okunus.replace(/-/g, '·');
    const harfHarf = kelime.toLowerCase().replace(/c([eiy])/g, 's$1').replace(/w/g, 'v').replace(/q/g, 'k').replace(/x/g, 'ks');
    const degistir = (t) => {
      const ciftler = [['ı', 'a'], ['ey', 'a'], ['ay', 'i'], ['i', 'e'], ['e', 'a'], ['o', 'a'], ['u', 'o'], ['ş', 's'], ['ç', 'k'], ['c', 'g']];
      for (const [a, b] of karistir(ciftler)) { if (t.includes(a)) { const yeni = t.replace(a, b); if (yeni !== t) return yeni; } }
      return t + 'e';
    };
    let sik = [dogru, harfHarf, degistir(dogru)];
    sik = [...new Set(sik)];
    while (sik.length < 3) sik.push(degistir(sik[sik.length - 1]));
    dn.soru.innerHTML = kacis(kelime) + ' nasıl okunur?<span class="ipucu">İstersen önce 🔊 ile dinle.</span>';
    const d = document.createElement('button'); d.className = 'dinleDugme'; d.textContent = '🔊'; d.onclick = () => kelimeSoyle(0.85);
    const sar = document.createElement('div'); sar.style.width = '100%'; sar.appendChild(d); dn.alan.appendChild(sar);
    karistir(sik).forEach((s) => dugme(s, 'genis', (b) => {
      const ok = s === dogru;
      b.classList.add(ok ? 'dogru' : 'yanlis');
      if (!ok) [...dn.alan.querySelectorAll('.secenek')].find((x) => x.textContent === dogru).classList.add('dogru');
      adimBitti(ok, ok ? 'Doğru!' : 'Doğru okunuş: ' + dogru,
        s === harfHarf && !ok ? 'İngilizce kelimeler çoğu zaman yazıldığı gibi okunmaz.' : (veri() ? 'IPA: ' + veri().ipa : ''));
    }));
  }

  // 5) Söyle: telefonun ses tanıması kelimeyi anlıyor mu? (telaffuz puanı değildir)
  function adimSoyle() {
    dn.soru.innerHTML = 'Şimdi sen söyle: <b>' + kacis(kelime.toLowerCase()) + '</b>' +
      '<span class="ipucu">Mikrofona bas ve kelimeyi söyle. Telefon yalnızca kelimeyi tanıyıp tanımadığını söyler; bu bir telaffuz puanı değildir.</span>';
    const m = document.createElement('button'); m.className = 'mikrofon'; m.textContent = '🎤';
    const d = document.createElement('button'); d.className = 'dinleDugme'; d.textContent = '🔊'; d.onclick = () => kelimeSoyle(0.85);
    const sar = document.createElement('div'); sar.style.cssText = 'width:100%;display:flex;gap:18px;justify-content:center;align-items:center';
    sar.append(d, m); dn.alan.appendChild(sar);
    m.onclick = () => {
      if (tanima) { mikrofonDur(); return; }
      try {
        tanima = new TanimaSinifi();
        tanima.lang = 'en-US'; tanima.maxAlternatives = 5; tanima.interimResults = false;
        tanima.onresult = (e) => {
          const duyulan = [...e.results[0]].map((r) => r.transcript.trim().toLowerCase());
          const tanidi = duyulan.some((t) => t.replace(/[^a-z ]/g, '').split(' ').includes(kelime.toLowerCase()));
          if (tanidi) adimBitti(true, 'Telefon kelimeyi tanıdı: "' + kelime.toLowerCase() + '"', 'Bu, sesinin anlaşılır olduğunu gösterir; kusursuz telaffuz puanı değildir.');
          else { dn.sonuc.className = 'kotu'; dn.sonuc.innerHTML = 'Telefon "' + kacis(duyulan[0] || '?') + '" anladı. Bir daha dene.<small>Dinle, heceleri hatırla ve tekrar söyle. İstersen Atla.</small>'; }
        };
        tanima.onerror = (e) => {
          dn.sonuc.className = 'kotu';
          dn.sonuc.innerHTML = e.error === 'not-allowed' ? 'Mikrofon izni verilmedi.<small>İzin vermek istemezsen bu adımı atlayabilirsin.</small>' : 'Ses alınamadı, bir daha dene.';
        };
        tanima.onend = () => { tanima = null; m.classList.remove('dinliyor'); };
        tanima.start();
        m.classList.add('dinliyor');
        dn.sonuc.className = ''; dn.sonuc.textContent = 'Dinliyorum…';
      } catch (err) { tanima = null; dn.sonuc.textContent = 'Ses tanıma bu cihazda çalışmadı.'; }
    };
  }

  function mikrofonDur() { if (tanima) { try { tanima.abort(); } catch (e) {} tanima = null; } }

  function sonucGoster() {
    const dogru = sonuclar.filter((x) => x === true).length;
    dn.soru.innerHTML = '<div class="skor">' + dogru + ' / ' + adimlar.length + '</div>' +
      (dogru === adimlar.length ? 'Harika! Bu kelimenin okunuşunu öğrendin.' : 'İyi gidiyorsun. Dersi bir kez daha dinleyip tekrar deneyebilirsin.');
    dn.atla.hidden = true;
    dugme('🔁 Tekrar dene', 'genis', denemeBasla);
    dugme('📖 Derse dön', 'genis', denemeKapat);
    if (dogru === adimlar.length) sesler.bolum();
  }

  function denemeKapat() { mikrofonDur(); dn.kutu.hidden = true; hp.ders.hidden = false; hp.perde.scrollTop = 0; }

  dn.atla.onclick = () => { if (sonuclar[adimNo] === undefined) sonuclar[adimNo] = false; adimNo++; adimGoster(); };
  dn.ileri.onclick = () => { adimNo++; adimGoster(); };
  dn.kapat.onclick = denemeKapat;

  // ---------- Klavye ----------
  const SIRALAR = ['QWERTYUIOP', 'ASDFGHJKL', '↺ZXCVBNM⌫'];
  SIRALAR.forEach((sira) => {
    const s = document.createElement('div');
    s.className = 'sira';
    [...sira].forEach((h) => {
      const b = document.createElement('button');
      b.className = 'tus';
      b.textContent = h;
      if (h === '⌫') { b.classList.add('ozel'); b.setAttribute('aria-label', 'Sil'); b.onclick = harfSil; }
      else if (h === '↺') { b.classList.add('ozel'); b.setAttribute('aria-label', 'Temizle'); b.onclick = temizle; }
      else b.onclick = () => harfYaz(h);
      s.appendChild(b);
    });
    el.klavye.appendChild(s);
  });

  function tusBoyu() {
    const y = Math.max(38, Math.min(54, window.innerHeight * 0.064));
    document.documentElement.style.setProperty('--tus-y', y + 'px');
  }

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Backspace') { e.preventDefault(); harfSil(); }
    else if (e.key === 'Enter') {
      if (faz === 'yaz') kontrolEt();
      else if (faz === 'bitti') sonraki();
      else if (faz === 'kaybetti') kelimeKur();
    }
    else if (/^[a-zA-Z]$/.test(e.key)) harfYaz(e.key.toUpperCase());
  });

  // ---------- Düğmeler ----------
  el.dinle.onclick = dinlet;
  el.kontrol.onclick = kontrolEt;
  el.ipucu.onclick = ipucuVer;
  el.gec.onclick = gec;
  el.sonraki.onclick = sonraki;
  el.tekrar.onclick = kelimeKur;
  el.hecele.onclick = heceAc;
  el.kart.onclick = () => { if (faz === 'goster' && performance.now() - baslangic > 800) yazBasla(); };
  el.ses.onclick = () => { kayit.ses = !kayit.ses; kaydet(); ustGuncelle(); };
  el.basla.onclick = () => { sesAc(); el.acilis.classList.remove('acik'); sonraki(); };
  el.sifirla.onclick = () => {
    if (!confirm('Bütün ilerleme silinsin mi?')) return;
    kayit = varsayilan(); kaydet(); ustGuncelle(); ilerlemeCiz();
    el.sifirla.textContent = 'İlerleme sıfırlandı';
  };
  window.addEventListener('resize', () => { tusBoyu(); kutuBoyu(); });

  // ---------- Açılış ----------
  tusBoyu();
  ustGuncelle();
  ilerlemeCiz();
  baslikYaz();
  if (kayit.seviye > 0) el.basla.textContent = 'DEVAM ET · BÖLÜM ' + (bolumNo() + 1);
  else el.sifirla.style.display = 'none';

  // ---------- Ders deneme bağlantısı: ?ders=CAT ----------
  // Oyuna dokunmadan herhangi bir kelimenin ders sayfasını açar (deneme kelimeleri ve oyundaki kelimeler).
  const dersParam = (new URLSearchParams(location.search).get('ders') || '').toUpperCase();
  if (dersParam && HECE_VERI[dersParam]) {
    const v = HECE_VERI[dersParam];
    const oyundaki = KELIMELER.find((x) => x[0] === dersParam);
    kelime = dersParam;
    anlam = oyundaki ? oyundaki[1] : (v.anlam || '');
    okunus = oyundaki ? oyundaki[2] : v.h.map((x) => x[1]).join('-');
    el.acilis.classList.remove('acik');
    heceAc();
    hp.kapat.onclick = () => { heceKapat(); el.acilis.classList.add('acik'); };
  }
})();
