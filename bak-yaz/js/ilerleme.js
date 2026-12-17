// İngilizce Telaffuz — kullanıcı ilerlemesi. Yalnızca bu telefonda (localStorage) saklanır; hesap ve sunucu yoktur.
(() => {
  'use strict';
  const ANAHTAR = 'ingtel-v1';
  const bos = () => ({
    v: 2,
    incelenen: {},   // KELIME: ilk inceleme zamanı (ders sayfası açıldı)
    deneme: {},      // KELIME: { son, enIyi, toplam, sayi, tarih }  (Kendini dene sonuçları)
    beceri: {},      // tur: { d: doğru, t: toplam }  (hece, dinleme, harf, okuma, soyleme)
    dersler: {},     // ders id: { tamam, enIyi (%), son (%), sayi, tarih }
    harfHata: {},
    telaffuz: {},    // KELIME: { son, enIyi, sayi, tarih } yalnızca gerçek (Azure) telaffuz puanları
    srs: {},         // KELIME: { kutu 0-5, sonraki (zaman) }  aralıklı tekrar
    ayar: { efekt: true, aksan: 'us' },
  });
  let veri;
  // Kayıt bozuksa ya da bir alanı eksik/yanlış türdeyse o alanı boş başlat (uygulama asla kayıt yüzünden açılmaz hâle gelmesin)
  const nesne = (x) => x && typeof x === 'object' && !Array.isArray(x);
  try {
    const okunan = JSON.parse(localStorage.getItem(ANAHTAR));
    veri = bos();
    if (nesne(okunan)) Object.keys(okunan).forEach((k) => { if (k === 'v' || nesne(okunan[k])) veri[k] = okunan[k]; });
  } catch (e) { veri = bos(); }
  veri.telaffuz = veri.telaffuz || {};
  // Aralıklı tekrar (Leitner kutuları): tam doğru → bir üst kutu, hata → ilk kutu ve hemen tekrar.
  const GUN = 86400000;
  const ARALIK = [0, 1, 3, 7, 14, 30]; // gün
  if (!nesne(veri.srs) || !Object.keys(veri.srs).length && Object.keys(veri.deneme).length) {
    veri.srs = {};
    Object.entries(veri.deneme).forEach(([w, d]) => {
      veri.srs[w] = d.son === d.toplam ? { kutu: 1, sonraki: (d.tarih || Date.now()) + GUN } : { kutu: 0, sonraki: d.tarih || Date.now() };
    });
  }
  veri.ayar = Object.assign(bos().ayar, veri.ayar);
  // 5 bölümlük düzene geçiş (v2): alfabe artık her harf için ayrı ders (h-A … h-Z).
  // Eski "Harfler A–E" gibi bir grup dersini geçen kullanıcı o gruptaki harf derslerini geçmiş sayılır.
  // Eski kayıt silinmez; geçişten önceki hâli bir kez yedeklenir (ingtel-v1-yedek-bolum).
  if ((veri.v || 1) < 2) {
    try {
      const ham = localStorage.getItem(ANAHTAR);
      if (ham && !localStorage.getItem(ANAHTAR + '-yedek-bolum')) localStorage.setItem(ANAHTAR + '-yedek-bolum', ham);
    } catch (e) {}
    ((window.ALFABE && window.ALFABE.dersler) || []).forEach((d) => {
      const k = veri.dersler[d.id];
      if (d.tekrar || !k || !d.harfler) return;
      d.harfler.forEach((L) => { if (!veri.dersler['h-' + L]) veri.dersler['h-' + L] = { ...k, tasindi: d.id }; });
    });
    veri.v = 2;
    try { localStorage.setItem(ANAHTAR, JSON.stringify(veri)); } catch (e) {}
  }
  // Eski Bak & Yaz kaydındaki ses ayarını taşı
  try { const eski = JSON.parse(localStorage.getItem('bakyaz-v2')); if (eski && eski.ses === false && !localStorage.getItem(ANAHTAR)) veri.ayar.efekt = false; } catch (e) {}

  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(veri)); } catch (e) {} };

  window.Ilerleme = {
    get veri() { return veri; },
    kaydet,
    incelendi(w) { if (!veri.incelenen[w]) { veri.incelenen[w] = Date.now(); kaydet(); } },
    // adimlar: [{ tur, dogru }]
    denemeSonucu(w, dogru, toplam, adimlar) {
      const k = veri.deneme[w] || { enIyi: 0, sayi: 0 };
      k.son = dogru; k.toplam = toplam; k.enIyi = Math.max(k.enIyi || 0, dogru); k.sayi = (k.sayi || 0) + 1; k.tarih = Date.now();
      veri.deneme[w] = k;
      const r = veri.srs[w] || { kutu: 0 };
      r.kutu = dogru === toplam ? Math.min(r.kutu + 1, ARALIK.length - 1) : 0;
      r.sonraki = Date.now() + ARALIK[r.kutu] * GUN;
      veri.srs[w] = r;
      (adimlar || []).forEach(({ tur, dogru: d }) => {
        const b = veri.beceri[tur] || { d: 0, t: 0 };
        b.t += 1; if (d) b.d += 1;
        veri.beceri[tur] = b;
      });
      this.incelendi(w);
      kaydet();
    },
    // '' | 'incelendi' | 'tekrar' | 'ogrenildi'
    durum(w) {
      const d = veri.deneme[w];
      if (d) return d.son === d.toplam ? 'ogrenildi' : 'tekrar';
      return veri.incelenen[w] ? 'incelendi' : '';
    },
    // Zamanı gelmiş tekrarlar: hatalı kelimeler hemen, doğru bilinenler 1-3-7-14-30 gün sonra; en eskisi önce
    tekrarListesi() {
      const simdi = Date.now();
      return Object.entries(veri.srs).filter(([, r]) => r.sonraki <= simdi).sort((a, b) => a[1].sonraki - b[1].sonraki).map(([w]) => w);
    },
    // { kutu, gun (kalan gün, 0 = bugün) } ya da null
    tekrarBilgisi(w) {
      const r = veri.srs[w];
      return r ? { kutu: r.kutu, gun: Math.max(0, Math.ceil((r.sonraki - Date.now()) / GUN)) } : null;
    },
    // En yakın gelecek tekrar (gün) — bekleyen yoksa
    sonrakiTekrarGunu() {
      const simdi = Date.now();
      const g = Object.values(veri.srs).map((r) => r.sonraki).filter((t) => t > simdi).sort((a, b) => a - b)[0];
      return g ? Math.ceil((g - simdi) / GUN) : null;
    },
    ozet(kelimeler) {
      let ogrenilen = 0, incelenen = 0;
      kelimeler.forEach((w) => { const s = this.durum(w); if (s) incelenen++; if (s === 'ogrenildi') ogrenilen++; });
      return { ogrenilen, incelenen, toplam: kelimeler.length };
    },
    // Seviye 1 gibi derslerin sonucu. yuzde: ilk denemede doğru oranı; gecti: barajı geçti mi
    dersSonucu(id, yuzde, gecti) {
      const d = veri.dersler[id] || { tamam: false, enIyi: 0, sayi: 0 };
      d.son = yuzde; d.enIyi = Math.max(d.enIyi, yuzde); d.sayi += 1; d.tarih = Date.now();
      if (gecti) d.tamam = true;
      veri.dersler[id] = d; kaydet();
    },
    dersTamam: (id) => !!(veri.dersler[id] && veri.dersler[id].tamam),
    // Bir sınav sorusunun sonucu: beceriye ve harf hatalarına işlenir
    soruSonucu(tur, dogru, harfi) {
      const b = veri.beceri[tur] || { d: 0, t: 0 };
      b.t += 1; if (dogru) b.d += 1; veri.beceri[tur] = b;
      if (harfi) {
        const h = veri.harfHata[harfi] || 0;
        if (dogru) { if (h > 1) veri.harfHata[harfi] = h - 1; else delete veri.harfHata[harfi]; } else veri.harfHata[harfi] = h + 1;
      }
      kaydet();
    },
    telaffuzSonucu(w, puan) {
      const t = veri.telaffuz[w] || { enIyi: 0, sayi: 0 };
      t.son = puan; t.enIyi = Math.max(t.enIyi, puan); t.sayi += 1; t.tarih = Date.now();
      veri.telaffuz[w] = t; kaydet();
    },
    telaffuzOzet() {
      const l = Object.values(veri.telaffuz);
      return { sayi: l.length, ortalama: l.length ? Math.round(l.reduce((a, t) => a + t.son, 0) / l.length) : null };
    },
    sifirla() { const ayar = veri.ayar; veri = bos(); veri.ayar = ayar; kaydet(); },
  };
})();
