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
  window.Ortak = { $, kacis, karistir, bilgi };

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
  function sesSec(dil) {
    const sesler = konusma ? konusma.getVoices() : [];
    const tam = { en: ['en-US', 'en_US', 'en-GB', 'en_GB'], tr: ['tr-TR', 'tr_TR'] }[dil];
    return sesler.find((v) => tam.includes(v.lang)) || sesler.find((v) => v.lang.toLowerCase().startsWith(dil)) || null;
  }
  // Bir okuma nesnesi hazırlar (çalmaz)
  function soyle(metin, dil, hiz) {
    const u = new SpeechSynthesisUtterance(metin);
    u.lang = dil === 'en' ? 'en-US' : 'tr-TR';
    const v = sesSec(dil);
    if (v) u.voice = v;
    u.rate = hiz;
    return u;
  }
  if (konusma) { konusma.getVoices(); konusma.onvoiceschanged = () => konusma.getVoices(); }
  const kes = () => { if (konusma) konusma.cancel(); };

  window.Ses = { konusma, soyle, kes, efekt, sesAc };
})();
