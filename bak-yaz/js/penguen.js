// Pingoli — ana sayfadaki maskot penguen. Posterinde genel ilerleme (4 bölümün ortalaması) yazar; posteri sol kanadıyla tutar.
// Hareketler: sürekli hafif nefes; ara sıra göz kırpma, kanatla selam, posteri sallama, başını eğip merak etme, zıplama.
// Dokununca zıplar. Gaga hep kapalıdır (konuşma yok).
// Ayaklar nefeste sabittir, yalnızca zıplarken kalkar. Uygulama arka plandayken/başka sayfadayken durur;
// "hareketi azalt" ayarında hiç hareket etmez. Gövde, baş, gözler, gaga, kanatlar ve ayaklar ayrı katmanlardır.
(() => {
  'use strict';
  let zamanlayici = null, mesgul = false, el = null;
  const azHareket = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => el && el.querySelector('#pg-' + id);
  const an = (id, k, o) => { const e = $(id); return e && e.animate ? e.animate(k, o) : null; };

  function svg(genel) {
    const tam = genel >= 100;
    const renk = tam ? '#3d8a2c' : '#f27a1a', cerceve = tam ? '#3d8a2c' : '#7a2ff2';
    const bar = (68 * Math.min(100, genel) / 100).toFixed(1);
    return `<svg class="penguen" id="penguen" viewBox="0 0 260 262" role="img" aria-label="Pingoli penguen, genel ilerleme yüzde ${genel}">
<defs>
<radialGradient id="pg-gb" cx=".34" cy=".26" r=".9"><stop offset="0" stop-color="#8460f0"/><stop offset=".28" stop-color="#5531c6"/><stop offset=".65" stop-color="#341493"/><stop offset="1" stop-color="#1a0560"/></radialGradient>
<radialGradient id="pg-gk" cx=".3" cy=".22" r=".95"><stop offset="0" stop-color="#7b55ea"/><stop offset=".45" stop-color="#3f1ca6"/><stop offset="1" stop-color="#1c0664"/></radialGradient>
<radialGradient id="pg-gw" cx=".42" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f6f0ff"/><stop offset=".85" stop-color="#d8c6f6"/><stop offset="1" stop-color="#b9a2ea"/></radialGradient>
<radialGradient id="pg-gf" gradientUnits="userSpaceOnUse" cx="146" cy="96" r="72"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fbf8ff"/><stop offset=".88" stop-color="#e3d6f9"/><stop offset="1" stop-color="#c7b2ef"/></radialGradient>
<radialGradient id="pg-gi" cx=".4" cy=".32" r=".8"><stop offset="0" stop-color="#9a7ef0"/><stop offset=".45" stop-color="#4a24a8"/><stop offset="1" stop-color="#12043a"/></radialGradient>
<radialGradient id="pg-gsc" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".8" stop-color="#f1eafc"/><stop offset="1" stop-color="#cdbdf0"/></radialGradient>
<linearGradient id="pg-go" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".45" stop-color="#ffab20"/><stop offset="1" stop-color="#e06a08"/></linearGradient>
<linearGradient id="pg-go2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08a14"/><stop offset="1" stop-color="#c25506"/></linearGradient>
<radialGradient id="pg-gay" cx=".4" cy=".2" r=".9"><stop offset="0" stop-color="#ffd25a"/><stop offset=".6" stop-color="#ff9a14"/><stop offset="1" stop-color="#d9620a"/></radialGradient>
<radialGradient id="pg-gzg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1a0450" stop-opacity=".55"/><stop offset="1" stop-color="#1a0450" stop-opacity="0"/></radialGradient>
<radialGradient id="pg-gbg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#14034a" stop-opacity=".55"/><stop offset="1" stop-color="#14034a" stop-opacity="0"/></radialGradient>
<linearGradient id="pg-grim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b79cff" stop-opacity="0"/><stop offset="1" stop-color="#c4adff" stop-opacity=".9"/></linearGradient>
<linearGradient id="pg-gs" x1="0" x2="1"><stop offset="0" stop-color="#d49650"/><stop offset="1" stop-color="#8d5522"/></linearGradient>
</defs>
<g transform="translate(150 244) scale(.82) translate(-150 -244)">
<ellipse id="pg-golge" cx="150" cy="246" rx="70" ry="12" fill="url(#pg-gzg)" style="transform-origin:150px 246px"/>
<g id="pg-tum" style="transform-origin:150px 244px">
<g id="pg-ayak">
<path d="M112 238 q14 -16 32 -4 q4 6 -2 10 l-8 0 l-3 -3 l-3 3 l-7 0 l-3 -3 l-3 3 q-8 0 -6 -6z" fill="url(#pg-gay)"/>
<path d="M188 238 q-14 -16 -32 -4 q-4 6 2 10 l8 0 l3 -3 l3 3 l7 0 l3 -3 l3 3 q8 0 6 -6z" fill="url(#pg-gay)"/>
<path d="M118 232 q10 -7 22 -2 M162 232 q-10 -7 -22 -2" stroke="#ffe08a" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>
</g>
<g class="pg-nefes">
<g id="pg-kl" style="transform-origin:100px 150px">
<rect x="28" y="96" width="8" height="144" rx="3" fill="url(#pg-gs)"/>
<rect x="-20" y="22" width="96" height="78" rx="15" fill="#fff" stroke="${cerceve}" stroke-width="5"/>
<text x="28" y="45" text-anchor="middle" font-size="10.5" font-weight="900" fill="${cerceve}">${tam ? 'TAMAMLANDI' : 'GENEL İLERLEME'}</text>
<text x="28" y="77" text-anchor="middle" font-size="30" font-weight="900" fill="${renk}">${tam ? '🏆' : '%' + genel}</text>
<rect x="-6" y="84" width="68" height="7" rx="3.5" fill="#ece4fb"/><rect x="-6" y="84" width="${bar}" height="7" rx="3.5" fill="${renk}"/>
<path d="M102 143.6 Q54 150.8 32.4 186.8 Q27.6 198.8 39.6 201.2 Q66 194 102 172.4 Z" fill="url(#pg-gk)"/>
<path d="M96 150 Q60 158 42 186" stroke="#9b7ff5" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>
</g>
<g id="pg-ks" style="transform-origin:200px 150px">
<path d="M198 145.6 Q229.2 155.2 238.8 186.4 Q242.4 200.8 231.6 202 Q214.8 197.2 198 175.6 Z" fill="url(#pg-gk)"/>
<path d="M204 151 Q226 160 234 184" stroke="#9b7ff5" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>
</g>
<ellipse cx="150" cy="184" rx="58" ry="58" fill="url(#pg-gb)"/>
<path d="M196 150 a58 58 0 0 1 8 52" stroke="url(#pg-grim)" stroke-width="4" fill="none" stroke-linecap="round"/>
<ellipse cx="150" cy="194" rx="40" ry="42" fill="url(#pg-gw)"/>
<ellipse cx="138" cy="174" rx="16" ry="10" fill="#fff" opacity=".7"/>
<ellipse cx="150" cy="150" rx="46" ry="12" fill="url(#pg-gbg)"/>
<g id="pg-bas" style="transform-origin:150px 158px">
<circle cx="150" cy="98" r="64" fill="url(#pg-gb)"/>
<path d="M200 60 a64 64 0 0 1 12 50" stroke="url(#pg-grim)" stroke-width="5" fill="none" stroke-linecap="round"/>
<ellipse cx="122" cy="52" rx="24" ry="11" fill="#a58bff" opacity=".45" transform="rotate(-18 122 52)"/>
<path d="M140 38 q-12 -20 2 -32 q2 14 10 18 q0 -20 18 -22 q-10 10 -6 22 q12 -10 22 -6 q-16 6 -20 22z" fill="url(#pg-gk)"/>
<path d="M144 30 q-6 -12 0 -20 M158 22 q4 -8 10 -10" stroke="#9b7ff5" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/>
<g fill="url(#pg-gf)"><circle cx="128" cy="104" r="33"/><circle cx="172" cy="104" r="33"/><ellipse cx="150" cy="128" rx="54" ry="28"/></g>
<ellipse cx="120" cy="86" rx="14" ry="8" fill="#fff" opacity=".9"/>
<g id="pg-gozler">
<g id="pg-gl" style="transform-origin:132px 104px"><ellipse cx="132" cy="106" rx="12.5" ry="16" fill="#2a0f6b" opacity=".18"/><ellipse cx="132" cy="104" rx="11.5" ry="15" fill="url(#pg-gsc)" stroke="#1d0a52" stroke-width="2.3"/><g class="pg-bebek"><ellipse cx="133.5" cy="107" rx="8.5" ry="10.5" fill="url(#pg-gi)"/><ellipse cx="133.5" cy="107" rx="4" ry="5" fill="#0d0230"/><circle cx="136.8" cy="101.5" r="3.3" fill="#fff"/><circle cx="130.8" cy="111.5" r="1.5" fill="#fff" opacity=".9"/></g></g>
<g id="pg-gs2" style="transform-origin:168px 104px"><ellipse cx="168" cy="106" rx="12.5" ry="16" fill="#2a0f6b" opacity=".18"/><ellipse cx="168" cy="104" rx="11.5" ry="15" fill="url(#pg-gsc)" stroke="#1d0a52" stroke-width="2.3"/><g class="pg-bebek"><ellipse cx="166.5" cy="107" rx="8.5" ry="10.5" fill="url(#pg-gi)"/><ellipse cx="166.5" cy="107" rx="4" ry="5" fill="#0d0230"/><circle cx="169.8" cy="101.5" r="3.3" fill="#fff"/><circle cx="163.8" cy="111.5" r="1.5" fill="#fff" opacity=".9"/></g></g>
</g>
<g id="pg-mutlu" opacity="0"><path d="M123 107 q9 -11 18 0 M159 107 q9 -11 18 0" fill="none" stroke="#1d0a52" stroke-width="3.5" stroke-linecap="round"/></g>
<ellipse cx="150" cy="134" rx="18" ry="5" fill="#2a0f6b" opacity=".2"/>
<g id="pg-alt"><path d="M138 128.5 q12 3.5 24 0 q-3 7 -12 8 q-9 -1 -12 -8z" fill="url(#pg-go2)"/></g>
<path d="M134 124 q16 -12 32 0 q-4 6 -16 6.5 q-12 -.5 -16 -6.5z" fill="url(#pg-go)"/>
<path d="M139 120 q9 -5 18 0" stroke="#fff6c8" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".85"/>
</g>
</g>
</g>
</g>
<text id="pg-soru" x="208" y="78" font-size="28" font-weight="900" fill="#ffc83d" opacity="0">?</text>
<g fill="none" stroke="#ffc83d" stroke-width="6" stroke-linecap="round"><path d="M216 92 l10 -12 M224 110 l14 -3"/></g>
</svg>`;
  }

  // ---------- Hareketler ----------
  function kirp(cift) {
    const k = [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)', offset: 0.45 }, { transform: 'scaleY(.08)', offset: 0.55 }, { transform: 'scaleY(1)' }];
    an('gl', k, { duration: 170, easing: 'ease-in-out' }); an('gs2', k, { duration: 170, easing: 'ease-in-out' });
    if (cift) setTimeout(() => kirp(false), 260);
  }
  function mutlu(ms) {
    const g = $('gozler'), m = $('mutlu');
    if (!g || !m) return;
    g.style.opacity = 0; m.style.opacity = 1;
    setTimeout(() => { g.style.opacity = 1; m.style.opacity = 0; }, ms);
  }
  const bitir = (a) => { if (a) a.onfinish = () => { mesgul = false; }; else mesgul = false; };
  function selam() {
    if (mesgul) return; mesgul = true; mutlu(1500);
    bitir(an('ks', [{ transform: 'rotate(0)' }, { transform: 'rotate(-120deg)', offset: 0.2 }, { transform: 'rotate(-95deg)', offset: 0.35 }, { transform: 'rotate(-125deg)', offset: 0.5 }, { transform: 'rotate(-95deg)', offset: 0.65 }, { transform: 'rotate(-120deg)', offset: 0.8 }, { transform: 'rotate(0)' }], { duration: 1500, easing: 'ease-in-out' }));
    an('bas', [{ transform: 'rotate(0)' }, { transform: 'rotate(-5deg)', offset: 0.3 }, { transform: 'rotate(-5deg)', offset: 0.8 }, { transform: 'rotate(0)' }], { duration: 1500, easing: 'ease-in-out' });
  }
  function psalla() {
    if (mesgul) return; mesgul = true;
    bitir(an('kl', [{ transform: 'rotate(0)' }, { transform: 'rotate(7deg)', offset: 0.2 }, { transform: 'rotate(-6deg)', offset: 0.45 }, { transform: 'rotate(5deg)', offset: 0.7 }, { transform: 'rotate(0)' }], { duration: 1100, easing: 'ease-in-out' }));
  }
  function merak() {
    if (mesgul) return; mesgul = true;
    const y = Math.random() < 0.5 ? 1 : -1;
    bitir(an('bas', [{ transform: 'rotate(0)' }, { transform: `rotate(${12 * y}deg)`, offset: 0.25 }, { transform: `rotate(${12 * y}deg)`, offset: 0.75 }, { transform: 'rotate(0)' }], { duration: 1800, easing: 'cubic-bezier(.4,0,.2,1)' }));
    el.querySelectorAll('.pg-bebek').forEach((b) => b.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${2.5 * y}px,-2px)`, offset: 0.3 }, { transform: `translate(${2.5 * y}px,-2px)`, offset: 0.75 }, { transform: 'translate(0,0)' }], { duration: 1800 }));
    an('soru', [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)', offset: 0.25 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1800 });
    setTimeout(() => kirp(false), 900);
  }
  function zipla() {
    if (mesgul) return; mesgul = true;
    bitir(an('tum', [
      { transform: 'translateY(0) scale(1,1)', easing: 'ease-out' },
      { transform: 'translateY(0) scale(1.1,.86)', offset: 0.14, easing: 'ease-out' },
      { transform: 'translateY(-12px) scale(.93,1.1)', offset: 0.22, easing: 'cubic-bezier(.2,.6,.35,1)' },
      { transform: 'translateY(-58px) scale(1,1)', offset: 0.5, easing: 'cubic-bezier(.65,0,.8,.4)' },
      { transform: 'translateY(0) scale(.95,1.06)', offset: 0.74, easing: 'ease-out' },
      { transform: 'translateY(0) scale(1.14,.84)', offset: 0.8, easing: 'ease-in-out' },
      { transform: 'translateY(0) scale(.97,1.03)', offset: 0.9, easing: 'ease-in-out' },
      { transform: 'translateY(0) scale(1,1)' }], { duration: 1050 }));
    an('golge', [{ transform: 'scale(1)' }, { transform: 'scale(1.08)', offset: 0.14 }, { transform: 'scale(.95)', offset: 0.22 }, { transform: 'scale(.55)', offset: 0.5 }, { transform: 'scale(1)', offset: 0.74 }, { transform: 'scale(1.1)', offset: 0.8 }, { transform: 'scale(1)' }], { duration: 1050 });
    an('kl', [{ transform: 'rotate(0)' }, { transform: 'rotate(8deg)', offset: 0.4 }, { transform: 'rotate(0)', offset: 0.75 }, { transform: 'rotate(0)' }], { duration: 1050 });
    an('ks', [{ transform: 'rotate(0)' }, { transform: 'rotate(-40deg)', offset: 0.4 }, { transform: 'rotate(0)', offset: 0.75 }, { transform: 'rotate(0)' }], { duration: 1050 });
    mutlu(1000);
  }

  // Ana sayfa çizildikten sonra çağrılır
  function baglan(genel) {
    durdur();
    el = document.getElementById('penguen');
    if (!el) return;
    mesgul = false;
    el.onclick = () => { zipla(); setTimeout(() => kirp(false), 900); };
    if (azHareket()) return;
    const sec = () => {
      const r = Math.random();
      if (r < 0.45) kirp(Math.random() < 0.25); else if (r < 0.62) selam(); else if (r < 0.76) psalla(); else if (r < 0.9) merak(); else zipla();
    };
    const dongu = () => {
      zamanlayici = setTimeout(() => {
        if (!el || !document.body.contains(el)) return durdur();
        if (!document.hidden) sec();
        dongu();
      }, 2600 + Math.random() * 2600);
    };
    dongu();
    if (genel >= 100) setTimeout(zipla, 600);
  }

  function durdur() { if (zamanlayici) { clearTimeout(zamanlayici); zamanlayici = null; } }

  window.Penguen = { svg, baglan, durdur, _hareket: { kirp, selam, psalla, merak, zipla } }; // _hareket: testler için
})();
