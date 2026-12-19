// Pingo — ana sayfadaki maskot penguen. Posterinde genel ilerleme (4 bölümün ortalaması) yazar; posteri sol kanadıyla tutar.
// Hareketler: sürekli hafif nefes; ara sıra göz kırpma, kanatla selam, posteri sallama, başını eğip merak etme, zıplama.
// Dokununca zıplar ve "Hi!" der; konuşurken gaga, çalan sesin gerçek yüksekliğine göre açılıp kapanır (Web Audio).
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
    return `<svg class="penguen" id="penguen" viewBox="0 0 260 262" role="img" aria-label="Pingo penguen, genel ilerleme yüzde ${genel}">
<defs>
<radialGradient id="pg-gb" cx=".4" cy=".28" r=".8"><stop offset="0" stop-color="#5a33c9"/><stop offset=".55" stop-color="#3a1b98"/><stop offset="1" stop-color="#24096e"/></radialGradient>
<radialGradient id="pg-gw" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#f7f2ff"/><stop offset="1" stop-color="#dccdf7"/></radialGradient>
<radialGradient id="pg-gf" gradientUnits="userSpaceOnUse" cx="150" cy="100" r="70"><stop offset="0" stop-color="#fff"/><stop offset=".75" stop-color="#fbf8ff"/><stop offset="1" stop-color="#e2d6f8"/></radialGradient>
<radialGradient id="pg-gi" cx=".42" cy=".35" r=".75"><stop offset="0" stop-color="#8a6be0"/><stop offset=".5" stop-color="#3f1d96"/><stop offset="1" stop-color="#160640"/></radialGradient>
<linearGradient id="pg-go" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf4d"/><stop offset=".6" stop-color="#ffa21a"/><stop offset="1" stop-color="#ef7d0e"/></linearGradient>
<linearGradient id="pg-go2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7931a"/><stop offset="1" stop-color="#d9670a"/></linearGradient>
<linearGradient id="pg-gs" x1="0" x2="1"><stop offset="0" stop-color="#d49650"/><stop offset="1" stop-color="#8d5522"/></linearGradient>
</defs>
<g transform="translate(150 244) scale(.82) translate(-150 -244)">
<ellipse id="pg-golge" cx="150" cy="244" rx="54" ry="7" fill="#2a0570" opacity=".35" style="transform-origin:150px 244px"/>
<g id="pg-tum" style="transform-origin:150px 244px">
<g id="pg-ayak">
<path d="M112 238 q14 -16 32 -4 q4 6 -2 10 l-8 0 l-3 -3 l-3 3 l-7 0 l-3 -3 l-3 3 q-8 0 -6 -6z" fill="url(#pg-go)"/>
<path d="M188 238 q-14 -16 -32 -4 q-4 6 2 10 l8 0 l3 -3 l3 3 l7 0 l3 -3 l3 3 q8 0 6 -6z" fill="url(#pg-go)"/>
</g>
<g class="pg-nefes">
<g id="pg-kl" style="transform-origin:100px 150px">
<rect x="36" y="96" width="8" height="134" rx="3" fill="url(#pg-gs)"/>
<rect x="-12" y="22" width="96" height="78" rx="15" fill="#fff" stroke="${cerceve}" stroke-width="5"/>
<text x="36" y="45" text-anchor="middle" font-size="10.5" font-weight="900" fill="${cerceve}">${tam ? 'TAMAMLANDI' : 'GENEL İLERLEME'}</text>
<text x="36" y="77" text-anchor="middle" font-size="30" font-weight="900" fill="${renk}">${tam ? '🏆' : '%' + genel}</text>
<rect x="2" y="84" width="68" height="7" rx="3.5" fill="#ece4fb"/><rect x="2" y="84" width="${bar}" height="7" rx="3.5" fill="${renk}"/>
<path d="M102 146 q-40 6 -58 36 q-4 10 6 12 q22 -6 52 -24z" fill="url(#pg-gb)"/>
<path d="M54 183 q-16 3 -24 17 q11 2 19 -6 q5 -5 5 -11z" fill="url(#pg-gb)"/>
</g>
<g id="pg-ks" style="transform-origin:200px 150px">
<path d="M198 148 q26 8 34 34 q3 12 -6 13 q-14 -4 -28 -22z" fill="url(#pg-gb)"/>
<path d="M222 186 q14 5 19 18 q-11 1 -17 -7 q-4 -5 -2 -11z" fill="url(#pg-gb)"/>
</g>
<ellipse cx="150" cy="184" rx="58" ry="58" fill="url(#pg-gb)"/>
<ellipse cx="150" cy="194" rx="40" ry="42" fill="url(#pg-gw)"/>
<g id="pg-bas" style="transform-origin:150px 158px">
<circle cx="150" cy="98" r="64" fill="url(#pg-gb)"/>
<ellipse cx="132" cy="56" rx="26" ry="12" fill="#7650dc" opacity=".25"/>
<path d="M140 38 q-12 -20 2 -32 q2 14 10 18 q0 -20 18 -22 q-10 10 -6 22 q12 -10 22 -6 q-16 6 -20 22z" fill="url(#pg-gb)"/>
<g fill="url(#pg-gf)"><circle cx="128" cy="104" r="33"/><circle cx="172" cy="104" r="33"/><ellipse cx="150" cy="128" rx="54" ry="28"/></g>
<g id="pg-gozler">
<g id="pg-gl" style="transform-origin:132px 104px"><ellipse cx="132" cy="104" rx="11.5" ry="15" fill="#fff" stroke="#1d0a52" stroke-width="2.3"/><g class="pg-bebek"><ellipse cx="133.5" cy="107" rx="8.5" ry="10.5" fill="url(#pg-gi)"/><ellipse cx="133.5" cy="107" rx="4" ry="5" fill="#12052f"/><circle cx="136.5" cy="102" r="3" fill="#fff"/><circle cx="131" cy="111" r="1.3" fill="#fff"/></g></g>
<g id="pg-gs2" style="transform-origin:168px 104px"><ellipse cx="168" cy="104" rx="11.5" ry="15" fill="#fff" stroke="#1d0a52" stroke-width="2.3"/><g class="pg-bebek"><ellipse cx="166.5" cy="107" rx="8.5" ry="10.5" fill="url(#pg-gi)"/><ellipse cx="166.5" cy="107" rx="4" ry="5" fill="#12052f"/><circle cx="169.5" cy="102" r="3" fill="#fff"/><circle cx="164" cy="111" r="1.3" fill="#fff"/></g></g>
</g>
<g id="pg-mutlu" opacity="0"><path d="M123 107 q9 -11 18 0 M159 107 q9 -11 18 0" fill="none" stroke="#1d0a52" stroke-width="3.5" stroke-linecap="round"/></g>
<g id="pg-agiz" style="transform-origin:150px 129px;transform:scaleY(0)"><path d="M139 129 q11 3 22 0 q-2 11 -11 12 q-9 -1 -11 -12z" fill="#c8331f"/><ellipse cx="150" cy="137" rx="5" ry="2.6" fill="#ff7a5c"/></g>
<g id="pg-alt"><path d="M138 128.5 q12 3.5 24 0 q-3 7 -12 8 q-9 -1 -12 -8z" fill="url(#pg-go2)"/></g>
<path d="M134 124 q16 -12 32 0 q-4 6 -16 6.5 q-12 -.5 -16 -6.5z" fill="url(#pg-go)"/>
<ellipse cx="144" cy="121" rx="5" ry="2" fill="#fff" opacity=".6"/>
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

  // Konuşma: "hi" ses dosyası çalınır; gaga ses yüksekliğine göre açılır. Dosya ya da Web Audio yoksa telefonun sesi
  // ve yaklaşık bir ağız hareketi kullanılır.
  let sesBaglami = null;
  function konus() {
    const agiz = $('agiz'), alt = $('alt');
    if (!agiz || !alt) return;
    const ac = (a) => { agiz.style.transform = `scaleY(${a})`; alt.style.transform = `translateY(${a * 9}px)`; };
    const kapat = () => { agiz.style.transform = 'scaleY(0)'; alt.style.transform = ''; };
    const yaklasik = () => {
      window.Ses.soyle('hi', 0.9);
      const t0 = performance.now(), sure = 700;
      (function ciz() {
        const t = performance.now() - t0;
        if (t >= sure) return kapat();
        ac(Math.max(0, Math.sin(t / 55) * 0.5 + 0.5) * (0.5 + 0.5 * Math.sin(t / 230 + 1)));
        requestAnimationFrame(ciz);
      })();
    };
    const dosyaVar = window.SES_DOSYALARI && (window.SES_DOSYALARI.kelime || []).includes('hi');
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!dosyaVar || !AC) return yaklasik();
    try {
      sesBaglami = sesBaglami || new AC();
      if (sesBaglami.state === 'suspended') sesBaglami.resume();
      const ses = new Audio('ses/kelime/hi.mp3');
      const analiz = sesBaglami.createAnalyser();
      analiz.fftSize = 512;
      sesBaglami.createMediaElementSource(ses).connect(analiz);
      analiz.connect(sesBaglami.destination);
      const veri = new Uint8Array(analiz.fftSize);
      let calisiyor = true;
      (function ciz() {
        if (!calisiyor) return;
        analiz.getByteTimeDomainData(veri);
        let t = 0;
        for (let i = 0; i < veri.length; i++) { const v = (veri[i] - 128) / 128; t += v * v; }
        ac(Math.min(1, Math.sqrt(t / veri.length) * 5));
        requestAnimationFrame(ciz);
      })();
      const son = () => { calisiyor = false; kapat(); };
      ses.onended = son; ses.onerror = son;
      ses.play().catch(() => { son(); yaklasik(); });
    } catch (e) { yaklasik(); }
  }

  // Ana sayfa çizildikten sonra çağrılır
  function baglan(genel) {
    durdur();
    el = document.getElementById('penguen');
    if (!el) return;
    mesgul = false;
    el.onclick = () => { zipla(); setTimeout(konus, 250); };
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

  window.Penguen = { svg, baglan, durdur, _hareket: { kirp, selam, psalla, merak, zipla, konus } }; // _hareket: testler için
})();
