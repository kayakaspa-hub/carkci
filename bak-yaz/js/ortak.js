// İngilizce Telaffuz — ortak yardımcılar ve ses altyapısı (seslendirme + kısa efekt sesleri).
// Seslendirme telefonun kendi metin okumasıyla (Web Speech API) yapılır; hazır ses kaydı yoktur.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const kacis = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const karistir = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  function bilgi(metin) {
    const e = $('bilgi');
    e.textContent = metin;
    e.classList.add('acik');
    clearTimeout(bilgi.t);
    bilgi.t = setTimeout(() => e.classList.remove('acik'), 2200);
  }
  // Üst üste açılan sayfalar (ders, oyun...) için telefonun geri tuşu: geri tuşu en üstteki sayfayı kapatır
  const yigin = [];
  let atla = 0;
  const Katman = {
    ac(kapat) { yigin.push(kapat); history.pushState({ katman: yigin.length }, ''); },
    // Sayfa kendi düğmesiyle kapandığında çağrılır: geçmişteki kaydını da siler
    // sonra: geçmiş kaydı silindikten sonra çalışacak iş (ör. başka sekmeye geçmek)
    kapandi(sonra) {
      if (yigin.length) { yigin.pop(); atla++; bekleyen.push(sonra || null); history.back(); } else if (sonra) sonra();
    },
  };
  const bekleyen = [];
  window.addEventListener('popstate', () => {
    if (atla) { atla--; const f = bekleyen.shift(); if (f) f(); return; }
    const kapat = yigin.pop();
    if (kapat) kapat();
  });

  // Uzun kelimeyi tek satıra sığdıracak yazı boyutu (büyük harf, kalın yazı için yaklaşık genişlik)
  const sigdir = (el, enBuyuk) => { const n = Math.max(1, el.textContent.length); el.style.fontSize = `min(${enBuyuk}px, ${(66 / (n * 0.74)).toFixed(2)}vw)`; };
  window.Ortak = { $, kacis, karistir, bilgi, sigdir };
  window.Katman = Katman;

  // ---- Efekt sesleri (tuş, doğru, yanlış...) ----
  let ses = null;
  function sesAc() {
    if (ses) return;
    try { ses = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ses = null; }
  }
  // Tarayıcı, ses motorunu ancak bir dokunuştan sonra başlatmaya izin verir
  document.addEventListener('pointerdown', sesAc, { once: true });
  function ton(frek, sure = 0.12, tip = 'sine', guc = 0.18, gecikme = 0) {
    if (!window.Ilerleme.veri.ayar.efekt || !ses) return;
    const t = ses.currentTime + gecikme;
    const o = ses.createOscillator(), g = ses.createGain();
    o.type = tip; o.frequency.setValueAtTime(frek, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(guc, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g).connect(ses.destination); o.start(t); o.stop(t + sure + 0.02);
  }
  const efekt = {
    tus: () => ton(660, 0.06, 'triangle', 0.08),
    sil: () => ton(330, 0.07, 'triangle', 0.08),
    bolum: () => [523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, 0.3, 'triangle', 0.14, i * 0.11)),
    dogru: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.25, 'sine', 0.16, i * 0.09)),
    yanlis: () => { ton(220, 0.22, 'square', 0.06); ton(180, 0.28, 'square', 0.06, 0.12); },
    ipucu: () => { ton(990, 0.12, 'sine', 0.12); ton(1320, 0.16, 'sine', 0.1, 0.07); },
  };

  // ---- Seslendirme ----
  // Kural: bir aksanın sesi yoksa onun yerine başka aksanın sesi ÇALINMAZ (İngiliz düğmesi Amerikan sesiyle okumaz,
  // İngiliz ses dosyası yoksa Amerikan dosyası çalınmaz). Bunun yerine kullanıcıya neden ses olmadığı söylenir.
  const gercek = window.speechSynthesis;
  const sesListesi = () => (gercek ? gercek.getVoices() : []);
  const AKSAN_DIL = { us: /^en[-_]US$/i, uk: /^en[-_]GB$/i };
  // aksan: 'us' (Amerikan) ya da 'uk' (İngiliz); yalnızca İngilizce için
  function sesSec(dil, aksan) {
    const sesler = sesListesi();
    if (dil === 'en') return sesler.find((v) => AKSAN_DIL[aksan === 'uk' ? 'uk' : 'us'].test(v.lang)) || null;
    return sesler.find((v) => /^tr[-_]TR$/i.test(v.lang)) || sesler.find((v) => v.lang.toLowerCase().startsWith(dil)) || null;
  }
  // Telefonda o aksanın sesi var mı? Ses listesi boşsa (bazı tarayıcılar listeyi vermez) Amerikan için tarayıcıya güvenilir,
  // İngiliz için doğrulanamadığından "yok" sayılır.
  const aksanSesiVar = (aksan) => {
    const l = sesListesi();
    if (aksan === 'uk') return l.some((v) => AKSAN_DIL.uk.test(v.lang));
    return !l.length || l.some((v) => AKSAN_DIL.us.test(v.lang));
  };
  const ingilizSesVar = () => aksanSesiVar('uk');
  const YOK_NOTU = {
    uk: 'Bu telefonda İngiliz İngilizcesi sesi yok, bu yüzden çalınmadı. Ayarlar → Metin okuma çıkışı bölümünden "English (United Kingdom)" sesini yükleyebilirsin.',
    us: 'Bu telefonda Amerikan İngilizcesi sesi yok, bu yüzden çalınmadı. Ayarlar → Metin okuma çıkışı bölümünden "English (United States)" sesini yükleyebilirsin.',
  };
  // Bir okuma nesnesi hazırlar (çalmaz). Aksanın sesi yoksa nesne "engelli" işaretlenir ve çalınmaz.
  function soyle(metin, dil, hiz, aksan) {
    const ak = aksan === 'uk' ? 'uk' : 'us';
    const u = new SpeechSynthesisUtterance(metin);
    u.lang = dil === 'en' ? (ak === 'uk' ? 'en-GB' : 'en-US') : 'tr-TR';
    const v = sesSec(dil, ak);
    if (v) u.voice = v;
    u.rate = hiz;
    if (dil === 'en' && !aksanSesiVar(ak)) u.__engel = ak;
    return u;
  }
  if (gercek) { gercek.getVoices(); gercek.onvoiceschanged = () => gercek.getVoices(); }
  // Uygulamanın kullandığı seslendirici: engelli okuma nesnelerini çalmaz, nedenini söyler
  const konusma = gercek ? {
    speak(u) {
      if (u && u.__engel) { bilgi(YOK_NOTU[u.__engel]); if (u.onend) setTimeout(() => u.onend({}), 0); return; }
      gercek.speak(u);
    },
    cancel: () => gercek.cancel(),
    getVoices: () => gercek.getVoices(),
  } : null;
  const kes = () => { if (gercek) gercek.cancel(); };

  // Hemen çalar (öncekini keser). bitti: okuma bitince çağrılır
  function cal(metin, dil, hiz, aksan, bitti) {
    if (!konusma) { bilgi('Bu cihaz seslendirmeyi desteklemiyor.'); if (bitti) bitti(); return; }
    window.Ses.kes();
    const u = soyle(metin, dil, hiz, aksan);
    if (bitti) u.onend = u.onerror = bitti;
    konusma.speak(u);
  }

  // ---- Önceden üretilmiş ses dosyaları ----
  // ses/us/AE.mp3: tek tek sesler (fonemler). Her aksanın dosyası ayrıdır; birinin dosyası öbürünün yerine çalınmaz.
  const DOSYA = window.SES_DOSYALARI || { us: [], uk: [] };
  let calan = null;
  const sesVar = (kimlik, aksan) => (DOSYA[aksan === 'uk' ? 'uk' : 'us'] || []).includes(kimlik);
  function dosyaCal(yol, bitti) {
    window.Ses.kes();
    calan = new Audio(yol);
    if (bitti) { calan.onended = bitti; calan.onerror = bitti; }
    calan.play().catch(() => { if (bitti) bitti(); });
    return true;
  }
  function sesCal(kimlik, aksan, bitti) {
    const a = aksan === 'uk' ? 'uk' : 'us';
    if (!sesVar(kimlik, a)) return false;
    return dosyaCal('ses/' + a + '/' + kimlik + '.mp3', bitti);
  }
  // Kelime kayıtları: ses/kelime/us/CAT.mp3 — yoksa telefonun o aksandaki sesi okur (o da yoksa çalınmaz)
  const kelimeKaydiVar = (w, aksan) => (DOSYA['kelime_' + (aksan === 'uk' ? 'uk' : 'us')] || []).includes(w);
  function kelime(w, aksan, hiz, bitti) {
    const a = aksan === 'uk' ? 'uk' : 'us';
    const W = String(w).toUpperCase();
    if ((hiz || 1) >= 0.85 && kelimeKaydiVar(W, a)) return dosyaCal('ses/kelime/' + a + '/' + W + '.mp3', bitti);
    cal(String(w).toLowerCase(), 'en', hiz || 0.9, a, bitti);
    return true;
  }
  // Hece ve harf grubu kayıtları (IPA'dan üretilir, yalnızca Amerikan): ses/parca/<IPA'nın UTF-8 onaltılık kodu>.mp3
  const parcaKimlik = (ipa) => [...new TextEncoder().encode(String(ipa).replace(/[/ˈˌ.]/g, ''))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const parcaVar = (ipa) => (DOSYA.parca || []).includes(parcaKimlik(ipa));
  function parcaCal(ipa, bitti) {
    if (!parcaVar(ipa)) return false;
    return dosyaCal('ses/parca/' + parcaKimlik(ipa) + '.mp3', bitti);
  }
  const kesEski = kes;
  const kesHepsi = () => { kesEski(); if (calan) { calan.pause(); calan.onended = null; calan = null; } };

  window.Ses = { konusma, soyle, cal, kes: kesHepsi, efekt, sesAc, ingilizSesVar, aksanSesiVar, sesVar, sesCal, kelime, kelimeKaydiVar, parcaKimlik, parcaVar, parcaCal,
    dosyaSayisi: () => (DOSYA.us || []).length };
})();
