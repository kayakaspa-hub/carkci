// İngilizce Telaffuz — kullanıcı ilerlemesi. Yalnızca bu telefonda (localStorage) saklanır; hesap ve sunucu yoktur.
(() => {
  'use strict';
  const ANAHTAR = 'ingtel-v1';
  const bos = () => ({
    v: 1,
    incelenen: {},   // KELIME: ilk inceleme zamanı (ders sayfası açıldı)
    deneme: {},      // KELIME: { son, enIyi, toplam, sayi, tarih }  (Kendini dene sonuçları)
    beceri: {},      // tur: { d: doğru, t: toplam }  (hece, dinleme, harf, okuma, soyleme)
    ayar: { efekt: true },
  });
  let veri;
  try { veri = Object.assign(bos(), JSON.parse(localStorage.getItem(ANAHTAR)) || {}); } catch (e) { veri = bos(); }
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
    // Son denemesi tam olmayan kelimeler, en eskisi önce
    tekrarListesi() {
      return Object.entries(veri.deneme).filter(([, d]) => d.son !== d.toplam).sort((a, b) => a[1].tarih - b[1].tarih).map(([w]) => w);
    },
    ozet(kelimeler) {
      let ogrenilen = 0, incelenen = 0;
      kelimeler.forEach((w) => { const s = this.durum(w); if (s) incelenen++; if (s === 'ogrenildi') ogrenilen++; });
      return { ogrenilen, incelenen, toplam: kelimeler.length };
    },
    sifirla() { veri = bos(); kaydet(); },
  };
})();
