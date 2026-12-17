// İngilizce Telaffuz — uygulama kabuğu. Şimdilik yalnızca alt menü ve her sayfada "Yapım aşamasında" yazısı var.
// Sayfalar adres çubuğundaki #ana, #kelimeler, #pratik, #ilerleme ile seçilir; telefonun geri tuşu önceki sayfaya döner.
(() => {
  'use strict';
  const SAYFALAR = { ana: 'Ana Sayfa', kelimeler: 'Kelimeler', pratik: 'Pratik', ilerleme: 'İlerleme' };
  const ekran = document.getElementById('ekran');
  const menu = document.getElementById('altMenu');

  const sayfa = () => { const h = location.hash.slice(1); return SAYFALAR[h] ? h : 'ana'; };

  function ciz() {
    const id = sayfa();
    menu.querySelectorAll('button').forEach((b) => b.classList.toggle('aktif', b.dataset.s === id));
    ekran.innerHTML = `
      <h1 class="baslik">${id === 'ana' ? 'İngilizce Telaffuz' : SAYFALAR[id]}</h1>
      <div class="yapim">
        <div class="simge" aria-hidden="true">🚧</div>
        <b>Yapım aşamasında</b>
        <p>Bu sayfa hazırlanıyor.</p>
      </div>`;
    ekran.scrollTop = 0;
  }

  menu.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-s]');
    if (!b) return;
    if (sayfa() === b.dataset.s) ciz(); else location.hash = b.dataset.s;
  });
  window.addEventListener('hashchange', ciz);
  ciz();
})();
