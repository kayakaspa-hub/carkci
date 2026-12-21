// Pingoli (İngilizce telaffuz) — seslendirme. Yalnızca Amerikan İngilizcesi (en-US) sesi kullanılır;
// telefonda Amerikan sesi yoksa başka bir aksanla okunmaz, kullanıcıya nedeni söylenir.
(() => {
  'use strict';
  const konusma = window.speechSynthesis;
  const sesler = () => (konusma ? konusma.getVoices() : []);
  if (konusma) { konusma.getVoices(); konusma.onvoiceschanged = () => konusma.getVoices(); }
  const amerikanSesi = () => sesler().find((v) => /^en[-_]US$/i.test(v.lang)) || null;

  let bilgiZaman = 0;
  function bilgi(metin) {
    let k = document.getElementById('bilgi');
    if (!k) { k = document.createElement('div'); k.id = 'bilgi'; document.body.appendChild(k); }
    k.textContent = metin;
    k.classList.add('acik');
    clearTimeout(bilgiZaman);
    bilgiZaman = setTimeout(() => k.classList.remove('acik'), 3500);
  }

  // Hazır ses dosyaları (Google Cloud ile üretilmiş Amerikan sesi): varsa onlar çalınır, yoksa telefonun sesi
  const DOSYA = window.SES_DOSYALARI || {};
  const kume = (a) => new Set(a || []);
  const HARF = kume(DOSYA.harf), KELIME = kume(DOSYA.kelime);
  let calan = null;
  let bitinceOnceki = null; // yarıda kesilen sesin "bitti" işlevi (cümle vurgusu kalmasın)
  const kes = () => { if (bitinceOnceki) { const f = bitinceOnceki; bitinceOnceki = null; f(); } };
  function dosyaCal(yol, yedek, bitince, oran) {
    if (konusma) konusma.cancel();
    if (calan) { calan.pause(); calan = null; }
    kes();
    const a = new Audio(yol);
    if (oran && oran !== 1) { a.playbackRate = oran; a.preservesPitch = true; }
    calan = a;
    bitinceOnceki = bitince || null;
    const bit = () => { if (calan === a) calan = null; if (bitinceOnceki === bitince) bitinceOnceki = null; if (bitince) bitince(); };
    a.onended = bit;
    a.play().catch(() => { if (calan === a) { bitinceOnceki = null; yedek(); } });
    a.onerror = () => { if (calan === a) { bitinceOnceki = null; yedek(); } };
  }

  // metin: İngilizce okunacak metin; hiz: telefon sesinin hızı (0.5–1); oran: hazır ses dosyasının çalma hızı (1 = normal)
  function soyle(metin, hiz = 0.85, oran = 1) {
    const w = String(metin).trim().toLowerCase();
    if (KELIME.has(w)) return dosyaCal('ses/kelime/' + w + '.mp3', () => telefonla(metin, hiz), null, oran);
    telefonla(metin, hiz);
  }

  function telefonla(metin, hiz, bitince) {
    if (!konusma) { bilgi('Bu cihaz seslendirmeyi desteklemiyor.'); if (bitince) bitince(); return; }
    const v = amerikanSesi();
    // Ses listesi boş gelirse (bazı tarayıcılar listeyi vermez) en-US diliyle okunması tarayıcıya bırakılır
    if (!v && sesler().length) {
      bilgi('Bu telefonda Amerikan İngilizcesi sesi yok. Ayarlar → Metin okuma çıkışı bölümünden "English (United States)" sesini yükleyebilirsin.');
      if (bitince) bitince();
      return;
    }
    if (calan) { calan.pause(); calan = null; }
    kes();
    konusma.cancel();
    const u = new SpeechSynthesisUtterance(metin);
    u.lang = 'en-US';
    if (v) u.voice = v;
    u.rate = hiz;
    if (bitince) { bitinceOnceki = bitince; u.onend = u.onerror = () => { if (bitinceOnceki === bitince) bitinceOnceki = null; bitince(); }; }
    konusma.speak(u);
  }

  // Kitap cümlesi: hazır Google sesi (ses/cumle/...) varsa o, yoksa telefonun sesi. bitince: okuma bitince/kesilince
  function cumle(id, metin, bitince) {
    const ad = DOSYA.cumle && DOSYA.cumle[id];
    if (ad) return dosyaCal('ses/cumle/' + ad + '.mp3', () => telefonla(metin, 0.85, bitince), bitince);
    telefonla(metin, 0.85, bitince);
  }
  // Çalan sesi durdurur (sayfa çevrilince)
  function sus() { if (calan) { calan.pause(); calan = null; } if (konusma) konusma.cancel(); kes(); }

  // Harfin adını okur: "A." gibi noktalı yazılınca sesler harfi adıyla okur
  const harfSoyle = (L) => (HARF.has(L)
    ? dosyaCal('ses/harf/' + L + '.mp3', () => telefonla(L + '.', 0.8))
    : telefonla(L + '.', 0.8));

  // Oyun efektleri (Web Audio ile kısa tonlar)
  let ctx = null;
  function ton(f, sure, tip, ses, gecikme = 0) {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + gecikme;
      o.type = tip; o.frequency.value = f;
      g.gain.setValueAtTime(ses, t); g.gain.exponentialRampToValueAtTime(0.001, t + sure);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + sure);
    } catch (e) {}
  }
  const EFEKT = {
    dogru: () => [523, 659, 784].forEach((f, i) => ton(f, 0.22, 'sine', 0.15, i * 0.08)),
    yanlis: () => { ton(220, 0.22, 'square', 0.05); ton(180, 0.28, 'square', 0.05, 0.12); },
    bitis: () => [523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, 0.3, 'triangle', 0.13, i * 0.11)),
    bitti: () => [392, 330, 262].forEach((f, i) => ton(f, 0.3, 'triangle', 0.12, i * 0.15)),
  };
  const efekt = (ad) => { if (EFEKT[ad]) EFEKT[ad](); };

  window.Ses = { soyle, harfSoyle, cumle, sus, bilgi, efekt };
})();
