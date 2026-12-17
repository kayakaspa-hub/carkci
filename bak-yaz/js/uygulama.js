// İngilizce Telaffuz — uygulama kabuğu: alt menü ve sayfalar.
// Sayfalar adres çubuğundaki #ana, #alfabe, #kelimeler, #pratik, #ilerleme ile seçilir; telefonun geri tuşu önceki sayfaya döner.
(() => {
  'use strict';
  const SAYFALAR = { ana: 'Ana Sayfa', kelimeler: 'Kelimeler', pratik: 'Pratik', ilerleme: 'İlerleme', alfabe: 'Alfabe', ikili: '2 Harfli Hecelerin Okunuşu', sinav: 'Kendini Sına' };
  const MENU_SAYFASI = { alfabe: 'ana', ikili: 'ana', sinav: 'ana' }; // alt sayfa hangi menü sekmesine ait
  const kacis = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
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

  // İkinci kartın görseli: iki harf küpü ve tek ses dalgası
  const IKILI_GORSEL = `<svg class="kart-gorsel" viewBox="0 0 86 70" aria-hidden="true">
    <rect x="2" y="18" width="30" height="34" rx="7" fill="#ffe9d6" stroke="#f27a1a" stroke-width="2"/><text x="17" y="43" text-anchor="middle" font-size="20" font-weight="900" fill="#c75f0c">S</text>
    <rect x="34" y="18" width="30" height="34" rx="7" fill="#ffe9d6" stroke="#f27a1a" stroke-width="2"/><text x="49" y="43" text-anchor="middle" font-size="20" font-weight="900" fill="#c75f0c">H</text>
    <path d="M69 27 q6 8 0 16 M76 21 q10 14 0 28" stroke="#8f7cc9" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M8 60 q25 10 50 0" stroke="#8f7cc9" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  </svg>`;

  // İkili kutusu: büyük ikili (okunmayan harf soluk ve üstü çizili), Türkçe okunuş, örnek kelime (ikili turuncu)
  // Aynı ikilinin 2., 3., 4. sesi farklı renkte (ses1, ses2, ses3); 3-4 sesli ikililerde her ikili yeni satırda başlar
  function ikiliKutu(x, bi, ki) {
    const satirBasi = x.c >= 3 && x.n === 0;
    const sinif = 'harf ikili' + (x.n ? ' ses' + x.n : '') + (satirBasi ? ' satir-basi' : '');
    const d = x.s < 0 ? kacis(x.d) : [...x.d].map((c, j) => (j === x.s ? `<s>${c}</s>` : c)).join('');
    const w = kacis(x.w.slice(0, x.k)) + '<em>' + kacis(x.w.slice(x.k, x.k + x.d.length)) + '</em>' + kacis(x.w.slice(x.k + x.d.length));
    // örnek kelimenin Türkçe okunuşu; ikilinin okunuşu içinde turuncu
    const wtr = x.wtr ? '<u>' + kacis(x.wtr.slice(0, x.wk)) + '<em>' + kacis(x.wtr.slice(x.wk, x.wk + x.wn)) + '</em>' + kacis(x.wtr.slice(x.wk + x.wn)) + '</u>' : '';
    return `<button class="${sinif}" data-ikili="${bi}-${ki}" aria-label="${kacis(x.d)}, okunuşu ${kacis(x.tr)}, örnek ${kacis(x.w)}">
      <b>${d}</b><span>${kacis(x.tr)}</span><i>${w}</i>${wtr}</button>`;
  }

  const IKILI_ALT = [
    'Alfabetik sırayla.',
    'Her satırda 2 ikili: <span class="r0">1. ses</span> <span class="r1">2. ses</span>',
    'Her satır bir ikili: <span class="r0">1. ses</span> <span class="r1">2. ses</span> <span class="r2">3. ses</span> <span class="r3">4. ses</span> (yalnız OU)',
  ];

  const CIZ = {
    ana: () => `
      <h1 class="baslik">İngilizce Telaffuz</h1>
      <button class="kart" data-git="alfabe">
        ${KUPLER}
        <span class="kart-yazi"><b>ALFABE</b><small>26 harf · dokun ve dinle</small></span>
        <span class="kart-ok" aria-hidden="true">›</span>
      </button>
      <button class="kart" data-git="ikili">
        ${IKILI_GORSEL}
        <span class="kart-yazi"><b class="uzun">2 HARFLİ HECELERİN OKUNUŞU</b><small>SH, CH, EE, OO…</small></span>
        <span class="kart-ok" aria-hidden="true">›</span>
      </button>`,
    ikili: () => `
      <div class="ust">
        <button class="geri" id="geri" aria-label="Geri">←</button>
        <h1 class="baslik orta">2 Harfli Hecelerin Okunuşu</h1>
      </div>
      <p class="aciklama">İngilizcede bazı harfler yan yana gelince <b>tek bir ses</b> verir. Kutuya dokun: örnek kelime okunur.</p>

      ${window.IKILILER.map(([ad, l], bi) => `
        <h2 class="bolum">${kacis(ad)}</h2>
        <p class="bolum-alt">${IKILI_ALT[bi] || ''}</p>
        <div class="harf-tablo${bi === 2 ? ' uclu' : ''}">${l.map((x, ki) => ikiliKutu(x, bi, ki)).join('')}</div>`).join('')}
      <p class="not">Kutuda yukarıdan aşağıya: harf ikilisi, Türkçe yaklaşık okunuşu, örnek kelime ve örnek kelimenin Türkçe okunuşu.
        Turuncu kısımlar aynı sestir. Asıl telaffuz örnek kelimenin Amerikan İngilizcesi sesidir.<br>
        <b>ė</b> = "i" ile "e" arası kısa ses (SHIP: şėp) · <b>th</b> = Türkçede olmayan peltek TH sesi.<br>
        Üstü çizili harf okunmaz.</p>
      <button class="buyuk-buton sinav-buton" data-git="sinav">🎮 Kendini Sına<small>10 soru · 3 can · bildiklerini test et</small></button>`,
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
    if (id === 'sinav') { window.Sinav.baslat(); return; }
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
    const ik = e.target.closest('[data-ikili]');
    if (ik) {
      const [bi, ki] = ik.dataset.ikili.split('-').map(Number);
      ekran.querySelectorAll('.harf.calan').forEach((x) => x.classList.remove('calan'));
      ik.classList.add('calan');
      setTimeout(() => ik.classList.remove('calan'), 900);
      window.Ses.soyle(window.IKILILER[bi][1][ki].w.toLowerCase(), 0.8);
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
