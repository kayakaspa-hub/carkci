// İngilizce Telaffuz — uygulama kabuğu: alt menü ve sayfalar.
// Sayfalar adres çubuğundaki #ana, #alfabe, #kelimeler, #pratik, #ilerleme ile seçilir; telefonun geri tuşu önceki sayfaya döner.
(() => {
  'use strict';
  const SAYFALAR = { ana: 'Ana Sayfa', kelimeler: 'Kelimeler', pratik: 'Pratik', ilerleme: 'İlerleme', alfabe: 'Alfabe' };
  const MENU_SAYFASI = { alfabe: 'ana' }; // alt sayfa hangi menü sekmesine ait
  const ekran = document.getElementById('ekran');
  const menu = document.getElementById('altMenu');

  const sayfa = () => { const h = location.hash.slice(1); return SAYFALAR[h] ? h : 'ana'; };

  const yapim = (baslik) => `
    <h1 class="baslik">${baslik}</h1>
    <div class="yapim">
      <div class="simge" aria-hidden="true">🚧</div>
      <b>Yapım aşamasında</b>
      <p>Bu sayfa hazırlanıyor.</p>
    </div>`;

  // Ana sayfa kartının görseli: üç harf küpü
  const KUPLER = `<svg class="kart-gorsel" viewBox="0 0 86 70" aria-hidden="true">
    <rect x="4" y="30" width="34" height="34" rx="7" fill="#e4daf4" stroke="#8f7cc9" stroke-width="2"/><text x="21" y="55" text-anchor="middle" font-size="22" font-weight="900" fill="#5f48bd">A</text>
    <rect x="44" y="30" width="34" height="34" rx="7" fill="#ffe9d6" stroke="#f27a1a" stroke-width="2"/><text x="61" y="55" text-anchor="middle" font-size="22" font-weight="900" fill="#c75f0c">B</text>
    <g transform="rotate(-8 41 19)"><rect x="24" y="2" width="34" height="34" rx="7" fill="#eaf7e4" stroke="#7cc46a" stroke-width="2"/><text x="41" y="27" text-anchor="middle" font-size="22" font-weight="900" fill="#3d8a2c">C</text></g>
  </svg>`;

  const CIZ = {
    ana: () => `
      <h1 class="baslik">İngilizce Telaffuz</h1>
      <button class="kart" data-git="alfabe">
        ${KUPLER}
        <span class="kart-yazi"><b>ALFABE</b><small>26 harf · dokun ve dinle</small></span>
        <span class="kart-ok" aria-hidden="true">›</span>
      </button>`,
    alfabe: () => `
      <div class="ust">
        <button class="geri" id="geri" aria-label="Geri">←</button>
        <h1 class="baslik">Alfabe</h1>
      </div>
      <div class="harf-tablo">
        ${window.ALFABE.map(([L, tr]) => `<button class="harf" data-harf="${L}" aria-label="${L}, okunuşu ${tr}"><b>${L}</b><span>${tr}</span></button>`).join('')}
      </div>
      <p class="not">Harfe dokun: harfin İngilizce adı okunur. Altındaki turuncu yazı Türkçe okunuşudur.</p>`,
  };

  function ciz() {
    const id = sayfa();
    const sekme = MENU_SAYFASI[id] || id;
    menu.querySelectorAll('button').forEach((b) => b.classList.toggle('aktif', b.dataset.s === sekme));
    ekran.innerHTML = CIZ[id] ? CIZ[id]() : yapim(SAYFALAR[id]);
    ekran.scrollTop = 0;
    const geri = document.getElementById('geri');
    if (geri) geri.onclick = () => { if (history.length > 1) history.back(); else location.hash = 'ana'; };
  }

  ekran.addEventListener('click', (e) => {
    const h = e.target.closest('[data-harf]');
    if (h) {
      ekran.querySelectorAll('.harf.calan').forEach((x) => x.classList.remove('calan'));
      h.classList.add('calan');
      setTimeout(() => h.classList.remove('calan'), 700);
      window.Ses.harfSoyle(h.dataset.harf);
      return;
    }
    const g = e.target.closest('[data-git]');
    if (g) location.hash = g.dataset.git;
  });
  menu.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-s]');
    if (!b) return;
    if (sayfa() === b.dataset.s) ciz(); else location.hash = b.dataset.s;
  });
  window.addEventListener('hashchange', ciz);
  ciz();
})();
