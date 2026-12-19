// Pingoli (İngilizce telaffuz) — "Kendini Sına" testleri ve ustalık yüzdesi.
// 4 bölüm: alfabe, sesler (harflerin sesleri), ikili (2 harfli heceler), kurallar (okuma kuralları).
// Her bölüm "öğe"lerden oluşur (harf, harf sesi, ikili, kural bölümü). Bir öğe 2 kez üst üste doğru cevaplanınca
// öğrenilmiş sayılır; yanlış cevap o öğeyi sıfırlar. Ustalık yüzdesi = dolu kutular / (öğe sayısı × 2).
// Test önce yanlış yapılanları, sonra hiç sorulmamışları, sonra bir kez doğru bilinenleri sorar.
// 10 soru, 3 can, seri bonusu. Sorular yalnızca doğrulanmış veriden (js/*.js) üretilir; her sorunun tek doğru cevabı olur.
// İlerleme yalnızca bu telefonda saklanır (localStorage).
(() => {
  'use strict';
  const ANAHTAR = 'ingtel-ustalik';
  const SORU_SAYISI = 10, CAN = 3, TAM = 2;
  const kacis = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const karistir = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const rastgele = (a) => a[Math.floor(Math.random() * a.length)];
  const sik = (dogru, yanlislar, n = 3) => karistir([{ m: dogru, d: true }, ...karistir([...new Set(yanlislar)].filter((y) => y !== dogru)).slice(0, n).map((m) => ({ m, d: false }))]);
  const okunusYaz = (t) => (t && t.replace(/^-/, '')) || 'okunmaz';

  // ---------- Kayıt: { bolum: { seviye: {oge: 0|1|2}, hata: {oge: n}, enIyi } } ----------
  let kayit;
  try { kayit = JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (e) { kayit = {}; }
  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch (e) {} };
  const bk = (b) => (kayit[b] = kayit[b] || { seviye: {}, hata: {}, enIyi: 0 });

  // Parçalı kelime: işaretli parça turuncu
  const pIsaretli = (p) => p.map(([g, , a]) => (a ? `<em>${kacis(g)}</em>` : kacis(g))).join('');
  const pOkunus = (p) => p.map(([, t, a]) => (a && t ? `<em>${kacis(t)}</em>` : kacis(t))).join('');

  // ---------- 1. Alfabe: 26 harf ----------
  const KARISAN = ['AEIY', 'GJK', 'BDEPVTCZG', 'MN', 'QUW', 'SXF', 'HAK', 'ORA'];
  const ALFABE = {
    ad: 'Alfabe', geri: 'alfabe',
    ogeler: () => (window.ALFABE || []).map(([L, ad]) => ({ id: L, L, ad })),
    soru(x, T) {
      const benzer = KARISAN.filter((g) => g.includes(x.L)).join('').replace(new RegExp(x.L, 'g'), '');
      const harfler = [...new Set([...benzer, ...karistir(T.map((y) => y.L))])].filter((L) => L !== x.L);
      const cal = () => window.Ses.harfSoyle(x.L);
      const aciklama = `<b>${x.L}</b> harfinin adı: "<em>${kacis(x.ad)}</em>"`;
      const tur = rastgele(['dinle', 'ad', 'harf']);
      if (tur === 'dinle') return { id: x.id, dinle: true, cal, soru: 'Harfin adını dinle. <b>Hangi harf?</b>', secenekler: sik(x.L, harfler.slice(0, 6)), aciklama, buyukSik: true };
      if (tur === 'ad') return { id: x.id, cal, soru: `<span class="soru-kelime dev">${x.L}</span>Bu harfin adı nasıl okunur?`, secenekler: sik(x.ad, T.filter((y) => benzer.includes(y.L)).map((y) => y.ad).concat(karistir(T).map((y) => y.ad)).slice(0, 6)), aciklama };
      return { id: x.id, cal, soru: `<span class="soru-kelime tr">${kacis(x.ad)}</span>Adı böyle okunan harf hangisi?`, secenekler: sik(x.L, harfler.slice(0, 6)), aciklama, buyukSik: true };
    },
    tekrar: (x) => [x.L, kacis(x.ad)],
  };

  // ---------- 2. Harflerin sesleri: 44 ses ----------
  const SESLER = {
    ad: 'Harflerin Sesleri', geri: 'sesler',
    ogeler: () => (window.HARF_SESLERI || []).flatMap((h) => h.sesler.map((s, i) => ({ id: h.L + i, L: h.L, s, h }))),
    soru(x, T) {
      const o = rastgele(x.s.ornek);
      const [w, , wtr, , , p] = o;
      const dogru = okunusYaz(x.s.tr);
      const digerSes = x.h.sesler.filter((s) => s !== x.s && s.tr !== x.s.tr);
      const aciklama = `${pIsaretli(p)} → ${pOkunus(p) || kacis(wtr)}: <b>${x.L}</b> burada "${kacis(dogru)}" okunur.`;
      // Bu harfin başka bir sesi varsa: "hangi kelimede bu ses?" sorusu
      if (digerSes.length && Math.random() < 0.4) {
        const yanlis = digerSes.flatMap((s) => s.ornek).filter((y) => y[0] !== w);
        if (yanlis.length >= 1) {
          const l = karistir([o, ...karistir(yanlis).slice(0, 3)]);
          return { id: x.id, w, soru: `<b>${x.L}</b> harfi hangi kelimede <b>"${kacis(dogru)}"</b> okunur?`, kelimeSik: true,
            secenekler: l.map((y) => ({ m: pIsaretli(y[5]), d: y === o, w: y[0] })), aciklama };
        }
      }
      const havuz = digerSes.map((s) => okunusYaz(s.tr)).concat(karistir(T.map((y) => okunusYaz(y.s.tr))));
      return { id: x.id, w, dinle: Math.random() < 0.4, soru: `<span class="soru-kelime">${pIsaretli(p)}</span>Turuncu <b>${x.L}</b> burada nasıl okunur?`,
        secenekler: sik(dogru, havuz), aciklama };
    },
    tekrar: (x) => [x.L, kacis(okunusYaz(x.s.tr)), pIsaretli(x.s.ornek[0][5])],
  };

  // ---------- 3. İki harfli heceler: 76 ikili (ses) ----------
  const isaretli = (x) => kacis(x.w.slice(0, x.k)) + '<em>' + kacis(x.w.slice(x.k, x.k + x.d.length)) + '</em>' + kacis(x.w.slice(x.k + x.d.length));
  const trIsaretli = (x) => kacis(x.wtr.slice(0, x.wk)) + '<em>' + kacis(x.wtr.slice(x.wk, x.wk + x.wn)) + '</em>' + kacis(x.wtr.slice(x.wk + x.wn));
  const TURLER = {
    // Kelime okunur, hangi ikili duyulduğu sorulur. Aynı sesi veren ikililer şık olmaz (dinleyerek ayırt edilemez).
    dinle(x, T) {
      const ayniSes = new Set(T.filter((y) => y.ses === x.ses).map((y) => y.d));
      const yanlis = [...new Set(T.map((y) => y.d))].filter((d) => !x.w.includes(d) && !ayniSes.has(d));
      return { dinle: true, soru: 'Kelimeyi dinle. <b>Hangi ikiliyi duydun?</b>', secenekler: sik(x.d, yanlis),
        aciklama: `${isaretli(x)} → ${trIsaretli(x)}: <b>${kacis(x.d)}</b> burada "${kacis(x.tr)}" okunur.` };
    },
    // Kelimede ikilinin yeri boş; yerine konunca gerçek kelime oluşturan ikililer şık olmaz (veri üretiminde sözlükle bulundu)
    eksik(x) {
      if (!x.eks || x.eks.length < 3) return null;
      const bos = kacis(x.w.slice(0, x.k)) + '<span class="bosluk">__</span>' + kacis(x.w.slice(x.k + x.d.length));
      return { soru: `<span class="soru-kelime">${bos}</span><small>(${kacis(x.a)})</small>Boşluğa hangi ikili gelir?`,
        secenekler: sik(x.d, x.eks), aciklama: `${isaretli(x)} (${kacis(x.a)}) → ${trIsaretli(x)}` };
    },
    okunus(x, T) {
      return { soru: `<span class="soru-kelime">${isaretli(x)}</span>Bu kelimede <b>${kacis(x.d)}</b> nasıl okunur?`,
        secenekler: sik(x.tr, T.map((y) => y.tr)), aciklama: `${isaretli(x)} → ${trIsaretli(x)}` };
    },
    kelime(x, T) {
      const yanlis = T.filter((y) => y.wtr !== x.wtr).map((y) => y.w);
      return { soru: `<span class="soru-kelime tr">${kacis(x.wtr)}</span>Bu hangi kelimenin okunuşu?`,
        secenekler: sik(x.w, yanlis), aciklama: `${isaretli(x)} → ${trIsaretli(x)}${x.a ? ' (' + kacis(x.a) + ')' : ''}` };
    },
    // Okunmayan harf: şıklarda kelimenin okunan harfleri; okunmayan başka harf şık olmaz
    okunmaz(x) {
      if (x.s < 0) return null;
      const hedef = x.w[x.k + x.s];
      const sessizMi = (c) => [...x.w].some((h, i) => h === c && x.ss.includes(i));
      if ([...x.w].some((c, i) => c === hedef && !x.ss.includes(i))) return null;
      const yanlis = [...x.w].filter((c) => !sessizMi(c));
      if (new Set(yanlis).size < 2) return null;
      return { soru: `<span class="soru-kelime">${kacis(x.w)}</span>Bu kelimede <b>hangi harf okunmaz?</b>`,
        secenekler: sik(hedef, yanlis), aciklama: `${kacis(x.w)} → ${trIsaretli(x)}: ${kacis(hedef)} yazılır ama okunmaz.` };
    },
    // Farklı olanı bul: aynı sesi veren 3 kelime + farklı sesli 1 kelime
    farkli(x, T) {
      const grup = karistir(T.filter((y) => y.ses === x.ses && y.w !== x.w));
      if (grup.length < 2) return null;
      const ayni = [x, grup[0], grup[1]];
      const fark = rastgele(T.filter((y) => y.ses !== x.ses && !ayni.some((a) => a.w === y.w)));
      const l = karistir([...ayni, fark]);
      return { w: fark.w, soru: 'Hangisinde <b>turuncu kısım farklı</b> okunur?', kelimeSik: true,
        secenekler: l.map((y) => ({ m: isaretli(y), d: y === fark, w: y.w, ses: y.ses })),
        aciklama: `${ayni.map(isaretli).join(', ')}: "${kacis(x.tr.replace('kısa ', ''))}" sesi · ${isaretli(fark)}: "${kacis(fark.tr)}"` };
    },
    // Aynı mı farklı mı: aynı ikilinin farklı sesi (Hayır) ya da farklı ikililerin aynı sesi (Evet)
    ayni(x, T) {
      const farkli = T.filter((y) => y.d === x.d && y.ses !== x.ses);
      const benzer = T.filter((y) => y.d !== x.d && y.ses === x.ses);
      const evet = benzer.length && (!farkli.length || Math.random() < 0.5);
      const y = rastgele(evet ? benzer : farkli);
      if (!y) return null;
      return { soru: `<span class="soru-kelime kucuk">${isaretli(x)} · ${isaretli(y)}</span>Turuncu kısımlar <b>aynı mı</b> okunur?`,
        secenekler: [{ m: 'Evet, aynı', d: !!evet }, { m: 'Hayır, farklı', d: !evet }],
        aciklama: `${isaretli(x)} → ${trIsaretli(x)} · ${isaretli(y)} → ${trIsaretli(y)}` };
    },
  };
  const IKILI = {
    ad: '2 Harfli Heceler', geri: 'ikili',
    ogeler: () => (window.IKILILER || []).flatMap(([, l]) => l).map((x) => ({ ...x, id: x.d + '|' + x.ses })),
    soru(ana, T) {
      // Eksik ikili ve okunmaz soruları ana örneği (anlamı ve okunmayan harf bilgisi olan) kullanır;
      // diğerleri o sesin 10 örnek kelimesinden birini rastgele seçer
      const tur = rastgele(Object.keys(TURLER));
      let x = ana;
      if (!['eksik', 'okunmaz'].includes(tur) && ana.ornek && ana.ornek.length > 1) {
        const [w, k, wtr, wk, wn] = rastgele(ana.ornek);
        x = { ...ana, w, k, wtr, wk, wn, a: w === ana.w ? ana.a : '' };
      }
      const q = TURLER[tur](x, T);
      return q && { id: ana.id, w: x.w, ...q };
    },
    tekrar: (x) => [x.d, isaretli(x), trIsaretli(x)],
  };

  // ---------- 4. Okuma kuralları: her kuralın her bölümü bir öğe ----------
  // Vurgusuz ünlü sorusunda yanlış şıklar: o harfin vurgulu okunuşları
  const VURGULU = { A: ['ä', 'ey', 'a'], E: ['e', 'i'], I: ['ė', 'ay'], O: ['a', 'ou', 'o'], U: ['a', 'yu', 'u'] };
  const KURAL_SIRASI = ['sessize', 'yumusak', 'rli', 'y', 'ed-s', 'vurgusuz', 't'];
  const KURAL_ADI = { sessize: 'Sessiz E' };
  const KURALLAR = {
    ad: 'Okuma Kuralları', geri: 'kurallar',
    ogeler() {
      const out = [];
      const se = window.SESSIZ_E;
      if (se) {
        se.bolum.forEach((b, i) => out.push({ id: 'sessize:' + i, kural: 'sessize', baslik: b.u + ' + E', tip: 'sessize', b }));
        out.push({ id: 'sessize:ist', kural: 'sessize', baslik: 'Kurala uymayanlar', tip: 'sessize-ist', k: se.istisna });
      }
      const K = window.KURALLAR || {};
      for (const kid of KURAL_SIRASI) {
        const k = K[kid];
        if (!k) continue;
        KURAL_ADI[kid] = k.ad;
        const tum = k.bolumler.concat(k.istisna ? [{ ...k.istisna, ist: true }] : []);
        const havuz = tum.flatMap((b) => b.k.map((x) => okunusYaz((x[2].find((q) => q[2]) || [, ''])[1])));
        tum.forEach((b, i) => out.push({ id: kid + ':' + (b.ist ? 'ist' : i), kural: kid, baslik: b.bas, tip: 'kural', k: b.k, havuz }));
      }
      return out;
    },
    soru(x) {
      if (x.tip === 'sessize') {
        // E'li ya da E'siz kelimeyi göster, okunuşunu sor (2 şık: kısa ünlü / harfin adı)
        const [a, c] = rastgele(x.b.cift);
        const [g, diger] = Math.random() < 0.5 ? [c, a] : [a, c];
        return { id: x.id, w: g[0], soru: `<span class="soru-kelime">${pIsaretli(g[2])}</span>Bu kelime nasıl okunur?`,
          secenekler: sik(g[1], [diger[1]]), aciklama: `${pIsaretli(a[2])} → ${kacis(a[1])} · ${pIsaretli(c[2])} → ${kacis(c[1])}: sonda E varsa ${kacis(x.b.u)} "${kacis(x.b.tr)}" okunur.` };
      }
      if (x.tip === 'sessize-ist') {
        const g = rastgele(x.k);
        return { id: x.id, w: g[0], soru: `<span class="soru-kelime">${pIsaretli(g[2])}</span>Bu kelime Sessiz E kuralına <b>uyar mı?</b>`,
          secenekler: [{ m: 'Evet, uyar', d: false }, { m: 'Hayır, uymaz', d: true }],
          aciklama: `${pIsaretli(g[2])} → ${kacis(g[1])}: E var ama ünlü harfin adıyla okunmaz. Bu kelimeyi ezberle.` };
      }
      const [w, wtr, p] = rastgele(x.k);
      const isa = p.find((q) => q[2]);
      const dogru = okunusYaz(isa[1]);
      let havuz = x.havuz;
      if (x.kural === 'vurgusuz') havuz = VURGULU[isa[0]] || ['a', 'e', 'i'];
      return { id: x.id, w, soru: `<span class="soru-kelime">${pIsaretli(p)}</span>Turuncu kısım <b>${kacis(isa[0])}</b> burada nasıl okunur?`,
        secenekler: sik(dogru, havuz), aciklama: `${pIsaretli(p)} → ${pOkunus(p)} · ${kacis(KURAL_ADI[x.kural])}: ${kacis(x.baslik)}` };
    },
    tekrar: (x) => [kacis(KURAL_ADI[x.kural] || ''), kacis(x.baslik)],
  };

  const BOLUMLER = { alfabe: ALFABE, sesler: SESLER, ikili: IKILI, kurallar: KURALLAR };

  // ---------- Ustalık ----------
  function yuzde(bolum, filtre) {
    const B = BOLUMLER[bolum];
    if (!B) return 0;
    let l = B.ogeler();
    if (filtre) l = l.filter(filtre);
    if (!l.length) return 0;
    const s = bk(bolum).seviye;
    const dolu = l.reduce((t, x) => t + Math.min(TAM, s[x.id] || 0), 0);
    return Math.floor((dolu / (l.length * TAM)) * 100);
  }
  const kuralYuzde = (kid) => yuzde('kurallar', (x) => x.kural === kid);
  function sifirla(bolum) { kayit[bolum] = { seviye: {}, hata: {}, enIyi: 0 }; kaydet(); }

  // Öncelik: yanlış yapılan → hiç sorulmamış → bir kez doğru → (hepsi öğrenildiyse) karışık
  function ogeSec(bolum, T) {
    const s = bk(bolum).seviye, h = bk(bolum).hata;
    const puan = (x) => {
      const sv = s[x.id];
      if (sv === undefined) return 2;
      if (sv === 0) return h[x.id] ? 1 : 2;
      if (sv === 1) return 3;
      return 4;
    };
    return karistir(T).sort((a, b) => puan(a) - puan(b));
  }

  function sorulariHazirla(bolum) {
    const B = BOLUMLER[bolum];
    const T = B.ogeler();
    const sira = ogeSec(bolum, T);
    const out = [];
    for (let i = 0, deneme = 0; out.length < Math.min(SORU_SAYISI, T.length) && deneme < 400; deneme++) {
      const x = sira[i % sira.length];
      const q = B.soru(x, T);
      if (q && q.secenekler.length >= 2 && q.secenekler.filter((o) => o.d).length === 1 && !out.some((y) => y.id === q.id)) {
        q.oge = x; out.push(q); i++;
      } else if (deneme % 3 === 2) i++; // aynı öğe 3 denemede soru üretemezse sıradakine geç
    }
    return out;
  }

  // ---------- Oyun ----------
  let oyun = null;
  const ekran = () => document.getElementById('ekran');
  const soyle = (w) => window.Ses.soyle(String(w).toLowerCase(), 0.8);
  const cal = (q) => (q.cal ? q.cal() : q.w && soyle(q.w));

  function baslat(bolum = 'ikili') {
    if (!BOLUMLER[bolum]) bolum = 'ikili';
    oyun = { bolum, onceki: yuzde(bolum), sorular: sorulariHazirla(bolum), no: 0, can: CAN, puan: 0, seri: 0, dogru: 0, yanlislar: [], cevaplandi: false, sifirSor: false };
    ciz();
  }

  function ust() {
    const o = oyun;
    return `<div class="ust">
        <button class="geri" id="geri" aria-label="Geri">←</button>
        <h1 class="baslik orta">Kendini Sına<small>${kacis(BOLUMLER[o.bolum].ad)}</small></h1>
      </div>
      <div class="oyun-bilgi">
        <span class="canlar" aria-label="${o.can} can">${'❤️'.repeat(o.can)}${'🤍'.repeat(CAN - o.can)}</span>
        <span class="seri">${o.seri >= 3 ? '🔥 ' + o.seri + ' seri' : ''}</span>
        <span class="puan">${o.puan} puan</span>
      </div>
      <div class="oyun-cubuk"><span style="width:${Math.round((o.no / o.sorular.length) * 100)}%"></span></div>`;
  }

  function soruCiz() {
    const o = oyun, q = o.sorular[o.no];
    return `${ust()}
      <div class="soru-no">Soru ${o.no + 1} / ${o.sorular.length}</div>
      ${q.dinle ? '<button class="dinle-buyuk" id="dinleTekrar" aria-label="Tekrar dinle">🔊<small>Tekrar dinle</small></button>' : ''}
      <div class="soru">${q.soru}</div>
      <div class="secenekler${q.secenekler.length === 2 ? ' iki' : ''}${q.kelimeSik ? ' kelime' : ''}${q.buyukSik ? ' buyuk' : ''}">
        ${q.secenekler.map((s, i) => `<button class="secenek" data-sec="${i}">${s.m.includes('<') ? s.m : kacis(s.m)}</button>`).join('')}
      </div>
      <div class="geri-bildirim" id="gb" hidden></div>`;
  }

  function sonucCiz() {
    const o = oyun, B = BOLUMLER[o.bolum], kb = bk(o.bolum);
    const yildiz = o.can === 0 ? (o.dogru >= 5 ? 1 : 0) : o.dogru >= 9 ? 3 : o.dogru >= 7 ? 2 : o.dogru >= 5 ? 1 : 0;
    const rekor = o.puan > (kb.enIyi || 0);
    if (rekor) { kb.enIyi = o.puan; kaydet(); }
    const y = yuzde(o.bolum);
    const fark = y - o.onceki;
    const yanlis = [...new Map(o.yanlislar.map((q) => [q.id, q])).values()];
    return `${ust()}
      <div class="sonuc">
        <div class="yildizlar">${'⭐'.repeat(yildiz)}${'☆'.repeat(3 - yildiz)}</div>
        <b>${o.can === 0 ? 'Canların bitti!' : yildiz === 3 ? 'Harika!' : yildiz === 2 ? 'Çok iyi!' : 'Devam et, gelişiyorsun!'}</b>
        <p>${o.dogru} / ${o.sorular.length} doğru · <b>${o.puan} puan</b>${rekor ? ' · 🏆 Yeni rekor!' : ` · En iyi: ${kb.enIyi || 0}`}</p>
      </div>
      <div class="ustalik-kutu${y >= 100 ? ' tam' : ''}">
        <span>${kacis(B.ad)} ustalığı</span>
        <b>%${y}</b>${fark ? `<small class="${fark > 0 ? 'art' : 'azal'}">${fark > 0 ? '▲' : '▼'} ${Math.abs(fark)}</small>` : ''}
        <div class="ilerleme"><i style="width:${y}%"></i></div>
        <p>${y >= 100 ? '✓ Tamamlandı! Tekrar oynayabilirsin; yanlış yaparsan o kısım yeniden çalışılır.' : 'Her şey 2 kez üst üste doğru bilinince %100 olur.'}</p>
      </div>
      ${yanlis.length ? `<h2 class="bolum">Tekrar et</h2><p class="bolum-alt">Dokun ve dinle; bunlar sonraki testte önce gelecek.</p>
        <div class="tekrar-liste">${yanlis.map((q) => { const [a, b, c] = B.tekrar(q.oge); return `<button class="tekrar-oge" data-cal="${o.sorular.indexOf(q)}"><b>${a}</b><span>${b}</span>${c ? `<small>${c}</small>` : ''}</button>`; }).join('')}</div>` : ''}
      <button class="buyuk-buton" id="tekrarOyna">🔄 Tekrar oyna</button>
      <div class="sifirla-alan">${o.sifirSor ? `
        <div class="sifirla-onay">
          <b>Emin misin?</b>
          <p>${kacis(B.ad)} ilerlemen (%${y}) silinecek ve %0'dan başlayacaksın. Diğer bölümler etkilenmez.</p>
          <div><button class="btn-ince tehlike" id="sifirEvet">Evet, sıfırla</button><button class="btn-ince" id="sifirHayir">Vazgeç</button></div>
        </div>` : `<button class="btn-ince sifirla" id="sifirla">Bölümü sıfırla</button>`}</div>`;
  }

  function ciz() {
    const e = ekran();
    const bitti = oyun.no >= oyun.sorular.length || oyun.can === 0;
    e.innerHTML = bitti ? sonucCiz() : soruCiz();
    if (!oyun.sifirSor) e.scrollTop = 0;
    const geri = document.getElementById('geri');
    if (geri) geri.onclick = () => { if (history.length > 1) history.back(); else location.hash = BOLUMLER[oyun.bolum].geri; };
    if (bitti) {
      const t = document.getElementById('tekrarOyna');
      if (!oyun.efektCalindi) { window.Ses.efekt(oyun.can === 0 ? 'bitti' : 'bitis'); oyun.efektCalindi = true; }
      t.onclick = () => baslat(oyun.bolum);
      e.querySelectorAll('[data-cal]').forEach((b) => { b.onclick = () => cal(oyun.sorular[+b.dataset.cal]); });
      const s = document.getElementById('sifirla');
      if (s) s.onclick = () => { oyun.sifirSor = true; ciz(); document.querySelector('.sifirla-onay').scrollIntoView({ block: 'nearest' }); };
      const ev = document.getElementById('sifirEvet');
      if (ev) ev.onclick = () => { sifirla(oyun.bolum); oyun.onceki = 0; oyun.sifirSor = false; ciz(); window.Ses.bilgi('Bölüm sıfırlandı.'); };
      const ha = document.getElementById('sifirHayir');
      if (ha) ha.onclick = () => { oyun.sifirSor = false; ciz(); };
      return;
    }
    const q = oyun.sorular[oyun.no];
    const d = document.getElementById('dinleTekrar');
    if (d) { d.onclick = () => cal(q); setTimeout(() => cal(q), 300); }
    e.querySelectorAll('[data-sec]').forEach((b) => { b.onclick = () => cevapla(+b.dataset.sec); });
  }

  function cevapla(i) {
    const o = oyun, q = o.sorular[o.no];
    if (o.cevaplandi) return;
    o.cevaplandi = true;
    const s = q.secenekler[i];
    const kb = bk(o.bolum);
    const butonlar = [...ekran().querySelectorAll('[data-sec]')];
    butonlar.forEach((b, j) => { b.disabled = true; if (q.secenekler[j].d) b.classList.add('dogru'); });
    if (s.d) {
      o.dogru++; o.seri++;
      o.puan += 10 + (o.seri >= 3 ? 5 : 0);
      kb.seviye[q.id] = Math.min(TAM, (kb.seviye[q.id] || 0) + 1);
      if (kb.seviye[q.id] >= TAM) delete kb.hata[q.id];
      window.Ses.efekt('dogru');
      setTimeout(() => cal(q), 450);
    } else {
      butonlar[i].classList.add('yanlis');
      o.seri = 0; o.can--;
      o.yanlislar.push(q);
      kb.seviye[q.id] = 0;
      kb.hata[q.id] = (kb.hata[q.id] || 0) + 1;
      window.Ses.efekt('yanlis');
      const dw = q.secenekler.find((x) => x.d).w;
      setTimeout(() => (dw ? soyle(dw) : cal(q)), 350);
    }
    kaydet();
    const gb = document.getElementById('gb');
    gb.hidden = false;
    gb.className = 'geri-bildirim ' + (s.d ? 'iyi' : 'kotu');
    gb.innerHTML = `<b>${s.d ? (o.seri >= 3 ? '🔥 Doğru! ' + o.seri + ' seri' : '✅ Doğru!') : '❌ Yanlış'}</b>
      <p>${q.aciklama}</p>
      <button class="buyuk-buton" id="sonraki">${o.can === 0 || o.no + 1 >= o.sorular.length ? 'Sonucu gör' : 'Devam ➜'}</button>`;
    document.getElementById('sonraki').onclick = () => { o.no++; o.cevaplandi = false; ciz(); };
    const e = ekran();
    e.querySelector('.canlar').textContent = '❤️'.repeat(o.can) + '🤍'.repeat(CAN - o.can);
    e.querySelector('.seri').textContent = o.seri >= 3 ? '🔥 ' + o.seri + ' seri' : '';
    e.querySelector('.puan').textContent = o.puan + ' puan';
    gb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // _sorular, _oyun, _bolumler: testler için
  window.Sinav = { baslat, yuzde, kuralYuzde, sifirla, _sorular: sorulariHazirla, _oyun: () => oyun, _bolumler: BOLUMLER };
})();
