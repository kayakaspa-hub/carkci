// Pingoli (İngilizce telaffuz) — uygulama kabuğu: alt menü ve sayfalar.
// Sayfalar adres çubuğundaki #ana, #alfabe, #kelimeler, #pratik, #ilerleme ile seçilir; telefonun geri tuşu önceki sayfaya döner.
(() => {
  'use strict';
  const SAYFALAR = { ana: 'Ana Sayfa', kelimeler: 'Kelimeler', pratik: 'Pratik', ilerleme: 'İlerleme', alfabe: 'Alfabe', sesler: 'Harflerin Sesleri', ikili: '2 Harfli Hecelerin Okunuşu', sessize: 'Sessiz E Kuralı', kurallar: 'Okuma Kuralları', kitaplar: 'İngilizce Kitaplar', sinav: 'Kendini Sına', 'sinav-alfabe': 'Kendini Sına', 'sinav-sesler': 'Kendini Sına', 'sinav-ikili': 'Kendini Sına', 'sinav-kurallar': 'Kendini Sına' };
  const MENU_SAYFASI = { alfabe: 'ana', sesler: 'ana', ikili: 'ana', sessize: 'ana', kurallar: 'ana', kitaplar: 'ana', sinav: 'ana', 'sinav-alfabe': 'ana', 'sinav-sesler': 'ana', 'sinav-ikili': 'ana', 'sinav-kurallar': 'ana' }; // alt sayfa hangi menü sekmesine ait
  const kacis = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ekran = document.getElementById('ekran');
  const menu = document.getElementById('altMenu');

  const sayfa = () => { const h = location.hash.slice(1); return SAYFALAR[h] || /^k-\d+-\d+$/.test(h) || /^h-[A-Z]$/.test(h) || (/^r-[a-z-]+$/.test(h) && (window.KURALLAR || {})[h.slice(2)]) || (/^kt-[a-z]+$/.test(h) && (window.KITAPLAR || []).some((k) => k.id === h.slice(3))) ? h : 'ana'; };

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

  // Harflerin Sesleri kartının görseli: A küpü ve ses dalgası, altında "ä"
  const SES_GORSEL = `<svg class="kart-gorsel" viewBox="0 0 86 70" aria-hidden="true">
    <rect x="6" y="12" width="40" height="44" rx="9" fill="#e6effc" stroke="#6f93d6" stroke-width="2"/><text x="26" y="44" text-anchor="middle" font-size="28" font-weight="900" fill="#3f6fc0">A</text>
    <path d="M53 24 q6 9 0 18 M61 17 q11 16 0 32 M69 10 q16 23 0 46" stroke="#f27a1a" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;

  // Sessiz E kartının görseli: HATE, E silik
  const SESSIZE_GORSEL = `<svg class="kart-gorsel" viewBox="0 0 86 70" aria-hidden="true">
    <text x="4" y="45" font-size="25" font-weight="900" fill="#3d8a2c">H</text><text x="22" y="45" font-size="25" font-weight="900" fill="#f27a1a">A</text>
    <text x="40" y="45" font-size="25" font-weight="900" fill="#3f6fc0">T</text><text x="57" y="45" font-size="25" font-weight="900" fill="#f9b77d">E</text>
    <path d="M57 53 h17" stroke="#f27a1a" stroke-width="3" stroke-dasharray="4 3"/><path d="M22 53 h16" stroke="#f27a1a" stroke-width="3"/>
    <text x="30" y="16" text-anchor="middle" font-size="13" font-weight="900" fill="#f27a1a">ey</text>
  </svg>`;

  // İngilizce Kitaplar kartının görseli: açık kitap, iki sayfada renkli kelimeler
  const KITAP_GORSEL = `<svg class="kart-gorsel" viewBox="0 0 86 70" aria-hidden="true">
    <path d="M6 18 q18 -7 37 2 v40 q-19 -9 -37 -2z" fill="#fffdf8" stroke="#f27a1a" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M80 18 q-18 -7 -37 2 v40 q19 -9 37 2z" fill="#fffdf8" stroke="#f27a1a" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M12 28 h10 M24 28 h12 M12 38 h14 M28 38 h8 M12 48 h8 M22 48 h14" stroke-width="3.2" stroke-linecap="round" stroke="#3d8a2c"/>
    <path d="M12 31.5 h10 M24 31.5 h12" stroke-width="1.6" stroke-linecap="round" stroke="#9fd18f"/>
    <path d="M50 28 h12 M64 28 h10 M50 38 h8 M60 38 h14 M50 48 h14 M66 48 h8" stroke-width="3.2" stroke-linecap="round" stroke="#3f6fc0"/>
    <path d="M50 31.5 h12 M64 31.5 h10" stroke-width="1.6" stroke-linecap="round" stroke="#a6c0ec"/>
  </svg>`;
  // Okuma Kuralları kartının görseli: kitap ve turuncu işaret
  const KURAL_GORSEL = `<svg class="kart-gorsel" viewBox="0 0 86 70" aria-hidden="true">
    <path d="M8 16 q17 -6 35 2 v40 q-18 -8 -35 -2z" fill="#efeafc" stroke="#6a52c9" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M78 16 q-17 -6 -35 2 v40 q18 -8 35 -2z" fill="#efeafc" stroke="#6a52c9" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M15 28 h20 M15 36 h20 M51 28 h20 M51 44 h14" stroke="#b6a7e6" stroke-width="3" stroke-linecap="round"/>
    <path d="M51 36 h20" stroke="#f27a1a" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
  const KUCUK_GORSEL = (sol, sag) => `<svg class="kart-gorsel" viewBox="0 0 86 70" aria-hidden="true">
    <rect x="3" y="10" width="80" height="50" rx="12" fill="#fff4ea" stroke="#f5b37c" stroke-width="2"/>
    <text x="43" y="35" text-anchor="middle" font-size="19" font-weight="900" fill="#5f48bd">${sol}</text>
    <text x="43" y="53" text-anchor="middle" font-size="15" font-weight="900" fill="#f27a1a">${sag}</text>
  </svg>`;
  // Okuma kuralları listesi: hazır olanların sayfası var (git), diğerleri "yakında"
  const KURAL_LISTESI = [
    { git: 'sessize', ad: 'SESSİZ E', alt: 'HAT → HATE', g: ['HATE', 'heyt'] },
    { git: 'r-yumusak', ad: 'YUMUŞAK C VE G', alt: 'CAT "k" · CITY "s"', g: ['CITY', 'sė-ti'] },
    { git: 'r-rli', ad: "R'Lİ ÜNLÜLER", alt: 'CAR, FOR, HER', g: ['CAR', 'kar'] },
    { git: 'r-y', ad: "Y'NİN SESLERİ", alt: 'YES, MY, HAPPY', g: ['MY', 'may'] },
    { git: 'r-ed-s', ad: '-ED VE -S SONLARI', alt: 'WALKED, DOGS', g: ['-ED', 't d ıd'] },
    { git: 'r-vurgusuz', ad: 'VURGUSUZ ÜNLÜ', alt: 'ABOUT "ı-baut"', g: ['ABOUT', 'ı-baut'] },
    { git: 'r-t', ad: "AMERİKAN T'Sİ", alt: 'WATER "va-dır"', g: ['WATER', 'va-dır'] },
  ];

  // Okuma kuralı sayfası (#r-yumusak …): veri js/kurallar.js
  function kuralSayfasi(id) {
    const v = window.KURALLAR[id];
    const satir = ([w, tr, p]) => {
      const [rw, rtr] = parcaRenk(p);
      return `<button class="kelime-satir" data-soyle="${kacis(w)}" aria-label="${kacis(w)}, okunuşu ${kacis(tr)}">
        <span class="ks"><b>${rw}</b><u>${rtr}</u></span></button>`;
    };
    const kutu = ([w, tr, p]) => { const [rw, rtr] = parcaRenk(p); return `<button class="kutu-kelime" data-soyle="${kacis(w)}"><b>${rw}</b><u>${rtr}</u></button>`; };
    return `
      <div class="ust">
        <button class="geri" id="geri" aria-label="Geri">←</button>
        <h1 class="baslik">${kacis(v.ad)}</h1>
      </div>
      <p class="aciklama">${v.ozet}</p>
      <div class="kural-kutu">${kutu(v.kutu[0])}<i aria-hidden="true">·</i>${kutu(v.kutu[1])}</div>
      ${v.bolumler.map((b, i) => `
        <div class="ses-bas ses${i % 4}">
          <span class="sn">${kacis(b.bas)}</span>
          <b>→ ${kacis(b.tr)}</b><i>${kacis(b.alt)}</i>
        </div>
        <div class="cift-liste tekli">${b.k.map(satir).join('')}</div>`).join('')}
      ${v.istisna ? `
        <div class="ses-bas istisna">
          <span class="sn">Kurala uymayanlar</span>
          <b>${kacis(v.istisna.bas)}</b>
          <small>${kacis(v.istisna.alt)}</small>
        </div>
        <div class="cift-liste tekli">${v.istisna.k.map(satir).join('')}</div>` : ''}
      <p class="not"><em>Turuncu</em>: kurala giren harf · diğer renkler: harf grubu ve altındaki okunuşu aynı renk · <span class="psil">gri, kesik çizgi</span>: okunmaz.
        <b>ä</b> = "e" ile "a" arası · <b>ė</b> = "i" ile "e" arası.</p>`;
  }

  // Sessiz E kuralı sayfası (#sessize)
  function sessizESayfasi() {
    const v = window.SESSIZ_E || { bolum: [], istisna: [] };
    const satir = ([w, tr, p]) => {
      const [rw, rtr] = parcaRenk(p);
      return `<button class="kelime-satir" data-soyle="${kacis(w)}" aria-label="${kacis(w)}, okunuşu ${kacis(tr)}">
        <span class="ks"><b>${rw}</b><u>${rtr}</u></span></button>`;
    };
    return `
      <div class="ust">
        <button class="geri" id="geri" aria-label="Geri">←</button>
        <h1 class="baslik">Sessiz E Kuralı</h1>
      </div>
      <p class="aciklama">Kelime <b>ünlü + ünsüz + E</b> ile bitiyorsa: sondaki <b>E okunmaz</b>, önündeki ünlü <b>harfin kendi adıyla</b> okunur.</p>
      <div class="kural-kutu">
        <span><b>HAT</b><u>hät</u></span><i aria-hidden="true">+E →</i><span><b>HATE</b><u>heyt</u></span>
      </div>
      <p class="aciklama orta">Soldaki kelimede ünlü kısa okunur, sağdakinde E eklenince harfin adı gibi okunur. Dokun ve dinle.</p>
      ${v.bolum.map((b, i) => `
        <div class="ses-bas ses${i % 4}">
          <span class="sn">${b.u} + E</span>
          <b>${kacis(b.u)} → ${kacis(b.tr)}</b><i>harfin adı gibi</i>
          ${b.u === 'U' ? '<small>T, D, L, R, S\'den sonra çoğu zaman yalnızca "u" okunur: TUBE, DUDE.</small>' : ''}
        </div>
        <div class="cift-liste">${b.cift.map(([a, c]) => `<div class="cift">${satir(a)}<i aria-hidden="true">→</i>${satir(c)}</div>`).join('')}</div>`).join('')}
      <div class="ses-bas istisna">
        <span class="sn">Kurala uymayanlar</span>
        <b>-VE, -ME, -NE</b>
        <small>İngilizcede kelime V ile bitmez; bu yüzden V'den sonra E yazılır ama ünlüyü uzatmaz. Çok sık kullanılan bu kelimeleri ezberle.</small>
      </div>
      <div class="cift-liste tekli">${v.istisna.map(satir).join('')}</div>
      <p class="not"><em>Turuncu</em>: kurala giren ünlü ve sondaki E (kesik çizgi: okunmaz) · diğer renkler: harf grubu ve okunuşu aynı renk.
        <b>ä</b> = "e" ile "a" arası · <b>ė</b> = "i" ile "e" arası.</p>`;
  }

  // Harflerin Sesleri: harf sayfası (#h-A)
  function harfSesiSayfasi(L) {
    const h = (window.HARF_SESLERI || []).find((x) => x.L === L);
    if (!h) return yapim('Bulunamadı');
    const i = window.HARF_SESLERI.indexOf(h);
    const onceki = window.HARF_SESLERI[i - 1], sonraki = window.HARF_SESLERI[i + 1];
    return `
      <div class="ust">
        <button class="geri" id="geri" aria-label="Geri">←</button>
        <h1 class="baslik orta">${L} harfinin sesleri</h1>
      </div>
      <div class="kelime-bas"><b>${L}</b><span class="ad">adı: ${kacis(h.ad)}</span></div>
      <p class="aciklama orta">${kacis(h.not)}</p>
      ${h.sesler.map((s, si) => `
        <div class="ses-bas ses${si}">
          <span class="sn">${h.sesler.length > 1 ? si + 1 + '. ses' : 'Sesi'}</span>
          ${s.ipa ? `<b>${kacis(s.tr)}</b><i>${kacis(s.ipa)}</i>` : '<b>okunmaz</b>'}
          <small>${kacis(s.etiket && s.etiket !== 'okunmaz' ? s.etiket + ' · ' : '')}${kacis(s.acik)}</small>
        </div>
        <div class="kelime-liste">${s.ornek.map(([w, k, wtr, wk, wn, p]) => {
          const [rw, rtr] = parcaRenk(p);
          return `
          <button class="kelime-satir" data-soyle="${kacis(w)}" aria-label="${kacis(w)}, okunuşu ${kacis(wtr)}">
            <span class="ks"><b>${rw}</b><u>${rtr}</u></span><i aria-hidden="true">🔊</i></button>`;
        }).join('')}
        </div>`).join('')}
      <div class="harf-gecis">
        ${onceki ? `<button class="btn-ince" data-git="h-${onceki.L}">‹ ${onceki.L}</button>` : '<span></span>'}
        ${sonraki ? `<button class="btn-ince" data-git="h-${sonraki.L}">${sonraki.L} ›</button>` : '<span></span>'}
      </div>
      <p class="not">Her harf grubu ve altındaki okunuşu <span class="p0">aynı</span> <span class="p1">renkte</span>.
        <em>Turuncu</em>: öğrendiğimiz harf · <span class="psil">gri, kesik çizgi</span>: okunmaz harf. <b>ä</b> = "e" ile "a" arası · <b>ė</b> = "i" ile "e" arası · <b>th</b> = peltek TH.</p>`;
  }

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
    const n = (x.ornek || []).length;
    return `<button class="${sinif}" data-git="k-${bi}-${ki}" aria-label="${kacis(x.d)}, okunuşu ${kacis(x.tr)}, ${n} örnek kelime">
      <b>${ikiliYaz(x)}</b><span>${kacis(x.tr)}</span><small>${n} kelime ›</small></button>`;
  }
  const ikiliYaz = (x) => (x.s < 0 ? kacis(x.d) : [...x.d].map((c, j) => (j === x.s ? `<s>${c}</s>` : c)).join(''));
  // Kelime: ikiliden önce yeşil, ikili turuncu, sonra mavi; Türkçe okunuşta aynı renkler karşılık gelen kısımlarda
  const ucRenk = (yazi, bas, uzun) => `<span class="r-on">${kacis(yazi.slice(0, bas))}</span><em>${kacis(yazi.slice(bas, bas + uzun))}</em><span class="r-son">${kacis(yazi.slice(bas + uzun))}</span>`;

  // Bir sesin örnek kelimeler sayfası (#k-<bölüm>-<sıra>)
  // Kelimeyi ses parçalarıyla renklendirir: ikili turuncu, diğer parçalar sırayla 4 renk, okunmayan gri.
  // Döner: [kelime HTML'i, Türkçe okunuş HTML'i]
  function parcaRenk(p) {
    let sira = 0, w = '', tr = '';
    // Hece ayırıcı "-" her zaman gri
    const boya = (t, sinif) => t.split('-').map((x) => (x ? `<${sinif[0]}${sinif[1]}>${kacis(x)}</${sinif[0]}>` : '')).join('<span class="tire">-</span>');
    for (const [g, t, ana] of p) {
      const okunmaz = !t || t === '-'; // yalnız "-" kaldıysa harf okunmuyor, hece ayırıcı duruyor
      if (ana) {
        w += `<em class="pr${okunmaz ? ' psil' : ''}">${kacis(g)}</em>`;
        if (t) tr += boya(t, ['em', '']);
        continue;
      }
      if (okunmaz) { w += `<span class="pr psil">${kacis(g)}</span>`; if (t) tr += '<span class="tire">-</span>'; continue; }
      const c = `p${sira++ % 4}`;
      w += `<span class="pr ${c}">${kacis(g)}</span>`;
      tr += boya(t, ['span', ` class="${c}"`]);
    }
    return [w, tr];
  }

  function kelimelerSayfasi(id) {
    const [bi, ki] = id.slice(2).split('-').map(Number);
    const x = window.IKILILER[bi] && window.IKILILER[bi][1][ki];
    if (!x) return yapim('Bulunamadı');
    const sira = x.c > 1 ? ` · ${x.n + 1}. ses` : '';
    return `
      <div class="ust">
        <button class="geri" id="geri" aria-label="Geri">←</button>
        <h1 class="baslik orta">${kacis(x.d)}${sira}</h1>
      </div>
      <div class="kelime-bas ses${x.n}"><b>${ikiliYaz(x)}</b><span>${kacis(x.tr)}</span></div>
      <p class="aciklama orta">Bu kelimelerde <b>${kacis(x.d)}</b> "${kacis(x.tr)}" okunur${x.s >= 0 ? ' (üstü çizili harf okunmaz)' : ''}. Dokun ve dinle.</p>
      <div class="kelime-liste">${x.ornek.map(([w, k, wtr, wk, wn, p]) => {
        const [rw, rtr] = p ? parcaRenk(p) : [ucRenk(w, k, x.d.length), ucRenk(wtr, wk, wn)];
        return `
        <button class="kelime-satir" data-soyle="${kacis(w)}" aria-label="${kacis(w)}, okunuşu ${kacis(wtr)}">
          <span class="ks"><b>${rw}</b><u>${rtr}</u></span><i aria-hidden="true">🔊</i></button>`;
      }).join('')}
      </div>
      ${x.ornek.length < 10 ? `<p class="not">Bu ses İngilizcede az görülür; yaygın kelimelerde ${x.ornek.length} örnek bulundu.</p>` : ''}
      <p class="not">Her harf grubu ve altındaki okunuşu <span class="p0">aynı</span> <span class="p1">renkte</span>: hangi harfin hangi sesi verdiğini gösterir.
        <em>Turuncu</em>: ${kacis(x.d)} · <span class="psil">gri, kesik çizgi</span>: okunmaz harf.</p>`;
  }

  const IKILI_ALT = [
    'Alfabetik sırayla.',
    'Her satırda 2 ikili: <span class="r0">1. ses</span> <span class="r1">2. ses</span>',
    'Her satır bir ikili: <span class="r0">1. ses</span> <span class="r1">2. ses</span> <span class="r2">3. ses</span> <span class="r3">4. ses</span> (yalnız OU)',
  ];

  // Kartların sırası = öğrenme sırası (uygulama kartında gösterilir)
  const ADIMLAR = ['Alfabe', 'Harf sesleri', 'İkili harfler', 'Okuma kuralları'];

  // Ustalık göstergesi (ana sayfa kartları ve kural listesi): ince çubuk + yüzde; %100'de yeşil "Tamamlandı"
  const ilerlemeHtml = (y) => `<span class="kart-ilerleme${y >= 100 ? ' tam' : ''}"><span class="ilerleme"><i style="width:${y}%"></i></span><em>${y >= 100 ? '✓ Tamamlandı' : '%' + y}</em></span>`;
  const yuzde = (b) => (window.Sinav ? window.Sinav.yuzde(b) : 0);
  // Penguenin posterindeki genel ilerleme: 4 bölümün ortalaması (her bölüm eşit ağırlıkta)
  const genelYuzde = () => Math.floor(['alfabe', 'sesler', 'ikili', 'kurallar'].reduce((t, b) => t + yuzde(b), 0) / 4);
  const sinavButonu = (b) => `<button class="buyuk-buton sinav-buton" data-git="sinav-${b}">🎮 Kendini Sına<small>10 soru · 3 can · ustalık %${yuzde(b)}</small></button>`;

  const CIZ = {
    kurallar: () => `
      <div class="ust">
        <button class="geri" id="geri" aria-label="Geri">←</button>
        <h1 class="baslik">Okuma Kuralları</h1>
      </div>
      <p class="aciklama">İngilizcede harfler her zaman aynı okunmaz, ama çoğu zaman bir kurala uyar. Kuralları sırayla öğren: her birinde örnekler ve kurala uymayanlar var.</p>
      ${KURAL_LISTESI.map((k, i) => `
      <button class="kart${k.git ? '' : ' yakinda'}" ${k.git ? `data-git="${k.git}"` : 'data-yakinda="1"'}>
        ${KUCUK_GORSEL(k.g[0], k.g[1])}
        <span class="kart-yazi"><b${k.ad.length > 13 ? ' class="uzun"' : ''}>${i + 1}. ${k.ad}</b><small>${k.git ? k.alt : 'Yakında'}</small>${k.git && window.Sinav ? ilerlemeHtml(window.Sinav.kuralYuzde(k.git.replace(/^r-/, ''))) : ''}</span>
        <span class="kart-ok" aria-hidden="true">${k.git ? '›' : ''}</span>
      </button>`).join('')}
      <p class="not">Kendini Sına testi 7 kuralın hepsinden soru sorar. Her kuralın yüzdesi kartında görünür.</p>
      ${sinavButonu('kurallar')}`,
    ana: () => `
      <div class="uygulama-kart">
        <div class="uk-ust">
          ${window.Penguen ? window.Penguen.svg(genelYuzde()) : ''}
          <div class="uk-yazi">
            <h1>Pingoli</h1>
            <svg class="uk-cizgi" viewBox="0 0 120 14" aria-hidden="true"><path d="M4 10 Q60 0 116 7" stroke="#ffa51f" stroke-width="6" fill="none" stroke-linecap="round"/></svg>
            <p>Sıfırdan Amerikan İngilizcesi okuma ve telaffuz. Adım adım, temelden.</p>
          </div>
        </div>
        <div class="uk-yol">${ADIMLAR.map((a, i) => `<span${yuzde(['alfabe', 'sesler', 'ikili', 'kurallar'][i]) >= 100 ? ' class="bitti"' : ''}>${yuzde(['alfabe', 'sesler', 'ikili', 'kurallar'][i]) >= 100 ? '✓' : i + 1} ${a}</span>`).join('')}</div>
      </div>
      <button class="kart" data-git="alfabe">
        ${KUPLER}
        <span class="kart-yazi"><b>ALFABE</b><small>26 harf · dokun ve dinle</small>${ilerlemeHtml(yuzde('alfabe'))}</span>
        <span class="kart-ok" aria-hidden="true">›</span>
      </button>
      <button class="kart" data-git="sesler">
        ${SES_GORSEL}
        <span class="kart-yazi"><b>HARFLERİN SESLERİ</b><small>CAT'teki A gibi</small>${ilerlemeHtml(yuzde('sesler'))}</span>
        <span class="kart-ok" aria-hidden="true">›</span>
      </button>
      <button class="kart" data-git="ikili">
        ${IKILI_GORSEL}
        <span class="kart-yazi"><b class="uzun">2 HARFLİ HECELERİN OKUNUŞU</b><small>SH, CH, EE, OO…</small>${ilerlemeHtml(yuzde('ikili'))}</span>
        <span class="kart-ok" aria-hidden="true">›</span>
      </button>
      <button class="kart" data-git="kurallar">
        ${KURAL_GORSEL}
        <span class="kart-yazi"><b>OKUMA KURALLARI</b><small>7 kural · HATE, CITY…</small>${ilerlemeHtml(yuzde('kurallar'))}</span>
        <span class="kart-ok" aria-hidden="true">›</span>
      </button>
      <button class="kart" data-git="kitaplar">
        ${KITAP_GORSEL}
        <span class="kart-yazi"><b class="uzun">İNGİLİZCE KİTAPLAR</b><small>Kısa hikâyeler · dokun ve dinle</small></span>
        <span class="kart-ok" aria-hidden="true">›</span>
      </button>`,
    sesler: () => `
      <div class="ust">
        <button class="geri" id="geri" aria-label="Geri">←</button>
        <h1 class="baslik">Harflerin Sesleri</h1>
      </div>
      <p class="aciklama">Harfin adı ile kelime içindeki sesi çoğu zaman farklıdır: A'nın adı "ey", ama CAT'te "ä" okunur. Bir harfe dokun: kelimelerdeki seslerini gör ve dinle.</p>
      <div class="harf-tablo">
        ${(window.HARF_SESLERI || []).map((h) => `<button class="harf ses-harf" data-git="h-${h.L}" aria-label="${h.L}, ${h.sesler.length} ses">
          <b>${h.L}</b><span>${h.sesler.map((s) => (s.ipa ? kacis(s.tr) : '–')).join(' · ')}</span><small>${h.sesler.length} ses ›</small></button>`).join('')}
      </div>
      <p class="not">Turuncu yazılar harfin kelimelerdeki seslerinin Türkçe yaklaşık okunuşudur; "–" okunmadığı durumdur.<br>
        <b>ä</b> = "e" ile "a" arası · <b>ė</b> = "i" ile "e" arası.</p>
      ${sinavButonu('sesler')}`,
    ikili: () => `
      <div class="ust">
        <button class="geri" id="geri" aria-label="Geri">←</button>
        <h1 class="baslik orta">2 Harfli Hecelerin Okunuşu</h1>
      </div>
      <p class="aciklama">İngilizcede bazı harfler yan yana gelince <b>tek bir ses</b> verir. Kutuya dokun: o sesle okunan örnek kelimeler açılır.</p>

      ${window.IKILILER.map(([ad, l], bi) => `
        <h2 class="bolum">${kacis(ad)}</h2>
        <p class="bolum-alt">${IKILI_ALT[bi] || ''}</p>
        <div class="harf-tablo${bi === 2 ? ' uclu' : ''}">${l.map((x, ki) => ikiliKutu(x, bi, ki)).join('')}</div>`).join('')}
      <p class="not">Kutuda üstte harf ikilisi, altında Türkçe yaklaşık okunuşu var. Asıl telaffuz Amerikan İngilizcesi sesidir.<br>
        <b>ė</b> = "i" ile "e" arası kısa ses · <b>ä</b> = "e" ile "a" arası · <b>th</b> = Türkçede olmayan peltek TH sesi · üstü çizili harf okunmaz.</p>
      ${sinavButonu('ikili')}`,
    alfabe: () => `
      <div class="ust">
        <button class="geri" id="geri" aria-label="Geri">←</button>
        <h1 class="baslik">Alfabe</h1>
      </div>
      <div class="harf-tablo">
        ${window.ALFABE.map(([L, tr]) => `<button class="harf" data-harf="${L}" aria-label="${L}, okunuşu ${tr}"><b>${L}</b><span>${tr}</span></button>`).join('')}
      </div>
      <p class="not">Harfe dokun: harfin İngilizce adı okunur. Altındaki turuncu yazı Türkçe okunuşudur.</p>
      ${sinavButonu('alfabe')}`,
  };

  function ciz() {
    const id = sayfa();
    if (window.Penguen) window.Penguen.durdur();
    const sekme = /^([khr]|kt)-/.test(id) ? 'ana' : MENU_SAYFASI[id] || id;
    menu.querySelectorAll('button').forEach((b) => b.classList.toggle('aktif', b.dataset.s === sekme));
    if (window.Ses && window.Ses.sus) window.Ses.sus();
    if (id.startsWith('kt-')) { window.Kitap.ac(id.slice(3), ekran); return; }
    if (id === 'kitaplar') { ekran.innerHTML = window.Kitap.kitaplikHtml(); ekran.scrollTop = 0; const g = document.getElementById('geri'); if (g) g.onclick = () => { if (history.length > 1) history.back(); else location.hash = 'ana'; }; return; }
    if (id === 'sinav' || id.startsWith('sinav-')) { window.Sinav.baslat(id === 'sinav' ? 'ikili' : id.slice(6)); return; }
    if (id.startsWith('r-')) { ekran.innerHTML = kuralSayfasi(id.slice(2)); ekran.scrollTop = 0; const g = document.getElementById('geri'); if (g) g.onclick = () => { if (history.length > 1) history.back(); else location.hash = 'kurallar'; }; return; }
    if (id === 'sessize') { ekran.innerHTML = sessizESayfasi(); ekran.scrollTop = 0; const g = document.getElementById('geri'); if (g) g.onclick = () => { if (history.length > 1) history.back(); else location.hash = 'ana'; }; return; }
    ekran.innerHTML = id.startsWith('k-') ? kelimelerSayfasi(id) : id.startsWith('h-') ? harfSesiSayfasi(id.slice(2)) : CIZ[id] ? CIZ[id]() : yapim(SAYFALAR[id]);
    ekran.scrollTop = 0;
    const geri = document.getElementById('geri');
    if (geri) geri.onclick = () => { if (history.length > 1) history.back(); else location.hash = 'ana'; };
    if (id === 'ana' && window.Penguen) window.Penguen.baglan(genelYuzde());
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
    const ks = e.target.closest('[data-soyle]');
    if (ks) {
      ekran.querySelectorAll('.calan').forEach((x) => x.classList.remove('calan'));
      ks.classList.add('calan');
      setTimeout(() => ks.classList.remove('calan'), 900);
      window.Ses.soyle(ks.dataset.soyle.toLowerCase(), 0.8);
      return;
    }
    const g = e.target.closest('[data-git]');
    if (g) { location.hash = g.dataset.git; return; }
    if (e.target.closest('[data-yakinda]')) window.Ses.bilgi('Bu kural yakında eklenecek.');
  });
  menu.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-s]');
    if (!b) return;
    if (sayfa() === b.dataset.s) ciz(); else location.hash = b.dataset.s;
  });
  window.addEventListener('hashchange', ciz);
  ciz();
})();
