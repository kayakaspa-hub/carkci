// İngilizce Telaffuz — "Kendini Sına" oyunu (2 harfli hecelerin okunuşu).
// 10 soru, 3 can, seri bonusu. Sorular yalnızca js/ikililer.js'teki doğrulanmış veriden üretilir ve her sorunun
// tek bir doğru cevabı olur. En yüksek puan ve yanlış yapılan ikililer yalnızca bu telefonda saklanır.
(() => {
  'use strict';
  const ANAHTAR = 'ingtel-sinav-ikili';
  const SORU_SAYISI = 10, CAN = 3;
  const kacis = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const karistir = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const rastgele = (a) => a[Math.floor(Math.random() * a.length)];

  let kayit;
  try { kayit = JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (e) { kayit = {}; }
  if (!kayit.hata || typeof kayit.hata !== 'object') kayit.hata = {};
  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch (e) {} };

  const TUM = () => (window.IKILILER || []).flatMap(([, l]) => l);
  const isaretli = (x) => kacis(x.w.slice(0, x.k)) + '<em>' + kacis(x.w.slice(x.k, x.k + x.d.length)) + '</em>' + kacis(x.w.slice(x.k + x.d.length));
  const trIsaretli = (x) => kacis(x.wtr.slice(0, x.wk)) + '<em>' + kacis(x.wtr.slice(x.wk, x.wk + x.wn)) + '</em>' + kacis(x.wtr.slice(x.wk + x.wn));
  const sik = (dogru, yanlislar, n = 3) => karistir([{ m: dogru, d: true }, ...karistir([...new Set(yanlislar)].filter((y) => y !== dogru)).slice(0, n).map((m) => ({ m, d: false }))]);

  // ---------- Soru türleri: her biri soru nesnesi ya da (uygun değilse) null döndürür ----------
  const TURLER = {
    // 1. Kelime okunur, hangi ikili duyulduğu sorulur. Aynı sesi veren ikililer şık olmaz (dinleyerek ayırt edilemez).
    dinle(x, T) {
      const ayniSes = new Set(T.filter((y) => y.ses === x.ses).map((y) => y.d));
      const yanlis = [...new Set(T.map((y) => y.d))].filter((d) => !x.w.includes(d) && !ayniSes.has(d) && !T.some((y) => y.d === d && y.ses === x.ses));
      return { tur: 'dinle', x, dinle: true, soru: 'Kelimeyi dinle. <b>Hangi ikiliyi duydun?</b>', secenekler: sik(x.d, yanlis),
        aciklama: `${isaretli(x)} → ${trIsaretli(x)}: <b>${kacis(x.d)}</b> burada "${kacis(x.tr)}" okunur.` };
    },
    // 2. Kelimede ikilinin yeri boş; yerine konunca gerçek kelime oluşturan ikililer şık olmaz (veri üretiminde sözlükle bulundu)
    eksik(x) {
      if (!x.eks || x.eks.length < 3) return null;
      const bos = kacis(x.w.slice(0, x.k)) + '<span class="bosluk">__</span>' + kacis(x.w.slice(x.k + x.d.length));
      return { tur: 'eksik', x, soru: `<span class="soru-kelime">${bos}</span><small>(${kacis(x.a)})</small>Boşluğa hangi ikili gelir?`,
        secenekler: sik(x.d, x.eks), aciklama: `${isaretli(x)} (${kacis(x.a)}) → ${trIsaretli(x)}` };
    },
    // 3. Örnek kelimede ikilinin okunuşu
    okunus(x, T) {
      return { tur: 'okunus', x, soru: `<span class="soru-kelime">${isaretli(x)}</span>Bu kelimede <b>${kacis(x.d)}</b> nasıl okunur?`,
        secenekler: sik(x.tr, T.map((y) => y.tr)), aciklama: `${isaretli(x)} → ${trIsaretli(x)}` };
    },
    // 4. Türkçe okunuştan kelimeyi bul
    kelime(x, T) {
      const yanlis = T.filter((y) => y.wtr !== x.wtr).map((y) => y.w);
      return { tur: 'kelime', x, soru: `<span class="soru-kelime tr">${kacis(x.wtr)}</span>Bu hangi kelimenin okunuşu?`,
        secenekler: sik(x.w, yanlis), aciklama: `${isaretli(x)} → ${trIsaretli(x)}${x.a ? ' (' + kacis(x.a) + ')' : ''}` };
    },
    // 5. Okunmayan harf: şıklarda kelimenin okunan harfleri; okunmayan başka harf şık olmaz
    okunmaz(x) {
      if (x.s < 0) return null;
      const hedef = x.w[x.k + x.s];
      const sessizMi = (c) => [...x.w].some((h, i) => h === c && x.ss.includes(i));
      // doğru harf kelimenin başka yerinde okunuyorsa soru belirsiz olur; okunmayan başka harfler de şık olmaz
      if ([...x.w].some((c, i) => c === hedef && !x.ss.includes(i))) return null;
      const yanlis = [...x.w].filter((c) => !sessizMi(c));
      if (new Set(yanlis).size < 2) return null;
      return { tur: 'okunmaz', x, soru: `<span class="soru-kelime">${kacis(x.w)}</span>Bu kelimede <b>hangi harf okunmaz?</b>`,
        secenekler: sik(hedef, yanlis), aciklama: `${kacis(x.w)} → ${trIsaretli(x)}: ${kacis(hedef)} yazılır ama okunmaz.` };
    },
    // 6. Farklı olanı bul: aynı sesi veren 3 kelime + farklı sesli 1 kelime (turuncu kısımlar karşılaştırılır)
    farkli(x, T) {
      const grup = karistir(T.filter((y) => y.ses === x.ses && y.w !== x.w));
      if (grup.length < 2) return null;
      const ayni = [x, grup[0], grup[1]];
      const fark = rastgele(T.filter((y) => y.ses !== x.ses && !ayni.some((a) => a.w === y.w)));
      const l = karistir([...ayni, fark]);
      return { tur: 'farkli', x: fark, soru: 'Hangisinde <b>turuncu kısım farklı</b> okunur?', kelimeSik: true,
        secenekler: l.map((y) => ({ m: isaretli(y), d: y === fark, w: y.w, ses: y.ses })),
        aciklama: `${ayni.map(isaretli).join(', ')}: "${kacis(x.tr.replace('kısa ', ''))}" sesi · ${isaretli(fark)}: "${kacis(fark.tr)}"` };
    },
    // 7. Aynı mı farklı mı: aynı ikilinin farklı sesi (Hayır) ya da farklı ikililerin aynı sesi (Evet)
    ayni(x, T) {
      const farkli = T.filter((y) => y.d === x.d && y.ses !== x.ses);
      const benzer = T.filter((y) => y.d !== x.d && y.ses === x.ses);
      const evet = benzer.length && (!farkli.length || Math.random() < 0.5);
      const y = rastgele(evet ? benzer : farkli);
      if (!y) return null;
      return { tur: 'ayni', x, soru: `<span class="soru-kelime kucuk">${isaretli(x)} · ${isaretli(y)}</span>Turuncu kısımlar <b>aynı mı</b> okunur?`,
        secenekler: [{ m: 'Evet, aynı', d: !!evet }, { m: 'Hayır, farklı', d: !evet }],
        aciklama: `${isaretli(x)} → ${trIsaretli(x)} · ${isaretli(y)} → ${trIsaretli(y)}`, ikinci: y };
    },
  };

  // Yanlış yapılan ikililer daha sık gelir
  function agirlikliSec(havuz, kullanilan) {
    const aday = havuz.filter((x) => !kullanilan.has(x.w));  // her ses bir oyunda en fazla bir kez
    const l = aday.length ? aday : havuz;
    const top = l.reduce((t, x) => t + 1 + 2 * (kayit.hata[x.d] || 0), 0);
    let r = Math.random() * top;
    for (const x of l) { r -= 1 + 2 * (kayit.hata[x.d] || 0); if (r <= 0) return x; }
    return l[l.length - 1];
  }

  function sorulariHazirla() {
    const T = TUM();
    const kolay = T.filter((x) => x.c === 1);
    const kullanilan = new Set();
    const out = [];
    let son = '';
    for (let n = 0, deneme = 0; out.length < SORU_SAYISI && deneme < 500; deneme++) {
      const ana = agirlikliSec(out.length < 4 ? kolay : T, kullanilan);
      const turAdi = rastgele(Object.keys(TURLER).filter((t) => t !== son));
      // Eksik ikili ve okunmaz soruları ana örnek kelimeyi (anlamı ve okunmayan harf bilgisi olan) kullanır;
      // diğer sorular o sesin 10 örnek kelimesinden birini rastgele seçer
      let x = ana;
      if (!['eksik', 'okunmaz'].includes(turAdi) && ana.ornek && ana.ornek.length > 1) {
        const [w, k, wtr, wk, wn] = rastgele(ana.ornek);
        x = { ...ana, w, k, wtr, wk, wn, a: w === ana.w ? ana.a : '' };
      }
      const q = TURLER[turAdi](x, T);
      if (!q || q.secenekler.length < 2 || q.secenekler.filter((o) => o.d).length !== 1) continue;
      kullanilan.add(ana.w); son = turAdi; n++;
      out.push(q);
    }
    return out;
  }

  // ---------- Oyun durumu ve çizim ----------
  let oyun = null;
  const ekran = () => document.getElementById('ekran');
  const soyle = (w) => window.Ses.soyle(w.toLowerCase(), 0.8);

  function baslat() {
    oyun = { sorular: sorulariHazirla(), no: 0, can: CAN, puan: 0, seri: 0, dogru: 0, yanlislar: [], cevaplandi: false };
    ciz();
  }

  function ust() {
    const o = oyun;
    return `<div class="ust">
        <button class="geri" id="geri" aria-label="Geri">←</button>
        <h1 class="baslik orta">Kendini Sına</h1>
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
      ${q.dinle ? '<button class="dinle-buyuk" id="dinleTekrar" aria-label="Kelimeyi tekrar dinle">🔊<small>Tekrar dinle</small></button>' : ''}
      <div class="soru">${q.soru}</div>
      <div class="secenekler${q.secenekler.length === 2 ? ' iki' : ''}${q.kelimeSik ? ' kelime' : ''}">
        ${q.secenekler.map((s, i) => `<button class="secenek" data-sec="${i}">${s.m.includes('<') ? s.m : kacis(s.m)}</button>`).join('')}
      </div>
      <div class="geri-bildirim" id="gb" hidden></div>`;
  }

  function sonucCiz() {
    const o = oyun;
    const yildiz = o.can === 0 ? (o.dogru >= 5 ? 1 : 0) : o.dogru >= 9 ? 3 : o.dogru >= 7 ? 2 : o.dogru >= 5 ? 1 : 0;
    const rekor = o.puan > (kayit.enIyi || 0);
    if (rekor) { kayit.enIyi = o.puan; kaydet(); }
    const yanlis = [...new Map(o.yanlislar.map((x) => [x.w, x])).values()];
    return `${ust()}
      <div class="sonuc">
        <div class="yildizlar">${'⭐'.repeat(yildiz)}${'☆'.repeat(3 - yildiz)}</div>
        <b>${o.can === 0 ? 'Canların bitti!' : yildiz === 3 ? 'Harika!' : yildiz === 2 ? 'Çok iyi!' : 'Devam et, gelişiyorsun!'}</b>
        <p>${o.dogru} / ${o.sorular.length} doğru · <b>${o.puan} puan</b>${rekor ? ' · 🏆 Yeni rekor!' : ` · En iyi: ${kayit.enIyi || 0}`}</p>
      </div>
      ${yanlis.length ? `<h2 class="bolum">Tekrar et</h2><p class="bolum-alt">Dokun ve dinle; bunlar sonraki oyunda daha sık gelecek.</p>
        <div class="tekrar-liste">${yanlis.map((x) => `<button class="tekrar-oge" data-dinle="${kacis(x.w)}"><b>${kacis(x.d)}</b><span>${isaretli(x)}</span><small>${trIsaretli(x)}</small></button>`).join('')}</div>` : ''}
      <button class="buyuk-buton" id="tekrarOyna">🔄 Tekrar oyna</button>`;
  }

  function ciz() {
    const e = ekran();
    e.innerHTML = oyun.no >= oyun.sorular.length || oyun.can === 0 ? sonucCiz() : soruCiz();
    e.scrollTop = 0;
    const geri = document.getElementById('geri');
    if (geri) geri.onclick = () => { if (history.length > 1) history.back(); else location.hash = 'ikili'; };
    const t = document.getElementById('tekrarOyna');
    if (t) { window.Ses.efekt(oyun.can === 0 ? 'bitti' : 'bitis'); t.onclick = baslat; }
    e.querySelectorAll('[data-dinle]').forEach((b) => { b.onclick = () => soyle(b.dataset.dinle); });
    const q = oyun.sorular[oyun.no];
    if (!q || oyun.can === 0) return;
    const d = document.getElementById('dinleTekrar');
    if (d) { d.onclick = () => soyle(q.x.w); setTimeout(() => soyle(q.x.w), 300); }
    e.querySelectorAll('[data-sec]').forEach((b) => { b.onclick = () => cevapla(+b.dataset.sec); });
  }

  function cevapla(i) {
    const o = oyun, q = o.sorular[o.no];
    if (o.cevaplandi) return;
    o.cevaplandi = true;
    const s = q.secenekler[i];
    const butonlar = [...ekran().querySelectorAll('[data-sec]')];
    butonlar.forEach((b, j) => { b.disabled = true; if (q.secenekler[j].d) b.classList.add('dogru'); });
    if (s.d) {
      o.dogru++; o.seri++;
      const bonus = o.seri >= 3 ? 5 : 0;
      o.puan += 10 + bonus;
      if (kayit.hata[q.x.d]) { kayit.hata[q.x.d] = Math.max(0, kayit.hata[q.x.d] - 1); kaydet(); }
      window.Ses.efekt('dogru');
      setTimeout(() => soyle(q.x.w), 450);
    } else {
      butonlar[i].classList.add('yanlis');
      o.seri = 0; o.can--;
      o.yanlislar.push(q.x);
      kayit.hata[q.x.d] = (kayit.hata[q.x.d] || 0) + 1; kaydet();
      window.Ses.efekt('yanlis');
      setTimeout(() => soyle((q.secenekler.find((x) => x.d).w) || q.x.w), 350);
    }
    const gb = document.getElementById('gb');
    gb.hidden = false;
    gb.className = 'geri-bildirim ' + (s.d ? 'iyi' : 'kotu');
    gb.innerHTML = `<b>${s.d ? (o.seri >= 3 ? '🔥 Doğru! ' + o.seri + ' seri' : '✅ Doğru!') : '❌ Yanlış'}</b>
      <p>${q.aciklama}</p>
      <button class="buyuk-buton" id="sonraki">${o.can === 0 ? 'Sonucu gör' : o.no + 1 >= o.sorular.length ? 'Sonucu gör' : 'Devam ➜'}</button>`;
    document.getElementById('sonraki').onclick = () => { o.no++; o.cevaplandi = false; ciz(); };
    // can, seri ve puan göstergesi güncellenir
    const e = ekran();
    e.querySelector('.canlar').textContent = '❤️'.repeat(o.can) + '🤍'.repeat(CAN - o.can);
    e.querySelector('.seri').textContent = o.seri >= 3 ? '🔥 ' + o.seri + ' seri' : '';
    e.querySelector('.puan').textContent = o.puan + ' puan';
    gb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  window.Sinav = { baslat, _sorular: sorulariHazirla, _oyun: () => oyun }; // _sorular, _oyun: testler için
})();
