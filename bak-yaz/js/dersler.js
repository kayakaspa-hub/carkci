// İngilizce Telaffuz — ders motoru. Şimdilik Seviye 1 (İngilizce alfabesi): 5 harf dersi + 1 tekrar/sınav dersi.
// Akış: giriş → her harf için harf ekranı → mini sınav (yanlışlar sonda bir kez daha sorulur) → sonuç.
// Dersi geçmek için mini sınavda ilk denemede en az %80 doğru gerekir; geçilmeden sonraki ders açılmaz.
// Dışarıya açılan: Dersler.liste(), Dersler.durum(id), Dersler.siradaki(), Dersler.ac(id, kapaninca)
(() => {
  'use strict';
  const { $, kacis, karistir, bilgi } = window.Ortak;
  const Ses = window.Ses;
  const IL = window.Ilerleme;
  const A = window.ALFABE;
  const HARFLER = Object.keys(A.harfler);
  const BARAJ = 80;

  const e = {
    perde: $('dersEkrani'), geri: $('dersGeri'), baslik: $('dersBaslik'), etiket: $('dersEtiket'), govde: $('dersGovde'),
    noktalar: $('dersNoktalar'), onceki: $('dersOnceki'), ileri: $('dersIleri'),
  };

  // ---------- Ders listesi ve kilit durumu ----------
  const liste = () => A.dersler.map((d, i) => ({ ...d, seviye: 1, no: i + 1, toplam: A.dersler.length }));
  function durum(id) {
    const l = liste();
    const i = l.findIndex((d) => d.id === id);
    if (IL.dersTamam(id)) return 'tamam';
    if (i === 0 || IL.dersTamam(l[i - 1].id)) return 'acik';
    return 'kilitli';
  }
  const siradaki = () => liste().find((d) => durum(d.id) === 'acik') || null;

  // ---------- Ses ----------
  const aksan = () => IL.veri.ayar.aksan;
  let ukUyarildi = false;
  function konus(metin, hiz = 0.9, bitti) {
    if (aksan() === 'uk' && !Ses.ingilizSesVar() && !ukUyarildi) { ukUyarildi = true; bilgi('Bu telefonda İngiliz İngilizcesi sesi yok; Amerikan sesiyle çalınıyor.'); }
    Ses.cal(metin, 'en', hiz, aksan(), bitti);
  }
  // Harfin adını okutur. "A." gibi noktalı yazılınca sesler harfi adıyla okur.
  const harfAdiniSoyle = (L, hiz) => konus(L + '.', hiz);

  // ---------- Ders durumu ----------
  let ders = null, adimlar = [], adim = 0, kapaninca = null;
  let sorular = [], soruNo = 0, ilkSonuc = [], tekrarKuyrugu = [], cevaplandi = false;

  function ac(id, kapanincaFn) {
    const d = liste().find((x) => x.id === id);
    if (!d || durum(id) === 'kilitli') return false;
    ders = d; kapaninca = kapanincaFn || null;
    adimlar = [{ tur: 'giris' }];
    if (d.tekrar) adimlar.push({ tur: 'tablo' });
    else d.harfler.forEach((L) => adimlar.push({ tur: 'harf', L }));
    adimlar.push({ tur: 'sinav' }, { tur: 'sonuc' });
    adim = 0;
    e.baslik.textContent = 'Seviye 1 · Ders ' + d.no + ' / ' + d.toplam;
    e.etiket.textContent = 'Alfabe';
    e.perde.hidden = false;
    window.Katman.ac(kapatIc);
    goster();
    return true;
  }
  function kapatIc() {
    if (e.perde.hidden) return;
    Ses.kes(); clearTimeout(soyleZaman);
    e.perde.hidden = true;
    if (kapaninca) { const f = kapaninca; kapaninca = null; f(); }
  }
  e.geri.onclick = () => { kapatIc(); window.Katman.kapandi(); };
  e.onceki.onclick = () => { if (adim > 0 && adimlar[adim].tur !== 'sonuc') { adim--; goster(); } };
  e.ileri.onclick = () => ileri();

  function ileri() {
    if (adimlar[adim].tur === 'sinav') return; // sınav kendi düğmeleriyle ilerler
    if (adim < adimlar.length - 1) { adim++; goster(); }
  }

  function noktalar() {
    e.noktalar.innerHTML = adimlar.map((a, i) => '<span class="' + (i === adim ? 'simdi' : i < adim ? 'gecti' : '') + '"></span>').join('');
  }

  function goster() {
    Ses.kes(); clearTimeout(soyleZaman);
    const a = adimlar[adim];
    e.govde.scrollTop = 0;
    e.perde.scrollTop = 0;
    noktalar();
    e.onceki.hidden = adim === 0 || a.tur === 'sonuc' || a.tur === 'sinav';
    e.ileri.hidden = a.tur === 'sinav' || a.tur === 'sonuc';
    e.ileri.textContent = adimlar[adim + 1] && adimlar[adim + 1].tur === 'sinav' ? 'Mini sınava geç ➜' : 'Devam ➜';
    ({ giris: girisCiz, harf: harfCiz, tablo: tabloCiz, sinav: sinavBasla, sonuc: sonucCiz })[a.tur](a);
  }

  // ---------- Giriş ----------
  function girisCiz() {
    const d = ders;
    e.govde.innerHTML = d.tekrar ? `
      <div class="dg-ust">🔁</div>
      <h2 class="dg-baslik">${kacis(d.ad)}</h2>
      <p class="dg-yazi">26 harfin hepsini bir kez daha dinle, sonra alfabe sınavını çöz. Daha önce hata yaptığın harfler sınavda öne alınır.</p>
      <div class="dg-not">Seviye 1'i bitirmek için sınavda en az %${BARAJ} doğru gerekir.</div>` : `
      <div class="dg-harfler">${d.harfler.map((L) => '<span>' + L + '<small>' + L.toLowerCase() + '</small></span>').join('')}</div>
      <h2 class="dg-baslik">${kacis(d.ad)}</h2>
      <p class="dg-yazi">Bu derste ${d.harfler.length} harfin büyük ve küçük yazılışını, İngilizce adını ve kelimelerin içinde çıkardığı sesleri öğreneceksin.</p>
      <div class="dg-not"><b>En önemli kural:</b> Bir harfin <b>adı</b> ile kelimenin içindeki <b>sesi</b> farklıdır.
        Örneğin C harfinin adı "si" (/si/), ama CAT kelimesinde /k/ okunur.</div>
      <div class="dg-not">Sonunda kısa bir sınav var. Sonraki dersin açılması için en az %${BARAJ} doğru gerekir.</div>`;
  }

  // ---------- Harf ekranı ----------
  function aksanSecici() {
    return `<div class="aksan" role="group" aria-label="Aksan">
      <button class="${aksan() === 'us' ? 'aktif' : ''}" data-aksan="us">🇺🇸 Amerikan</button>
      <button class="${aksan() === 'uk' ? 'aktif' : ''}" data-aksan="uk">🇬🇧 İngiliz</button></div>`;
  }
  const isaretle = (o) => kacis(o.w.slice(0, o.k)) + '<em>' + kacis(o.w.slice(o.k, o.k + o.n)) + '</em>' + kacis(o.w.slice(o.k + o.n));

  function harfCiz({ L }) {
    const h = A.harfler[L];
    const adIpa = aksan() === 'uk' ? h.ad_uk : h.ad_us;
    e.govde.innerHTML = `
      <div class="hf-buyuk"><span>${L}</span><span class="kucuk">${L.toLowerCase()}</span></div>
      <div class="hf-ad">
        <span class="ipa">${adIpa}</span>
        <button class="hf-dinle" id="hfDinle" aria-label="Harfin adını dinle">🔊</button>
      </div>
      <div class="hf-ad-alt">İngilizce harf adı · yaklaşık <b>"${kacis(h.ad_tr)}"</b></div>
      ${aksanSecici()}
      ${h.aksan_notu ? '<div class="dg-not kucuk">🇺🇸🇬🇧 ' + kacis(h.aksan_notu) + '</div>' : ''}
      <div class="hf-bolum">
        <div class="hf-bolum-baslik">${L} harfinin kelimedeki ${h.sesler.length > 1 ? 'farklı sesleri' : 'sesi'}</div>
        <div class="hf-sesler">
          ${h.sesler.map((s, i) => `
            <button class="hf-ses${s.ipa === 'okunmaz' ? ' okunmaz' : ''}" data-ses="${i}">
              <span class="hs-harf">${L}</span>
              <span class="hs-ipa ipa">${s.ipa === 'okunmaz' ? '∅' : s.ipa}</span>
              <span class="hs-kelime">${isaretle(s.ornekler[0])}</span>
              <span class="hs-etiket">${kacis(s.etiket || s.ornekler[0].a)}</span>
            </button>`).join('')}
        </div>
        <div class="hf-detay" id="hfDetay">Bir sese dokun: örnek kelimeyi dinle ve sesin açıklamasını gör.</div>
      </div>
      <div class="dg-not">💡 <b>Bilmen gereken:</b> ${kacis(h.not)}</div>
      <div class="hf-dugmeler">
        <button class="btn ana" id="hfNormal">🎧 Dinle</button>
        <button class="btn mavi" id="hfYavas">🐢 Yavaş</button>
        <button class="btn yesil" id="hfSoyle">🗣️ Sen söyle</button>
      </div>
      <div class="hf-soyle" id="hfSoyleAlan"></div>`;
    $('hfDinle').onclick = () => harfAdiniSoyle(L, 0.85);
    $('hfNormal').onclick = () => harfAdiniSoyle(L, 0.9);
    $('hfYavas').onclick = () => harfAdiniSoyle(L, 0.55);
    $('hfSoyle').onclick = () => senSoyle(L);
    e.govde.querySelectorAll('[data-aksan]').forEach((b) => { b.onclick = () => { IL.veri.ayar.aksan = b.dataset.aksan; IL.kaydet(); harfCiz({ L }); }; });
    e.govde.querySelectorAll('.hf-ses').forEach((b) => {
      b.onclick = () => {
        e.govde.querySelectorAll('.hf-ses').forEach((x) => x.classList.toggle('secili', x === b));
        const s = h.sesler[+b.dataset.ses];
        $('hfDetay').innerHTML = `<b class="ipa">${s.ipa === 'okunmaz' ? 'okunmaz' : s.ipa}</b> · ${kacis(s.tr)}<div class="hd-ornekler">` +
          s.ornekler.map((o) => `<button class="hd-ornek" data-w="${o.w}"><b>${isaretle(o)}</b> <span class="ipa">${o.ipa}</span><small>${kacis(o.a)}</small> 🔊</button>`).join('') +
          '</div><div class="hd-not">Türkçe karşılıklar yaklaşıktır.</div>';
        $('hfDetay').querySelectorAll('.hd-ornek').forEach((x) => { x.onclick = () => konus(x.dataset.w.toLowerCase(), 0.85); });
        konus(s.ornekler[0].w.toLowerCase(), 0.85);
      };
    });
    setTimeout(() => { if (adimlar[adim] && adimlar[adim].L === L) harfAdiniSoyle(L, 0.85); }, 400);
  }

  // Dinle, sonra kullanıcıya söyleme süresi tanı (puanlama yok)
  let soyleZaman = 0;
  function senSoyle(L) {
    const alan = $('hfSoyleAlan');
    alan.textContent = 'Önce dinle…';
    harfAdiniSoyle(L, 0.85);
    setTimeout(() => {
      alan.innerHTML = '<span class="hs-simdi">🗣️ Şimdi sen söyle: <b>"' + kacis(A.harfler[L].ad_tr) + '"</b></span>';
      clearTimeout(soyleZaman);
      soyleZaman = setTimeout(() => { alan.innerHTML = '<span class="not">Bu adımda puan verilmez; dinlediğinle kendi sesini karşılaştır.</span>'; }, 3500);
    }, 1200);
  }

  // ---------- Tekrar dersi: alfabe tablosu ----------
  function tabloCiz() {
    e.govde.innerHTML = `
      <h2 class="dg-baslik">Alfabe</h2>
      <p class="dg-yazi">Bir harfe dokun, adını dinle.</p>
      ${aksanSecici()}
      <div class="alfabe">${HARFLER.map((L) => `<button data-h="${L}" class="${IL.veri.harfHata[L] ? 'hatali' : ''}">${L}<small>${L.toLowerCase()} · ${kacis(A.harfler[L].ad_tr)}</small></button>`).join('')}</div>
      ${Object.keys(IL.veri.harfHata).length ? '<div class="dg-not kucuk">Turuncu harfler: daha önce hata yaptıkların. Onlara bir kez daha bak.</div>' : ''}
      <button class="btn mavi tam" id="alfabeCal">▶ Bütün alfabeyi dinle</button>`;
    e.govde.querySelectorAll('[data-h]').forEach((b) => { b.onclick = () => harfAdiniSoyle(b.dataset.h, 0.85); });
    e.govde.querySelectorAll('[data-aksan]').forEach((b) => { b.onclick = () => { IL.veri.ayar.aksan = b.dataset.aksan; IL.kaydet(); tabloCiz(); }; });
    $('alfabeCal').onclick = () => {
      let i = 0;
      const no = adim;
      const sonraki = () => {
        if (adim !== no || e.perde.hidden || i >= HARFLER.length) return;
        const L = HARFLER[i++];
        e.govde.querySelectorAll('[data-h]').forEach((b) => b.classList.toggle('calan', b.dataset.h === L));
        konus(L + '.', 0.8, () => setTimeout(sonraki, 250));
      };
      sonraki();
    };
  }

  // ---------- Mini sınav ----------
  const SORU = {
    // Dinlediğin harfi seç
    dinle(L, havuz) {
      return { tur: 'dinleme', L, soru: 'Dinlediğin harf hangisi?', dinle: () => harfAdiniSoyle(L, 0.85),
        secenekler: karistir([L, ...karistir(havuz.filter((x) => x !== L)).slice(0, 3)]).map((x) => ({ m: x, d: x === L })),
        aciklama: L + ' harfinin adı "' + A.harfler[L].ad_tr + '".' };
    },
    // Küçük harfin büyüğünü bul
    buyuk(L, havuz) {
      return { tur: 'harf', L, soru: 'Bu küçük harfin büyüğü hangisi?', goster: L.toLowerCase(),
        secenekler: karistir([L, ...karistir(havuz.filter((x) => x !== L)).slice(0, 3)]).map((x) => ({ m: x, d: x === L })),
        aciklama: L.toLowerCase() + ' → ' + L };
    },
    // Harfin İngilizce adını seç
    ad(L, havuz) {
      const adlar = karistir(havuz.filter((x) => x !== L)).slice(0, 3).map((x) => A.harfler[x].ad_tr);
      return { tur: 'harf', L, soru: 'Bu harfin İngilizce adı nasıl okunur?', goster: L,
        secenekler: karistir([A.harfler[L].ad_tr, ...adlar]).map((x) => ({ m: '"' + x + '"', d: x === A.harfler[L].ad_tr })),
        aciklama: L + ' harfinin adı "' + A.harfler[L].ad_tr + '" (' + A.harfler[L].ad_us + ').' };
    },
    // Kelimenin içinde harfin verdiği ses: harfin adı ile karıştırma
    ses(L) {
      const h = A.harfler[L];
      const s = h.sesler.find((x) => x.ipa !== 'okunmaz');
      const o = s.ornekler[0];
      const yanlis = new Set([h.ad_us]);
      h.sesler.forEach((x) => { if (x.ipa !== s.ipa && x.ipa !== 'okunmaz') yanlis.add(x.ipa); });
      const diger = karistir(HARFLER.filter((x) => x !== L)).map((x) => A.harfler[x].sesler[0].ipa);
      for (const d of diger) { if (yanlis.size >= 3) break; if (d !== s.ipa && d !== 'okunmaz') yanlis.add(d); }
      yanlis.delete(s.ipa);
      return { tur: 'ses', L, soru: `<b>${isaretle(o)}</b> kelimesinde <b>${L}</b> hangi sesi veriyor?`, dinle: () => konus(o.w.toLowerCase(), 0.85),
        secenekler: karistir([s.ipa, ...[...yanlis].slice(0, 3)]).map((x) => ({ m: '<span class="ipa">' + x + '</span>', d: x === s.ipa })),
        aciklama: `${o.w} kelimesinde ${L} → ${s.ipa} (${s.tr}). ${L} harfinin adı ise ${h.ad_us}; ikisi farklıdır.` };
    },
  };

  function sinavHazirla() {
    const d = ders;
    const havuz = d.tekrar ? HARFLER : [...new Set([...d.harfler, ...HARFLER])].slice(0, Math.max(d.harfler.length, 6));
    const turler = ['dinle', 'buyuk', 'ad', 'ses'];
    let liste = [];
    if (d.tekrar) {
      // Hatalı harfler önce, sonra rastgele harfler; 12 soru
      const hatali = Object.entries(IL.veri.harfHata).sort((a, b) => b[1] - a[1]).map(([L]) => L);
      const secim = [...new Set([...hatali, ...karistir(HARFLER)])].slice(0, 12);
      liste = secim.map((L, i) => SORU[turler[i % 4]](L, HARFLER));
    } else {
      // Her harften iki farklı soru türü
      d.harfler.forEach((L) => karistir(turler).slice(0, 2).forEach((t) => liste.push(SORU[t](L, karistir(havuz).concat(d.harfler)))));
    }
    return karistir(liste);
  }

  function sinavBasla() {
    sorular = sinavHazirla();
    soruNo = 0; ilkSonuc = []; tekrarKuyrugu = [];
    soruCiz();
  }

  function soruCiz() {
    const tekrarda = soruNo >= sorular.length;
    const s = tekrarda ? tekrarKuyrugu[soruNo - sorular.length] : sorular[soruNo];
    if (!s) { adim++; goster(); return; }
    cevaplandi = false;
    const toplam = sorular.length + tekrarKuyrugu.length;
    e.govde.innerHTML = `
      <div class="sn-ust"><span>Mini sınav</span><span>${Math.min(soruNo + 1, toplam)} / ${toplam}${tekrarda ? ' · tekrar' : ''}</span></div>
      <div class="cubuk"><span style="width:${Math.round((soruNo / toplam) * 100)}%"></span></div>
      <div class="sn-soru">${s.soru}</div>
      ${s.goster ? '<div class="sn-goster">' + kacis(s.goster) + '</div>' : ''}
      ${s.dinle ? '<button class="hf-dinle buyuk" id="snDinle" aria-label="Dinle">🔊</button>' : ''}
      <div class="sn-secenekler">${s.secenekler.map((o, i) => `<button class="sn-secenek" data-i="${i}">${o.m}</button>`).join('')}</div>
      <div class="sn-sonuc" id="snSonuc"></div>
      <button class="btn ana tam" id="snIleri" hidden>Devam ➜</button>`;
    if (s.dinle) { $('snDinle').onclick = s.dinle; setTimeout(() => { if (!cevaplandi && !e.perde.hidden) s.dinle(); }, 350); }
    e.govde.querySelectorAll('.sn-secenek').forEach((b) => {
      b.onclick = () => {
        if (cevaplandi) return;
        cevaplandi = true;
        const o = s.secenekler[+b.dataset.i];
        e.govde.querySelectorAll('.sn-secenek').forEach((x, i) => { x.disabled = true; if (s.secenekler[i].d) x.classList.add('dogru'); });
        if (!o.d) b.classList.add('yanlis');
        if (!tekrarda) {
          ilkSonuc.push(o.d);
          IL.soruSonucu(s.tur, o.d, s.L);
          if (!o.d) tekrarKuyrugu.push(s);
        }
        if (o.d) Ses.efekt.dogru(); else Ses.efekt.yanlis();
        $('snSonuc').className = 'sn-sonuc ' + (o.d ? 'iyi' : 'kotu');
        $('snSonuc').innerHTML = (o.d ? 'Doğru! ' : 'Doğrusu işaretlendi. ') + '<small>' + kacis(s.aciklama) + '</small>' +
          (!o.d && !tekrarda ? '<small>Bu soru sınavın sonunda bir kez daha sorulacak.</small>' : '');
        $('snIleri').hidden = false;
        $('snIleri').onclick = () => { soruNo++; soruCiz(); };
      };
    });
  }

  // ---------- Sonuç ----------
  function sonucCiz() {
    const dogru = ilkSonuc.filter(Boolean).length;
    const yuzde = Math.round((dogru / ilkSonuc.length) * 100);
    const gecti = yuzde >= BARAJ;
    IL.dersSonucu(ders.id, yuzde, gecti);
    if (gecti) Ses.efekt.bolum();
    const sonraki = siradaki();
    const hatalar = [...new Set(tekrarKuyrugu.map((s) => s.L))];
    e.govde.innerHTML = `
      <div class="dg-ust">${gecti ? '🎉' : '💪'}</div>
      <h2 class="dg-baslik">${gecti ? 'Ders tamamlandı!' : 'Biraz daha çalışalım'}</h2>
      <div class="sn-skor">%${yuzde}</div>
      <p class="dg-yazi">${dogru} / ${ilkSonuc.length} soruyu ilk denemede doğru cevapladın. ${gecti ? '' : 'Dersi geçmek için en az %' + BARAJ + ' gerekiyor.'}</p>
      ${hatalar.length ? '<div class="dg-not">Tekrar etmen gereken harfler: <b>' + hatalar.join(', ') + '</b>. Bunlar alfabe tekrar dersinde öne alınacak.</div>' : ''}
      <div class="sn-dugmeler">
        ${gecti && sonraki && sonraki.id !== ders.id ? `<button class="btn ana tam" id="snSonraki">▶ Sıradaki ders: ${kacis(sonraki.ad)}</button>` : ''}
        ${gecti && !sonraki ? '<div class="dg-not">Seviye 1 tamamlandı. Seviye 2 (harflerin sesleri) sonraki aşamada eklenecek.</div>' : ''}
        ${!gecti ? '<button class="btn turuncu tam" id="snHarfler">📖 Harflere tekrar bak</button><button class="btn ana tam" id="snYeniden">🔁 Sınavı tekrar çöz</button>' : ''}
        <button class="btn acik tam" id="snDersler">Derslere dön</button>
      </div>`;
    const b = (id, f) => { const x = $(id); if (x) x.onclick = f; };
    b('snSonraki', () => { const id = sonraki.id; const k = kapaninca; kapaninca = null; kapatIc(); window.Katman.kapandi(() => ac(id, k)); });
    b('snHarfler', () => { adim = 1; goster(); });
    b('snYeniden', () => { adim = adimlar.findIndex((a) => a.tur === 'sinav'); goster(); });
    b('snDersler', () => { kapatIc(); window.Katman.kapandi(() => { if (window.Uygulama) window.Uygulama.git('dersler'); }); });
  }

  window.Dersler = { liste, durum, siradaki, ac, baraj: BARAJ };
})();
