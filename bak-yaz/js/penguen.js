// Pingo — ana sayfadaki maskot: ayakta duran penguen, posterinde genel ilerleme (4 bölümün ortalaması).
// Ara sıra el sallar, göz kırpar, iki gözünü kırpar, posteri sallar; dokununca sevinir ve "Hi!" der.
// Ayaklar ve gölge sabittir; yalnızca üst gövde hareket eder. "Hareketi azalt" ayarında durağandır (css/tema.css).
(() => {
  'use strict';
  let zamanlayici = null;

  // genel: 0–100 tam sayı
  function svg(genel) {
    const tam = genel >= 100;
    const bar = (68 * Math.min(100, genel) / 100).toFixed(1);
    return `<svg class="penguen" id="penguen" viewBox="0 0 240 262" role="img" aria-label="Pingo penguen, genel ilerleme yüzde ${genel}">
<defs>
<radialGradient id="pg-b" cx="0.38" cy="0.3" r="0.85"><stop offset="0" stop-color="#7d4fe8"/><stop offset="0.5" stop-color="#4b20b8"/><stop offset="1" stop-color="#26097a"/></radialGradient>
<radialGradient id="pg-f" gradientUnits="userSpaceOnUse" cx="140" cy="92" r="80"><stop offset="0" stop-color="#ffffff"/><stop offset="0.65" stop-color="#faf6ff"/><stop offset="1" stop-color="#d7c4f6"/></radialGradient>
<radialGradient id="pg-bel" cx="0.5" cy="0.35" r="0.75"><stop offset="0" stop-color="#ffffff"/><stop offset="0.7" stop-color="#f3ecff"/><stop offset="1" stop-color="#cdb8f2"/></radialGradient>
<radialGradient id="pg-i" cx="0.42" cy="0.38" r="0.7"><stop offset="0" stop-color="#7a5bd0"/><stop offset="0.45" stop-color="#3a1a8a"/><stop offset="1" stop-color="#10042e"/></radialGradient>
<linearGradient id="pg-k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd662"/><stop offset="0.55" stop-color="#ffa51f"/><stop offset="1" stop-color="#ea7410"/></linearGradient>
<linearGradient id="pg-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9e1d18"/><stop offset="1" stop-color="#ff5a3d"/></linearGradient>
<linearGradient id="pg-s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d79a52"/><stop offset="1" stop-color="#8a5320"/></linearGradient>
<linearGradient id="pg-kn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a2ccc"/><stop offset="1" stop-color="#22086e"/></linearGradient>
<filter id="pg-tuy" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.4 0.5" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.07 -0.01" result="a"/><feComposite in="a" in2="SourceGraphic" operator="in" result="t"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="t"/></feMerge></filter>
<filter id="pg-golge" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#2a0570" flood-opacity="0.45"/></filter>
</defs>
<g fill="none" stroke="#ffc83d" stroke-width="6" stroke-linecap="round"><path d="M214 36 l9 -13 M224 56 l14 -4"/></g>
<ellipse cx="140" cy="252" rx="62" ry="7" fill="#2a0570" opacity="0.35"/>
<g filter="url(#pg-golge)">
<g class="pg-ust">
<ellipse cx="140" cy="186" rx="62" ry="62" fill="url(#pg-b)" filter="url(#pg-tuy)"/>
<ellipse cx="140" cy="198" rx="42" ry="46" fill="url(#pg-bel)"/>
<g class="pg-kanat"><path d="M192 160 q30 8 40 40 q2 10 -8 9 q-14 -4 -26 -18 q-8 -10 -12 -18z" fill="url(#pg-kn)"/></g>
<circle cx="140" cy="92" r="66" fill="url(#pg-b)" filter="url(#pg-tuy)"/>
<path d="M120 34 q-10 -22 8 -30 q-1 12 8 16 q3 -18 22 -16 q-12 7 -8 22 q10 -10 20 -4 q-14 4 -14 16z" fill="url(#pg-b)"/>
<g fill="url(#pg-f)"><circle cx="117" cy="100" r="37"/><circle cx="163" cy="100" r="37"/><ellipse cx="140" cy="124" rx="62" ry="30"/></g>
<g class="pg-goz-l"><circle cx="120" cy="103" r="14.5" fill="url(#pg-i)"/><circle cx="125.5" cy="97" r="4.8" fill="#fff"/><circle cx="115" cy="109" r="1.8" fill="#fff" opacity="0.9"/></g>
<g class="pg-goz-s"><circle cx="160" cy="103" r="14.5" fill="url(#pg-i)"/><circle cx="165.5" cy="97" r="4.8" fill="#fff"/><circle cx="155" cy="109" r="1.8" fill="#fff" opacity="0.9"/></g>
<path d="M104 97 a16 16 0 0 1 27 -9 M176 97 a16 16 0 0 0 -27 -9" fill="none" stroke="#1a0748" stroke-width="3" stroke-linecap="round"/>
<path d="M116 123 q24 -14 48 0 q-6 6 -24 7 q-18 -1 -24 -7z" fill="url(#pg-k)"/>
<path d="M121 127 q19 6 38 0 q-4 20 -19 22 q-15 -2 -19 -22z" fill="url(#pg-m)"/>
<ellipse cx="140" cy="142" rx="9" ry="4.5" fill="#ff7a5c"/>
<path d="M121 127 q19 6 38 0" fill="none" stroke="#e8700f" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="129" cy="119" rx="8" ry="2.6" fill="#fff" opacity="0.55"/>
<g class="pg-poster">
<rect x="48" y="58" width="8" height="182" rx="3" fill="url(#pg-s)"/>
<rect x="4" y="12" width="96" height="74" rx="14" fill="#fff" stroke="${tam ? '#3d8a2c' : '#7a2ff2'}" stroke-width="4"/>
<text x="52" y="32" text-anchor="middle" font-size="10" font-weight="900" fill="${tam ? '#3d8a2c' : '#7a2ff2'}" letter-spacing="0.5">${tam ? 'TAMAMLANDI' : 'GENEL İLERLEME'}</text>
<text x="52" y="62" text-anchor="middle" font-size="28" font-weight="900" fill="${tam ? '#3d8a2c' : '#f27a1a'}">${tam ? '🏆' : '%' + genel}</text>
<rect x="18" y="70" width="68" height="7" rx="3.5" fill="#ece4fb"/>
<rect x="18" y="70" width="${bar}" height="7" rx="3.5" fill="${tam ? '#3d8a2c' : '#f27a1a'}"/>
</g>
<path d="M90 162 q-26 6 -38 30 q-3 9 7 9 q14 -2 24 -14 q8 -10 12 -16z" fill="url(#pg-kn)"/>
</g>
<path d="M100 242 q18 -14 34 0 q-4 8 -17 8 q-13 0 -17 -8z" fill="url(#pg-k)"/>
<path d="M146 242 q18 -14 34 0 q-4 8 -17 8 q-13 0 -17 -8z" fill="url(#pg-k)"/>
</g>
</svg>`;
  }

  function yap(el, c) {
    el.classList.remove(c);
    void el.getBoundingClientRect();
    el.classList.add(c);
    setTimeout(() => el.classList.remove(c), 1400);
  }

  // Ana sayfa çizildikten sonra çağrılır: rastgele hareketler ve dokunma
  function baglan(genel) {
    durdur();
    const el = document.getElementById('penguen');
    if (!el) return;
    const hareketler = ['pg-salla', 'pg-kirp', 'pg-psalla', 'pg-blink', 'pg-blink'];
    zamanlayici = setInterval(() => {
      if (!document.body.contains(el)) return durdur();
      if (document.hidden) return;
      yap(el, hareketler[Math.floor(Math.random() * hareketler.length)]);
    }, 3200);
    el.onclick = () => {
      yap(el, 'pg-sevin');
      setTimeout(() => yap(el, 'pg-salla'), 400);
      window.Ses.soyle('hi', 0.9);
    };
    if (genel >= 100) setTimeout(() => yap(el, 'pg-sevin'), 500);
  }

  function durdur() { if (zamanlayici) { clearInterval(zamanlayici); zamanlayici = null; } }

  window.Penguen = { svg, baglan, durdur };
})();
