// İngilizce Telaffuz — Pratik > Bak & Yaz hafıza oyunu: kelimeyi 3 saniye gör, kart kapanınca harfi harfine yaz.
// 30 bölüm × 8 kelime. Dışarıya açılan: Oyun.ac(), Oyun.kapat(), Oyun.ozet()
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
  const varsayilan = () => ({ seviye: 0, can: CAN, puan: 0, altin: 10, yildiz: {} });
  let kayit;
  try { kayit = Object.assign(varsayilan(), JSON.parse(localStorage.getItem(KAYIT)) || {}); } catch (e) { kayit = varsayilan(); }
  const kaydet = () => { try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (e) {} };

  // ---------- Ses (ortak altyapı) ----------
  const sesler = window.Ses.efekt;
  const sesAc = window.Ses.sesAc;
  const { konusma, soyle } = window.Ses;
  const bilgi = window.Ortak.bilgi;
  const ayar = () => window.Ilerleme.veri.ayar;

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
    el.ses.textContent = ayar().efekt ? '🔊' : '🔇';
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
    window.Ders.kapat();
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
  function sesiKes() { window.Ses.kes(); el.dinle.classList.remove('caliyor'); }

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
  el.hecele.onclick = (e) => { e.stopPropagation(); sesiKes(); window.Ders.ac(kelime); };
  el.kart.onclick = () => { if (faz === 'goster' && performance.now() - baslangic > 800) yazBasla(); };
  el.ses.onclick = () => { ayar().efekt = !ayar().efekt; window.Ilerleme.kaydet(); ustGuncelle(); };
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
  function baslaYazisi() {
    if (kayit.seviye > 0 && kayit.seviye < KELIMELER.length) el.basla.textContent = 'DEVAM ET · BÖLÜM ' + (bolumNo() + 1);
    el.sifirla.style.display = kayit.seviye > 0 ? '' : 'none';
  }
  baslaYazisi();

  // Oyun ekranı: Pratik'ten açılır, "Pratiğe dön" ya da üstteki bölüm sekmesiyle duraklatılır
  const ekran = $('oyunEkrani');
  function duraklat() {
    if (faz === 'goster' || faz === 'yaz' || faz === 'bekle') { cancelAnimationFrame(kare); faz = 'bekle'; }
    sesiKes();
    baslaYazisi();
    el.acilis.classList.add('acik');
  }
  $('seviyeSekme').onclick = duraklat;
  $('oyundanCik').onclick = () => window.Oyun.kapat();
  function kapatIc() {
    if (ekran.hidden) return;
    cancelAnimationFrame(kare); if (faz === 'goster' || faz === 'yaz') faz = 'bekle';
    sesiKes(); ekran.hidden = true;
    if (window.Uygulama) window.Uygulama.yenile();
  }
  window.Oyun = {
    ac() { ekran.hidden = false; tusBoyu(); duraklat(); window.Katman.ac(kapatIc); },
    kapat() { if (ekran.hidden) return; window.Ders.kapat(); kapatIc(); window.Katman.kapandi(); },
    ozet: () => ({ bolum: Math.min(bolumNo() + 1, BOLUMLER.length), bolumSayisi: BOLUMLER.length, puan: kayit.puan, bitenKelime: Math.min(kayit.seviye, KELIMELER.length), toplam: KELIMELER.length }),
  };
})();
