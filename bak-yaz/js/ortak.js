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
  const konusma = window.speechSynthesis;
  // aksan: 'us' (Amerikan) ya da 'uk' (İngiliz); yalnızca İngilizce için
  function sesSec(dil, aksan) {
    const sesler = konusma ? konusma.getVoices() : [];
    const tam = { en: aksan === 'uk' ? ['en-GB', 'en_GB'] : ['en-US', 'en_US', 'en-GB', 'en_GB'], tr: ['tr-TR', 'tr_TR'] }[dil];
    const t = sesler.find((v) => tam.includes(v.lang));
    if (t || (dil === 'en' && aksan === 'uk')) return t || null;
    return sesler.find((v) => v.lang.toLowerCase().startsWith(dil)) || null;
  }
  // Telefonda İngiliz İngilizcesi sesi var mı?
  const ingilizSesVar = () => !!(konusma && konusma.getVoices().some((v) => /en[-_]GB/i.test(v.lang)));
  // Bir okuma nesnesi hazırlar (çalmaz)
  function soyle(metin, dil, hiz, aksan) {
    const u = new SpeechSynthesisUtterance(metin);
    u.lang = dil === 'en' ? (aksan === 'uk' ? 'en-GB' : 'en-US') : 'tr-TR';
    const v = sesSec(dil, aksan);
    if (v) u.voice = v;
    u.rate = hiz;
    return u;
  }
  if (konusma) { konusma.getVoices(); konusma.onvoiceschanged = () => konusma.getVoices(); }
  const kes = () => { if (konusma) konusma.cancel(); };

  // Hemen çalar (öncekini keser). bitti: okuma bitince çağrılır
  function cal(metin, dil, hiz, aksan, bitti) {
    if (!konusma) { bilgi('Bu cihaz seslendirmeyi desteklemiyor.'); return; }
    window.Ses.kes();
    const u = soyle(metin, dil, hiz, aksan);
    if (bitti) u.onend = u.onerror = bitti;
    konusma.speak(u);
  }

  // ---- Tek tek seslerin kayıtları (ses/us/AE.mp3 gibi) ----
  // Telefonun seslendirmesi /æ/ gibi tek bir sesi okuyamadığı için bu sesler önceden üretilmiş dosyalardan çalınır.
  const DOSYA = window.SES_DOSYALARI || { us: [], uk: [] };
  let calan = null;
  const sesVar = (kimlik, aksan) => (DOSYA[aksan] || []).includes(kimlik) || (DOSYA.us || []).includes(kimlik);
  function sesCal(kimlik, aksan, bitti) {
    const a = (DOSYA[aksan] || []).includes(kimlik) ? aksan : (DOSYA.us || []).includes(kimlik) ? 'us' : null;
    if (!a) return false;
    window.Ses.kes();
    calan = new Audio('ses/' + a + '/' + kimlik + '.mp3');
    if (bitti) { calan.onended = bitti; calan.onerror = bitti; }
    calan.play().catch(() => { if (bitti) bitti(); });
    return true;
  }
  const kesEski = kes;
  const kesHepsi = () => { kesEski(); if (calan) { calan.pause(); calan.onended = null; calan = null; } };

  window.Ses = { konusma, soyle, cal, kes: kesHepsi, efekt, sesAc, ingilizSesVar, sesVar, sesCal, dosyaSayisi: () => (DOSYA.us || []).length };
})();
