// İngilizce Telaffuz — seslendirme. Yalnızca Amerikan İngilizcesi (en-US) sesi kullanılır;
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

  // metin: İngilizce okunacak metin; hiz: 0.5–1
  function soyle(metin, hiz = 0.85) {
    if (!konusma) { bilgi('Bu cihaz seslendirmeyi desteklemiyor.'); return; }
    const v = amerikanSesi();
    // Ses listesi boş gelirse (bazı tarayıcılar listeyi vermez) en-US diliyle okunması tarayıcıya bırakılır
    if (!v && sesler().length) {
      bilgi('Bu telefonda Amerikan İngilizcesi sesi yok. Ayarlar → Metin okuma çıkışı bölümünden "English (United States)" sesini yükleyebilirsin.');
      return;
    }
    konusma.cancel();
    const u = new SpeechSynthesisUtterance(metin);
    u.lang = 'en-US';
    if (v) u.voice = v;
    u.rate = hiz;
    konusma.speak(u);
  }

  // Harfin adını okur: "A." gibi noktalı yazılınca sesler harfi adıyla okur
  const harfSoyle = (L) => soyle(L + '.', 0.8);

  window.Ses = { soyle, harfSoyle, bilgi };
})();
