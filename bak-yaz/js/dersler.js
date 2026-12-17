// İngilizce Telaffuz — ders motoru. Dersler js/bolumler.js'teki 5 bölüme göre sıralanır (alfabe, birleşik harfler,
// okunmayan harfler, hece ve ses kalıpları, kelime analizi). Her ders: Öğren → Dinle → Anla → Uygula → Test et.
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
  // Ders kilidi. false: bütün dersler açık (geliştirme/deneme dönemi). Play Store'a çıkmadan önce true yap:
  // o zaman dersler sırayla açılır, bir dersin açılması için öncekinin mini sınavında en az %BARAJ gerekir.
  const KILITLI = false;

  const e = {
    perde: $('dersEkrani'), geri: $('dersGeri'), baslik: $('dersBaslik'), etiket: $('dersEtiket'), govde: $('dersGovde'),
    noktalar: $('dersNoktalar'), onceki: $('dersOnceki'), ileri: $('dersIleri'),
  };
  // Öğrenme aşaması göstergesi ders gövdesinin hemen üstünde durur (sınav soruları gövdeyi yeniden çizse de kaybolmaz)
  e.asama = document.createElement('div');
  e.asama.id = 'dersAsama';
  e.govde.parentNode.insertBefore(e.asama, e.govde);

  // ---------- Ders listesi ve kilit durumu ----------
  const M = window.MUFREDAT || { seviyeler: [], sesler: {} };
  // Ders listesi js/bolumler.js'teki 5 bölümlük düzene göre kurulur.
  // "seviye" iç anahtardır (ders türünü ve tekrar havuzunu belirler); kullanıcıya bölüm ve ünite gösterilir.
  const DUZEN = window.BOLUM_DUZENI || [];
  let _liste = null;
  const liste = () => {
    if (_liste) return _liste;
    const l = [];
    DUZEN.forEach((b) => {
      const bd = [];
      b.uniteler.forEach((u, ui) => {
        let ds = [];
        if (u.harfler) ds = HARFLER.map((L) => ({ id: 'h-' + L, ad: L + ' ' + L.toLowerCase() + ' harfi', harfler: [L], seviye: 1, seviyeAd: u.ad }));
        else if (u.dersler) ds = u.dersler.map((id) => ({ ...A.dersler.find((d) => d.id === id), seviye: 1, seviyeAd: u.ad }));
        else { const sv = M.seviyeler.find((x) => x.no === u.seviye); if (sv) ds = sv.dersler.map((d) => ({ ...d, seviye: sv.no, seviyeAd: u.ad })); }
        ds.forEach((d) => bd.push({ ...d, bolum: b.no, bolumAd: b.ad, unite: ui }));
      });
      bd.forEach((d, i) => l.push({ ...d, no: i + 1, toplam: bd.length }));
    });
    _liste = l;
    return l;
  };
  const seviyeDersleri = (no) => liste().filter((d) => d.seviye === no);
  function durum(id) {
    const l = liste();
    const i = l.findIndex((d) => d.id === id);
    if (IL.dersTamam(id)) return 'tamam';
    if (!KILITLI || i === 0 || IL.dersTamam(l[i - 1].id)) return 'acik';
    return 'kilitli';
  }
  const siradaki = () => liste().find((d) => durum(d.id) === 'acik') || null;

  // ---------- Ses ----------
  const aksan = () => IL.veri.ayar.aksan;
  // Tek kelimeyse kayıtlı ses dosyası (varsa) çalınır; değilse telefonun seçili aksandaki sesi okur.
  // Seçili aksanın sesi yoksa başka aksanla okunmaz (Ses bunu kullanıcıya söyler).
  function konus(metin, hiz = 0.9, bitti) {
    if (/^[A-Za-z']+$/.test(metin)) Ses.kelime(metin, aksan(), hiz, bitti);
    else Ses.cal(metin, 'en', hiz, aksan(), bitti);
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
    if (d.seviye === 1) {
      if (d.tekrar) adimlar.push({ tur: 'tablo' });
      else d.harfler.forEach((L) => adimlar.push({ tur: 'harf', L }));
    } else if (d.tekrar) adimlar.push({ tur: d.seviye === 2 ? 'tablo2' : d.seviye === 3 ? 'tablo3' : 'tabloGenel' });
    else d.adimlar.forEach((a) => adimlar.push(a));
    if (!d.tekrar && uygulamaOgeleri(d).length) adimlar.push({ tur: 'uygula' });
    adimlar.push({ tur: 'sinav' }, { tur: 'sonuc' });
    adim = 0;
    e.baslik.textContent = 'Bölüm ' + d.bolum + ' · Ders ' + d.no + ' / ' + d.toplam;
    e.etiket.textContent = d.seviyeAd || '';
    e.perde.hidden = false;
    window.Katman.ac(kapatIc);
    goster();
    return true;
  }
  function kapatIc() {
    if (e.perde.hidden) return;
    Ses.kes(); clearTimeout(soyleZaman); sira++;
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
    Ses.kes(); clearTimeout(soyleZaman); sira++; kayitDurdur();
    const a = adimlar[adim];
    e.govde.scrollTop = 0;
    e.perde.scrollTop = 0;
    noktalar();
    e.onceki.hidden = adim === 0 || a.tur === 'sonuc' || a.tur === 'sinav';
    e.ileri.hidden = a.tur === 'sinav' || a.tur === 'sonuc';
    e.ileri.textContent = adimlar[adim + 1] && adimlar[adim + 1].tur === 'sinav' ? 'Mini sınava geç ➜' : 'Devam ➜';
    ({ giris: girisCiz, harf: harfCiz, tablo: tabloCiz, ses: sesCiz, birlestir: birlestirCiz, tablo2: tablo2Ciz, tablo3: tablo3Ciz,
      aile: aileCiz, uygula: uygulaCiz, cift: ciftCiz, heceleme: hecelemeCiz, zor: hecelemeCiz, coz: hecelemeCiz, aksan: aksanCiz, cumle: cumleCiz, tabloGenel: tabloGenelCiz,
      sinav: sinavBasla, sonuc: sonucCiz })[a.tur](a);
    e.asama.innerHTML = asamaGostergesi(a.tur);
  }

  // ---------- Giriş ----------
  function girisCiz() {
    const d = ders;
    if (d.seviye > 1) {
      const kayitYok = !Ses.dosyaSayisi();
      e.govde.innerHTML = `
        <div class="dg-ust">${d.tekrar ? '🔁' : { 2: '👄', 3: '🔗', 4: '🔤', 5: '👯', 6: '🧩', 7: '✂️', 8: '🤫', 9: '🧗', 10: '🌍', 11: '💬', 12: '🦉', 13: '👪', 14: '🔍' }[d.seviye] || '📘'}</div>
        <h2 class="dg-baslik">${kacis(d.ad)}</h2>
        <p class="dg-yazi">${kacis(d.giris)}</p>
        ${d.seviye === 2 && !d.tekrar ? '<div class="dg-not">Her ekranda bir harfin kelime içindeki <b>sesini</b> öğreneceksin: IPA gösterimi, Türkçe yaklaşık karşılığı, ağzın nasıl hareket ettiği ve örnek kelimeler.</div>' : ''}
        ${d.seviye === 3 && !d.tekrar ? '<div class="dg-not">Her kelimede önce sesleri tek tek gör ve dinle, sonra "Birleştir" ile sesleri yan yana getirip kelimeyi oku.</div>' : ''}
        ${kayitYok ? '<div class="dg-not kucuk">🔇 Tek tek seslerin ses kayıtları henüz eklenmedi; sesler şimdilik yazılı gösteriliyor. Örnek kelimelerin tamamını dinleyebilirsin.</div>' : ''}
        <div class="dg-not">Sonunda kısa bir sınav var. Sonraki dersin açılması için en az %${BARAJ} doğru gerekir.</div>`;
      return;
    }
    e.govde.innerHTML = d.tekrar ? `
      <div class="dg-ust">🔁</div>
      <h2 class="dg-baslik">${kacis(d.ad)}</h2>
      <p class="dg-yazi">26 harfin hepsini bir kez daha dinle, sonra alfabe sınavını çöz. Daha önce hata yaptığın harfler sınavda öne alınır.</p>
      <div class="dg-not">Alfabe tekrarını bitirmek için sınavda en az %${BARAJ} doğru gerekir.</div>` : `
      <div class="dg-harfler">${d.harfler.map((L) => '<span>' + L + '<small>' + L.toLowerCase() + '</small></span>').join('')}</div>
      <h2 class="dg-baslik">${kacis(d.ad)}</h2>
      <p class="dg-yazi">Bu derste <b>${d.harfler.join(', ')}</b> harfinin büyük ve küçük yazılışını, İngilizce adını, IPA gösterimini ve kelimelerin içinde çıkardığı sesleri öğreneceksin.</p>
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

  // ---------- Seviye 2-3 yardımcıları ----------
  let sira = 0; // ekran değişince süren ses dizileri durur
  const ipaAksan = (x) => (aksan() === 'uk' ? x.ipa_uk : x.ipa_us);
  // Tek bir sesin kaydını çalar; kayıt yoksa false döner (bitti yine çağrılır)
  function sesiCal(kimlik, bitti) {
    if (kimlik && Ses.sesCal(kimlik, aksan(), bitti)) return true;
    if (bitti) setTimeout(bitti, 700);
    return false;
  }
  const kayitYokNotu = () => (Ses.dosyaSayisi() ? '' : '<div class="dg-not kucuk">🔇 Tek tek seslerin kaydı henüz eklenmedi; sesler yazılı gösteriliyor. Kelimenin tamamını dinleyebilirsin.</div>');
  const birimCipleri = (b) => '<span class="birimler">' + b.map(([g, k, ip]) => `<span class="${k ? '' : 'sessiz'}">${g}<i class="ipa">${ip || '∅'}</i></span>`).join('') + '</span>';
  function aksanBagla(yeniden) {
    e.govde.querySelectorAll('[data-aksan]').forEach((b) => { b.onclick = () => { IL.veri.ayar.aksan = b.dataset.aksan; IL.kaydet(); yeniden(); }; });
  }

  // ---------- Seviye 2: ses ekranı ----------
  function sesCiz(a) {
    const sessiz = a.ses === 'SESSIZ';
    const ipa = sessiz ? '∅' : ipaAksan(a);
    const kayit = !sessiz && Ses.sesVar(a.ses, aksan());
    const harfAdi = a.harf.length === 1 && A.harfler[a.harf] ? (aksan() === 'uk' ? A.harfler[a.harf].ad_uk : A.harfler[a.harf].ad_us) : '';
    e.govde.innerHTML = `
      ${a.etiket ? '<div class="ss-etiket"><span class="etiket mor">' + kacis(a.etiket) + '</span></div>' : ''}
      <div class="ss-ust${a.harf.length > 2 ? ' uzun' : ''}"><span class="ss-harf">${a.harf}</span><span class="ss-ok">→</span><span class="ss-ipa ipa">${ipa}</span></div>
      <div class="ss-tr">${sessiz ? '<b>Okunmaz</b>' : 'Yaklaşık: <b>' + kacis(a.tr) + '</b>'}</div>
      ${sessiz ? '<div class="dg-not">🤫 Bu kelimelerde <b>' + a.harf + '</b> yazılır ama <b>hiç okunmaz</b>.</div>' : `<button class="btn ${kayit ? 'ana' : 'acik'} tam" id="ssDinle" ${kayit ? '' : 'disabled'}>${kayit ? '🔊 Sesi dinle' : '🔇 Ses kaydı hazırlanıyor'}</button>`}
      ${sessiz ? '' : aksanSecici()}
      <div class="dg-not">👄 <b>Nasıl söylenir?</b> ${kacis(a.ipucu)}</div>
      ${harfAdi && !sessiz ? `<div class="dg-not kucuk">🔤 ${a.harf} harfinin <b>adı</b> ${harfAdi}; bu kelimelerdeki <b>sesi</b> ${ipa}.${harfAdi.replace(/[ː]/g, '') === ipa.replace(/[ː]/g, '') ? ' Burada ses, harfin adıyla aynı.' : ' İkisi farklı.'}</div>` : ''}
      <div class="hf-bolum">
        <div class="hf-bolum-baslik">Örnek kelimeler</div>
        <div class="hd-ornekler">${a.ornekler.map((o) => `
          <button class="hd-ornek" data-w="${o.w}"><b>${isaretle(o)}</b> <span class="ipa">${o.ipa}</span> 🔊<small>${kacis(o.a)}</small>${birimCipleri(o.b)}</button>`).join('')}</div>
        <div class="hd-not">Turuncu harf(ler) bu sesi veriyor. Türkçe karşılıklar yaklaşıktır.</div>
      </div>
      ${kayit || sessiz ? '' : kayitYokNotu()}`;
    if (!sessiz) $('ssDinle').onclick = () => sesiCal(a.ses);
    e.govde.querySelectorAll('.hd-ornek').forEach((x) => { x.onclick = () => konus(x.dataset.w.toLowerCase(), 0.85); });
    aksanBagla(() => sesCiz(a));
    const no = sira;
    setTimeout(() => { if (no === sira) { if (sessiz || !sesiCal(a.ses)) konus(a.ornekler[0].w.toLowerCase(), 0.85); } }, 400);
  }

  // ---------- Seviye 3: birleştirme ekranı ----------
  function birlestirCiz(a) {
    const sesli = a.birimler.filter((b) => b.ses);
    e.govde.innerHTML = `
      <div class="bl-baslik">Sesleri birleştir</div>
      <div class="bl-kartlar" id="blKartlar">${a.birimler.map((b, i) => `
        <button class="bl-kart${b.ses ? '' : ' sessiz'}" data-i="${i}"><b>${b.g}</b><span class="ipa">${b.ipa || 'okunmaz'}</span></button>`).join('')}</div>
      <div class="bl-formul ipa">${sesli.map((b) => '<span class="nw">' + b.ipa + '</span>').join(' <i>+</i> ')} <i>→</i> <b id="blSonuc">?</b></div>
      <div class="bl-detay" id="blDetay">Önce "Sesleri tek tek" ile her sesi gör, sonra "Birleştir".</div>
      <div class="hf-dugmeler iki">
        <button class="btn turuncu" id="blTek">▶ Sesleri tek tek</button>
        <button class="btn yesil" id="blBirlestir">🔗 Birleştir</button>
      </div>
      <div class="hf-dugmeler iki" id="blSonra" hidden>
        <button class="btn ana" id="blNormal">🔊 Normal</button>
        <button class="btn mavi" id="blYavas">🐢 Yavaş</button>
      </div>
      ${kayitYokNotu()}`;
    const kartlar = [...e.govde.querySelectorAll('.bl-kart')];
    const detay = (b) => { $('blDetay').innerHTML = b.ses ? `<b>${b.g}</b> → <span class="ipa">${b.ipa}</span> · ${kacis(b.tr)}` : `<b>${b.g}</b> bu kelimede okunmaz.`; };
    kartlar.forEach((k) => { k.onclick = () => { const b = a.birimler[+k.dataset.i]; kartlar.forEach((x) => x.classList.toggle('simdi', x === k)); detay(b); sesiCal(b.ses); }; });
    $('blTek').onclick = () => {
      const no = ++sira;
      document.getElementById('blKartlar').classList.remove('yakin');
      let i = 0;
      const adimAt = () => {
        if (no !== sira) return;
        if (i >= a.birimler.length) { kartlar.forEach((x) => x.classList.remove('simdi')); $('blDetay').textContent = 'Şimdi "Birleştir" ile sesleri yan yana getir.'; return; }
        const b = a.birimler[i];
        kartlar.forEach((x, j) => { x.classList.toggle('simdi', j === i); if (j < i) x.classList.add('gecti'); });
        detay(b);
        i++;
        if (b.ses) sesiCal(b.ses, () => setTimeout(adimAt, 350)); else setTimeout(adimAt, 700);
      };
      adimAt();
    };
    $('blBirlestir').onclick = () => {
      const no = ++sira;
      Ses.kes();
      let i = 0;
      const adimAt = () => {
        if (no !== sira) return;
        if (i < a.birimler.length) {
          kartlar[i].classList.add('birlesti');
          $('blDetay').innerHTML = '<b>' + kacis(a.birimler.slice(0, i + 1).map((b) => b.g).join('')) + '</b>';
          i++;
          setTimeout(adimAt, 450);
        } else {
          document.getElementById('blKartlar').classList.add('yakin');
          $('blSonuc').textContent = a.w;
          $('blDetay').innerHTML = `<b>${a.w}</b> <span class="ipa">${a.ipa}</span> = <b style="color:var(--turuncu)">${kacis(a.a)}</b>`;
          $('blSonra').hidden = false;
          setTimeout(() => { if (no === sira) konus(a.w.toLowerCase(), 0.55, () => setTimeout(() => { if (no === sira) konus(a.w.toLowerCase(), 0.9); }, 500)); }, 300);
        }
      };
      adimAt();
    };
    $('blNormal').onclick = () => konus(a.w.toLowerCase(), 0.9);
    $('blYavas').onclick = () => konus(a.w.toLowerCase(), 0.55);
  }

  // ---------- Tekrar ekranları ----------
  const seviyeAdimlari = (no, tur) => seviyeDersleri(no).filter((d) => !d.tekrar).flatMap((d) => d.adimlar.filter((a) => a.tur === tur));
  function tablo2Ciz() {
    const adimlar2 = seviyeAdimlari(2, 'ses');
    e.govde.innerHTML = `
      <h2 class="dg-baslik">Harf sesleri</h2>
      <p class="dg-yazi">Bir karta dokun: sesi ve örnek kelimeyi gör, dinle.</p>
      ${aksanSecici()}
      <div class="ses-tablo">${adimlar2.map((a, i) => `<button data-i="${i}"><b>${a.harf}</b><span class="ipa">${ipaAksan(a)}</span><small>${kacis(a.etiket || a.ornekler[0].w)}</small></button>`).join('')}</div>
      <div class="bl-detay" id="t2Detay">Bir karta dokun.</div>
      ${kayitYokNotu()}`;
    e.govde.querySelectorAll('.ses-tablo button').forEach((b) => {
      b.onclick = () => {
        const a = adimlar2[+b.dataset.i];
        e.govde.querySelectorAll('.ses-tablo button').forEach((x) => x.classList.toggle('secili', x === b));
        const o = a.ornekler[0];
        $('t2Detay').innerHTML = `<b>${a.harf}</b> → <span class="ipa">${ipaAksan(a)}</span> · ${kacis(a.tr)}<br>Örnek: <b>${isaretle(o)}</b> (${kacis(o.a)})`;
        if (!sesiCal(a.ses)) konus(o.w.toLowerCase(), 0.85);
      };
    });
    aksanBagla(tablo2Ciz);
  }
  function tablo3Ciz() {
    const kelimeler = seviyeAdimlari(3, 'birlestir');
    e.govde.innerHTML = `
      <h2 class="dg-baslik">Okuduğun kelimeler</h2>
      <p class="dg-yazi">Bir kelimeye dokun: sesleri ve birleşmiş hâlini gör, dinle.</p>
      <div class="ses-tablo kelime">${kelimeler.map((a, i) => `<button data-i="${i}"><b>${a.w}</b><small>${kacis(a.a)}</small></button>`).join('')}</div>
      <div class="bl-detay" id="t3Detay">Bir kelimeye dokun.</div>`;
    e.govde.querySelectorAll('.ses-tablo button').forEach((b) => {
      b.onclick = () => {
        const a = kelimeler[+b.dataset.i];
        e.govde.querySelectorAll('.ses-tablo button').forEach((x) => x.classList.toggle('secili', x === b));
        $('t3Detay').innerHTML = `<span class="ipa">${a.birimler.filter((x) => x.ses).map((x) => x.ipa).join(' + ')}</span> → <b>${a.w}</b> = ${kacis(a.a)}`;
        konus(a.w.toLowerCase(), 0.8);
      };
    });
  }

  // ---------- Seviye 4: kelime çifti karşılaştırma ----------
  const UZUN = ['EY', 'IY', 'AY', 'OW', 'YUW'];
  function ciftKart(k, yan) {
    const o = k.birimler[k.odak];
    return `<div class="cf-kart">
      <div class="cf-kelime">${k.birimler.map((b, i) => `<span class="${i === k.odak ? 'odak' : b.ses ? '' : 'sessiz'}">${b.g}</span>`).join('')}</div>
      <div class="cf-ipa ipa">${k.ipa}</div>
      <div class="cf-anlam">${kacis(k.a)}</div>
      <div class="cf-odak"><b>${o.g}</b> → <span class="ipa">${o.ipa}</span><small>${UZUN.includes(o.ses) ? 'uzun (harfin adı gibi)' : 'kısa'}</small></div>
      <button class="btn ${yan === 'sol' ? 'mavi' : 'ana'}" data-cf="${yan}">🔊 Dinle</button>
    </div>`;
  }
  function ciftCiz(a) {
    e.govde.innerHTML = `
      <div class="bl-baslik">Karşılaştır</div>
      <div class="cf-ikili">${ciftKart(a.sol, 'sol')}<div class="cf-ok">⇄</div>${ciftKart(a.sag, 'sag')}</div>
      <div class="dg-not">💡 ${kacis(a.aciklama)}</div>
      <button class="btn turuncu tam" id="cfIkisi">▶ İkisini art arda dinle</button>`;
    e.govde.querySelectorAll('[data-cf]').forEach((b) => { b.onclick = () => konus(a[b.dataset.cf].w.toLowerCase(), 0.75); });
    $('cfIkisi').onclick = () => { const no = ++sira; konus(a.sol.w.toLowerCase(), 0.75, () => setTimeout(() => { if (no === sira) konus(a.sag.w.toLowerCase(), 0.75); }, 600)); };
    const no = sira;
    setTimeout(() => { if (no === sira) $('cfIkisi').onclick(); }, 400);
  }

  // ---------- Seviye 7: heceleme ----------
  const HV = window.HECELER || {};
  const heceParcalari = (w) => HV[w].h.map((x) => x[0].map((p) => p[0]).join(''));
  function hecelemeCiz(a) {
    const v = HV[a.w];
    const en = heceParcalari(a.w);
    const tr = v.h.map((x) => x[1]);
    const b = window.Ders.bilgiler(a.w);
    const coz = a.tur === 'coz';
    const notlar = a.tur === 'heceleme' ? '' : `
      ${v.duzensiz.length ? `<div class="dg-not hc-uyari">⚠️ <b>Kurala uymayan kısım</b>${v.duzensiz.map((n) => '<br>• ' + kacis(n)).join('')}</div>`
        : '<div class="dg-not hc-tamam">✔️ <b>Bu kelime öğrendiğin kurallarla okunabilir.</b></div>'}
      ${v.kaliplar.length ? `<div class="hc-kaliplar">${v.kaliplar.map((k) => `<span class="cip">${kacis(k)}</span>`).join('')}</div>` : ''}`;
    e.govde.innerHTML = `
      <div class="hc-kelime" style="font-size:min(46px, ${(66 / (a.w.length * 0.74)).toFixed(2)}vw)">${kacis(a.w)}</div>
      <div class="hc-alt">${coz ? '' : `<span class="ipa">${v.ipa}</span> · `}${kacis(b ? b.anlam : '')}</div>
      ${coz ? `<div class="dg-not" id="hcIpucu">🤔 Önce kendin okumayı dene: sesli sesleri say, heceleri ayır, tanıdığın harf kalıplarını bul. Sesli oku, sonra çözümü aç.</div>
        <button class="btn turuncu tam" id="hcAc">👀 Çözümü göster</button>` : ''}
      <div id="hcCozum" ${coz ? 'hidden' : ''}>
      ${coz ? `<div class="hc-alt"><span class="ipa">${v.ipa}</span></div>` : ''}
      <div class="hc-bilgi"><b>${en.length}</b> hece${en.length > 1 ? ' · vurgu <b>' + (v.vurgu + 1) + '.</b> hecede' : ''}</div>
      <div class="hc-heceler" id="hcHeceler">${en.map((h, i) => `
        <button class="hc-hece${i === v.vurgu && en.length > 1 ? ' vurgu' : ''}" data-i="${i}">
          ${i === v.vurgu && en.length > 1 ? '<span class="vb">VURGU</span>' : ''}<b>${h}</b><span>${kacis(tr[i])}</span><i class="ipa">${v.h[i][2]}</i></button>`).join('')}</div>
      <div class="hf-dugmeler iki">
        <button class="btn turuncu" id="hcSira">▶ Hece hece</button>
        <button class="btn ana" id="hcKelime">🔊 Kelime</button>
      </div>
      ${notlar}
      ${a.tur === 'heceleme' ? '<div class="dg-not kucuk">💡 Heceyi bulmak için sesli sesleri say: her sesli ses bir hece demektir. Vurgulu heceyi biraz daha güçlü ve uzun söyle. Hece sesleri Türkçe yaklaşık okunuştan çalınır.</div>' : ''}
      <button class="btn acik tam" id="hcAnaliz">📖 Kelime analizini aç</button>
      </div>`;
    if (coz) $('hcAc').onclick = () => { $('hcCozum').hidden = false; $('hcAc').hidden = true; $('hcIpucu').hidden = true; konus(a.w.toLowerCase(), 0.85); };
    const kartlar = [...e.govde.querySelectorAll('.hc-hece')];
    kartlar.forEach((k) => { k.onclick = () => { kartlar.forEach((x) => x.classList.toggle('simdi', x === k)); Ses.cal(tr[+k.dataset.i], 'tr', 0.8); }; });
    $('hcKelime').onclick = () => konus(a.w.toLowerCase(), 0.85);
    $('hcSira').onclick = () => {
      const no = ++sira;
      let i = 0;
      const adimAt = () => {
        if (no !== sira) return;
        if (i < tr.length) { kartlar.forEach((x, j) => x.classList.toggle('simdi', j === i)); Ses.cal(tr[i++], 'tr', 0.8, null, () => setTimeout(adimAt, 400)); }
        else { kartlar.forEach((x) => x.classList.remove('simdi')); konus(a.w.toLowerCase(), 0.8); }
      };
      adimAt();
    };
    $('hcAnaliz').onclick = () => window.Ders.ac(a.w);
    if (coz) return;
    const no = sira;
    setTimeout(() => { if (no === sira) konus(a.w.toLowerCase(), 0.85); }, 400);
  }

  // ---------- Seviye 10: Amerikan / İngiliz ----------
  const AKSAN_AD = { us: '🇺🇸 Amerikan', uk: '🇬🇧 İngiliz' };
  const aksanCal = (w, ak, hiz = 0.8, bitti) => Ses.kelime(w, ak, hiz, bitti);
  function aksanCiz(a) {
    const ukVar = Ses.ingilizSesVar();
    e.govde.innerHTML = `
      <div class="hc-kelime" style="font-size:min(46px, ${(66 / (a.w.length * 0.74)).toFixed(2)}vw)">${kacis(a.w)}</div>
      <div class="hc-alt">${kacis(a.a)}</div>
      <div class="ak-ikili">
        ${['us', 'uk'].map((k) => `<div class="ak-kart ${k}">
          <div class="ak-ad">${AKSAN_AD[k]}</div>
          <div class="ak-ipa ipa">${a[k]}</div>
          <button class="btn ${k === 'us' ? 'mavi' : 'ana'}" data-ak="${k}">🔊 Dinle</button></div>`).join('')}
      </div>
      <button class="btn turuncu tam" id="akIkisi">▶ Önce Amerikan, sonra İngiliz</button>
      <div class="dg-not">💡 ${kacis(a.kural)}</div>
      ${ukVar || Ses.kelimeKaydiVar(a.w, 'uk') ? '' : '<div class="dg-not kucuk">ℹ️ Bu telefonda İngiliz İngilizcesi sesi yüklü değil, bu yüzden İngiliz düğmesi ses çalmaz (yerine Amerikan sesi çalınmaz). Farkı IPA yazımından izle. Android\'de Ayarlar → Metin okuma çıkışı bölümünden "English (United Kingdom)" sesi yüklenebilir.</div>'}`;
    e.govde.querySelectorAll('[data-ak]').forEach((b) => { b.onclick = () => aksanCal(a.w, b.dataset.ak); });
    $('akIkisi').onclick = () => { const no = ++sira; aksanCal(a.w, 'us', 0.8, () => setTimeout(() => { if (no === sira) aksanCal(a.w, 'uk'); }, 600)); };
    const no = sira;
    setTimeout(() => { if (no === sira) $('akIkisi').onclick(); }, 400);
  }

  // ---------- Seviye 11: cümle okuma ----------
  const TON = { dusen: ['↘', 'Ses sonda düşer'], yukselen: ['↗', 'Ses sonda yükselir'] };
  function cumleCiz(a) {
    e.govde.innerHTML = `
      <div class="cm-cumle">${a.k.map((k, i) => `<button class="cm-k ${k.t === 'v' ? 'v' : 'z'}" data-i="${i}">
          <b>${kacis(k.g)}</b>${k.zayif ? `<i class="ipa">${k.zayif}</i>` : ''}</button>${k.durak ? '<span class="cm-durak">‖</span>' : ''}`).join('')}
        <span class="cm-ton ${a.ton}">${TON[a.ton][0]}</span></div>
      <div class="hc-alt">${kacis(a.tr)}</div>
      <div class="hf-dugmeler iki">
        <button class="btn ana" id="cmNormal">🔊 Normal</button>
        <button class="btn turuncu" id="cmYavas">🐢 Yavaş</button>
      </div>
      <div class="cm-aciklama">
        <div><span class="cm-ornek v">KELİME</span> vurgulu: güçlü ve net söyle</div>
        <div><span class="cm-ornek z">kelime</span> vurgusuz: hızlı ve hafif geç${a.k.some((k) => k.zayif) ? '; altındaki IPA cümle içindeki zayıf okunuştur' : ''}</div>
        ${a.k.some((k) => k.durak) ? '<div><span class="cm-durak">‖</span> kısa durak</div>' : ''}
        <div><span class="cm-ton ${a.ton}">${TON[a.ton][0]}</span> ${TON[a.ton][1]}${a.soru ? (a.ton === 'yukselen' ? ' (evet/hayır sorusu)' : ' (soru kelimesiyle başlayan soru)') : ' (düz cümle)'}</div>
      </div>
      <div class="dg-not kucuk">💡 Bir kelimeye dokunursan tek başına okunur; tek başına okunuşun cümle içindekinden farklı (güçlü) olduğunu duyabilirsin.</div>`;
    e.govde.querySelectorAll('.cm-k').forEach((b) => { b.onclick = () => konus(a.k[+b.dataset.i].g.replace(/[^A-Za-z']/g, '').toLowerCase(), 0.85); });
    $('cmNormal').onclick = () => konus(a.en, 0.9);
    $('cmYavas').onclick = () => konus(a.en, 0.6);
    const no = sira;
    setTimeout(() => { if (no === sira) konus(a.en, 0.9); }, 400);
  }

  // ---------- Seviye 4-8 tekrar tablosu ----------
  function tabloGenelCiz() {
    const ogeler = seviyeDersleri(ders.seviye).filter((d) => !d.tekrar).flatMap((d) => d.adimlar);
    const etiket = (a) => a.tur === 'ses' ? `<b>${a.harf}</b><span class="ipa">${a.ses === 'SESSIZ' ? 'okunmaz' : ipaAksan(a)}</span><small>${kacis(a.ornekler[0].w)}</small>`
      : a.tur === 'cift' ? `<b style="font-size:16px">${a.sol.w} / ${a.sag.w}</b><small>${kacis(a.odak)} kısa / uzun</small>`
      : a.tur === 'aksan' ? `<b style="font-size:16px">${a.w}</b><small>${a.us}<br>${a.uk}</small>`
      : a.tur === 'cumle' ? `<b style="font-size:13px;letter-spacing:0">${kacis(a.en)}</b>`
      : a.tur === 'aile' ? `<b style="font-size:18px">-${a.kalip}</b><span class="ipa">${a.ipa}</span><small>${a.kelimeler[0].w}</small>`
      : `<b style="font-size:16px">${a.w}</b><small>${heceParcalari(a.w).length} hece</small>`;
    e.govde.innerHTML = `
      <h2 class="dg-baslik">${kacis(ders.seviyeAd)}</h2>
      <p class="dg-yazi">Bir karta dokun: tekrar gör ve dinle.</p>
      <div class="ses-tablo">${ogeler.map((a, i) => `<button data-i="${i}">${etiket(a)}</button>`).join('')}</div>
      <div class="bl-detay" id="tgDetay">Bir karta dokun.</div>`;
    e.govde.querySelectorAll('.ses-tablo button').forEach((b) => {
      b.onclick = () => {
        const a = ogeler[+b.dataset.i];
        e.govde.querySelectorAll('.ses-tablo button').forEach((x) => x.classList.toggle('secili', x === b));
        const d = $('tgDetay');
        if (a.tur === 'ses') {
          const o = a.ornekler[0];
          d.innerHTML = `<b>${a.harf}</b> → ${a.ses === 'SESSIZ' ? 'okunmaz' : '<span class="ipa">' + ipaAksan(a) + '</span> · ' + kacis(a.tr)}<br>Örnek: <b>${isaretle(o)}</b> (${kacis(o.a)})`;
          if (a.ses === 'SESSIZ' || !sesiCal(a.ses)) konus(o.w.toLowerCase(), 0.85);
        } else if (a.tur === 'cift') {
          d.innerHTML = `<b>${a.sol.w}</b> <span class="ipa">${a.sol.ipa}</span> ⇄ <b>${a.sag.w}</b> <span class="ipa">${a.sag.ipa}</span><br>${kacis(a.aciklama)}`;
          const no = ++sira; konus(a.sol.w.toLowerCase(), 0.75, () => setTimeout(() => { if (no === sira) konus(a.sag.w.toLowerCase(), 0.75); }, 500));
        } else if (a.tur === 'aksan') {
          d.innerHTML = `<b>${a.w}</b> (${kacis(a.a)}) · 🇺🇸 <span class="ipa">${a.us}</span> · 🇬🇧 <span class="ipa">${a.uk}</span><br>${kacis(a.kural)}`;
          const no = ++sira; aksanCal(a.w, 'us', 0.8, () => setTimeout(() => { if (no === sira) aksanCal(a.w, 'uk'); }, 500));
        } else if (a.tur === 'aile') {
          d.innerHTML = `<b>-${a.kalip}</b> <span class="ipa">${a.ipa}</span>: ${a.kelimeler.map((k) => k.w).join(', ')}${a.istisna.length ? '<br>⚠️ Farklı okunan: ' + a.istisna.map((k) => k.w + ' ' + k.ipa).join(', ') : ''}`;
          konus(a.kelimeler[0].w, 0.85);
        } else if (a.tur === 'cumle') {
          d.innerHTML = `${a.k.map((k) => k.t === 'v' ? '<b>' + kacis(k.g.toUpperCase()) + '</b>' : kacis(k.g.toLowerCase()) + (k.zayif ? ' <span class="ipa">' + k.zayif + '</span>' : '')).join(' ')} ${TON[a.ton][0]}<br>${kacis(a.tr)}`;
          konus(a.en, 0.85);
        } else {
          const v = HV[a.w];
          d.innerHTML = `<b>${heceParcalari(a.w).join(' · ')}</b> <span class="ipa">${v.ipa}</span><br>${heceParcalari(a.w).length} hece${heceParcalari(a.w).length > 1 ? ', vurgu ' + (v.vurgu + 1) + '. hecede' : ''}${a.tur !== 'heceleme' && v.duzensiz.length ? '<br>⚠️ ' + kacis(v.duzensiz[0]) : ''}`;
          konus(a.w.toLowerCase(), 0.8);
        }
      };
    });
  }

  // ---------- Seviye 4-8 sınav soruları ----------
  const SORU_CIFT = {
    uzun(a) {
      const uzun = UZUN.includes(a.sol.birimler[a.sol.odak].ses) ? a.sol : a.sag;
      return { tur: 'okuma', L: a.odak, soru: `Hangi kelimede <b>${a.odak}</b> harfi kendi adı gibi (uzun) okunur?`,
        secenekler: karistir([a.sol.w, a.sag.w]).map((x) => ({ m: x, d: x === uzun.w })), aciklama: a.aciklama };
    },
    ipa(a, havuz) {
      const k = karistir([a.sol, a.sag])[0];
      const diger = havuz.flatMap((x) => (x.tur === 'cift' ? [x.sol.w, x.sag.w] : [])).filter((w) => w !== k.w);
      return { tur: 'ses', L: a.odak, soru: `<span class="ipa">${k.ipa}</span> hangi kelimenin okunuşu?`, dinle: () => konus(k.w.toLowerCase(), 0.8),
        secenekler: siklar(k.w, [a.sol.w === k.w ? a.sag.w : a.sol.w, ...diger]), aciklama: `${k.w} = ${k.a}, ${k.ipa}` };
    },
  };
  const SORU_HECE = {
    sayi(a) {
      const n = heceParcalari(a.w).length;
      const adaylar = [n - 1, n + 1, n + 2, n - 2].filter((x) => x > 0).map(String);
      return { tur: 'hece', L: a.w, soru: `<b>${a.w}</b> kaç heceli?`, dinle: () => konus(a.w.toLowerCase(), 0.8),
        secenekler: siklar(String(n), adaylar), aciklama: `${heceParcalari(a.w).join(' · ')} → ${n} hece` };
    },
    vurgu(a) {
      const en = heceParcalari(a.w);
      if (en.length < 2 || new Set(en).size !== en.length) return null;
      const v = HV[a.w];
      return { tur: 'hece', L: a.w, soru: `<b>${a.w}</b> kelimesinde vurgu hangi hecede?`, dinle: () => konus(a.w.toLowerCase(), 0.8),
        secenekler: en.map((h, i) => ({ m: h, d: i === v.vurgu })), aciklama: `Vurgu ${v.vurgu + 1}. hecede: ${en[v.vurgu]} (${v.ipa})` };
    },
    dinle(a, havuz) {
      return { tur: 'dinleme', L: a.w, soru: 'Dinlediğin kelime hangisi?', dinle: () => konus(a.w.toLowerCase(), 0.85),
        secenekler: siklar(a.w, havuz.map((x) => x.w)), aciklama: `${a.w}` };
    },
  };
  const SORU_ZOR = {
    vurgu: (a) => SORU_HECE.vurgu(a),
    dinle: (a, havuz) => SORU_HECE.dinle(a, havuz),
    ipa(a, havuz) {
      const v = HV[a.w];
      return { tur: 'okuma', L: a.w, soru: `<span class="ipa">${v.ipa}</span> hangi kelimenin okunuşu?`, dinle: () => konus(a.w.toLowerCase(), 0.8),
        secenekler: siklar(a.w, havuz.map((x) => x.w)), aciklama: `${a.w}: ${v.duzensiz[0] || v.ipa}` };
    },
    okunmaz(a) {
      const s = HV[a.w].sessiz.filter(([h]) => h.length === 1 && a.w.split(h).length === 2);
      if (!s.length) return null;
      const h = s[0][0];
      return { tur: 'harf', L: a.w, soru: `<b>${a.w}</b> kelimesinde hangi harf okunmaz?`, dinle: () => konus(a.w.toLowerCase(), 0.8),
        secenekler: siklar(h, [...new Set(a.w.split(''))].filter((x) => !HV[a.w].sessiz.some(([y]) => y.includes(x)))), aciklama: `${a.w}: ${h} yazılır ama okunmaz (${HV[a.w].ipa}).` };
    },
  };
  const SORU_COZ = {
    sayi: (a) => SORU_HECE.sayi(a),
    vurgu: (a) => SORU_HECE.vurgu(a),
    dinle: (a, havuz) => SORU_HECE.dinle(a, havuz),
    duzen(a) {
      const v = HV[a.w];
      const d = v.duzensiz.length > 0;
      return { tur: 'okuma', L: a.w, soru: `<b>${a.w}</b> (<span class="ipa">${v.ipa}</span>) öğrendiğin kurallarla tam okunabilir mi?`, dinle: () => konus(a.w.toLowerCase(), 0.8),
        secenekler: [{ m: '✔️ Evet, kurallara uyuyor', d: !d }, { m: '⚠️ Hayır, düzensiz bir kısmı var', d }], aciklama: d ? v.duzensiz[0] : 'Bütün harfler tanıdık kalıplarla okunuyor.' };
    },
  };
  const SORU_AKSAN = {
    hangi(a) {
      const k = Math.random() < 0.5 ? 'us' : 'uk';
      return { tur: 'ses', L: a.w, soru: `<b>${a.w}</b>: <span class="ipa">${a[k]}</span> hangi aksanın okunuşu?`, dinle: () => aksanCal(a.w, k),
        secenekler: [{ m: AKSAN_AD.us, d: k === 'us' }, { m: AKSAN_AD.uk, d: k === 'uk' }], aciklama: `🇺🇸 ${a.us} · 🇬🇧 ${a.uk}. ${a.kural}` };
    },
    dinle(a) {
      if (!Ses.ingilizSesVar()) return null;
      const k = Math.random() < 0.5 ? 'us' : 'uk';
      return { tur: 'dinleme', L: a.w, soru: `Dinlediğin <b>${a.w}</b> hangi aksanla söylendi?`, dinle: () => aksanCal(a.w, k),
        secenekler: [{ m: AKSAN_AD.us, d: k === 'us' }, { m: AKSAN_AD.uk, d: k === 'uk' }], aciklama: `🇺🇸 ${a.us} · 🇬🇧 ${a.uk}` };
    },
    kelime(a, havuz) {
      const k = Math.random() < 0.5 ? 'us' : 'uk';
      return { tur: 'okuma', L: a.w, soru: `${AKSAN_AD[k]}: <span class="ipa">${a[k]}</span> hangi kelime?`, dinle: () => aksanCal(a.w, k),
        secenekler: siklar(a.w, havuz.map((x) => x.w)), aciklama: `${a.w} = ${a.a}` };
    },
  };
  const temizK = (g) => g.replace(/[^A-Za-z']/g, '');
  const SORU_CUMLE = {
    vurgu(a) {
      const v = karistir(a.k.filter((k) => k.t === 'v'))[0];
      const z = [...new Set(a.k.filter((k) => k.t === 'z').map((k) => temizK(k.g).toLowerCase()))];
      if (!v || !z.length) return null;
      return { tur: 'okuma', L: a.en, soru: `“${kacis(a.en)}” cümlesinde hangi kelime <b>vurgulu</b> söylenir?`, dinle: () => konus(a.en, 0.85),
        secenekler: siklar(temizK(v.g).toLowerCase(), z), aciklama: 'Anlam taşıyan kelimeler (isim, fiil, sıfat, zarf) vurgulu; a, the, to, of gibi yardımcı kelimeler vurgusuzdur.' };
    },
    zayif(a) {
      const k = karistir(a.k.filter((x) => x.zayif))[0];
      if (!k) return null;
      const w = temizK(k.g).toLowerCase();
      return { tur: 'ses', L: a.en, soru: `“${kacis(a.en)}” cümlesinde <b>${w}</b> nasıl okunur?`, dinle: () => konus(a.en, 0.85),
        secenekler: karistir([{ m: k.zayif + ' (zayıf)', d: true }, { m: k.guclu + ' (güçlü)', d: false }]), aciklama: `Cümle içinde vurgusuz olduğu için zayıf okunur: ${k.zayif}. Tek başına ya da vurgulandığında ${k.guclu}.` };
    },
    ton(a) {
      return { tur: 'dinleme', L: a.en, soru: `“${kacis(a.en)}” cümlesinin sonunda ses ne olur?`, dinle: () => konus(a.en, 0.85),
        secenekler: [{ m: '↘ Düşer', d: a.ton === 'dusen' }, { m: '↗ Yükselir', d: a.ton === 'yukselen' }],
        aciklama: a.ton === 'yukselen' ? 'Evet/hayır sorularının sonunda ses yükselir.' : a.soru ? 'Soru kelimesiyle (WHAT, WHERE…) başlayan sorularda ses sonda düşer.' : 'Düz cümlelerin sonunda ses düşer.' };
    },
    durak(a) {
      const i = a.k.findIndex((k) => k.durak);
      if (i < 0 || a.k.filter((k) => k.durak).length !== 1) return null;
      const dogru = temizK(a.k[i].g);
      const diger = a.k.filter((k, j) => j !== i && j < a.k.length - 1).map((k) => temizK(k.g));
      return { tur: 'okuma', L: a.en, soru: `“${kacis(a.en.replace(/,/g, ''))}” cümlesinde hangi kelimeden sonra kısa bir durak yapılır?`, dinle: () => konus(a.en, 0.8),
        secenekler: siklar(dogru, diger), aciklama: `Virgülde durulur: ${kacis(a.en)}` };
    },
    dinle(a, havuz) {
      return { tur: 'dinleme', L: a.en, soru: 'Dinlediğin cümle hangisi?', dinle: () => konus(a.en, 0.85),
        secenekler: siklar(a.en, havuz.map((x) => x.en)), aciklama: kacis(a.en) };
    },
  };
  const SORU_SESSIZ = {
    hangi(a) {
      const o = karistir(a.ornekler)[0];
      const harfler = [...new Set(o.w.split(''))];
      return { tur: 'harf', L: a.harf, soru: `<b>${kacis(o.w)}</b> kelimesinde hangi harf okunmaz?`, dinle: () => konus(o.w.toLowerCase(), 0.8),
        secenekler: siklar(a.harf, harfler), aciklama: `${o.w}: ${a.harf} yazılır ama okunmaz (${o.ipa}).` };
    },
  };

  // ---------- Kelime aileleri ----------
  const aileVurgu = (w, kalip) => kacis(w.slice(0, w.length - kalip.length)) + '<em>' + kacis(kalip) + '</em>';
  function aileCiz(a) {
    e.govde.innerHTML = `
      <div class="ai-ust"><span class="ai-kalip">-${kacis(a.kalip)}</span><span class="ipa ai-ipa">${a.ipa}</span></div>
      ${a.not ? `<div class="dg-not">💡 ${kacis(a.not)}</div>` : ''}
      <div class="ai-liste">${a.kelimeler.map((k, i) => `<button class="ai-k" data-i="${i}">
        <b>${aileVurgu(k.w, a.kalip)}</b><span class="ipa">${k.ipa}</span><small>${kacis(k.a)}</small></button>`).join('')}</div>
      ${a.istisna.length ? `<div class="ai-bas">⚠️ Aynı yazım, farklı ses</div>
      <div class="ai-liste istisna">${a.istisna.map((k, i) => `<button class="ai-k" data-x="${i}">
        <b>${aileVurgu(k.w, a.kalip)}</b><span class="ipa">${k.ipa}</span><small>${kacis(k.a)} · ${kacis(k.not)}</small></button>`).join('')}</div>` : ''}
      <button class="btn turuncu tam" id="aiHepsi">▶ Aileyi sırayla dinle</button>`;
    e.govde.querySelectorAll('.ai-k').forEach((b) => {
      b.onclick = () => { const k = b.dataset.x != null ? a.istisna[+b.dataset.x] : a.kelimeler[+b.dataset.i]; konus(k.w, 0.85); };
    });
    $('aiHepsi').onclick = () => {
      const no = ++sira;
      const l = a.kelimeler.map((k) => k.w);
      let i = 0;
      const sonraki = () => { if (no !== sira || i >= l.length) return; konus(l[i++], 0.85, () => setTimeout(sonraki, 500)); };
      sonraki();
    };
    const no = sira;
    setTimeout(() => { if (no === sira) $('aiHepsi').onclick(); }, 400);
  }
  const SORU_AILE = {
    hangi(a, havuz) {
      const k = karistir(a.kelimeler)[0];
      const diger = havuz.filter((x) => x !== a).flatMap((x) => x.kelimeler.map((y) => y.w)).filter((w) => !w.endsWith(a.kalip));
      return { tur: 'okuma', L: a.kalip, soru: `Hangi kelime <b>-${a.kalip}</b> ailesinden (<span class="ipa">${a.ipa}</span>)?`, dinle: () => konus(k.w, 0.85),
        secenekler: siklar(k.w, diger), aciklama: `${k.w}: ${k.ipa}, ${k.a}` };
    },
    ipa(a, havuz) {
      const k = karistir(a.kelimeler)[0];
      const diger = havuz.flatMap((x) => x.kelimeler.map((y) => y.w));
      return { tur: 'ses', L: a.kalip, soru: `<span class="ipa">${k.ipa}</span> hangi kelimenin okunuşu?`, dinle: () => konus(k.w, 0.85),
        secenekler: siklar(k.w, diger), aciklama: `${k.w} = ${k.a}` };
    },
    istisna(a) {
      if (!a.istisna.length) return null;
      const x = karistir(a.istisna)[0];
      return { tur: 'okuma', L: a.kalip, soru: `Hangisi <b>-${a.kalip}</b> ailesinin çoğunluğu gibi (<span class="ipa">${a.ipa}</span>) okunmaz?`, dinle: () => konus(x.w, 0.85),
        secenekler: karistir([{ m: x.w, d: true }, ...karistir(a.kelimeler).slice(0, 2).map((k) => ({ m: k.w, d: false }))]), aciklama: `${x.w}: ${x.ipa}. ${x.not}` };
    },
    dinle(a, havuz) {
      const k = karistir(a.kelimeler)[0];
      return { tur: 'dinleme', L: a.kalip, soru: 'Dinlediğin kelime hangisi?', dinle: () => konus(k.w, 0.85),
        secenekler: siklar(k.w, havuz.flatMap((x) => x.kelimeler.map((y) => y.w))), aciklama: `${k.w}: ${k.ipa}` };
    },
  };

  // ---------- Uygula: dinle, kendin söyle, kaydını dinle ----------
  // Kayıt yalnızca bu ekranda bellekte tutulur; hiçbir yere gönderilmez, kaydedilmez. Puan verilmez.
  function uygulamaOgeleri(d) {
    if (d.seviye === 1 && d.harfler) {
      const h = A.harfler[d.harfler[0]];
      return [{ metin: d.harfler[0] + '.', goster: d.harfler[0] + ' (harfin adı)', ipa: aksan() === 'uk' ? h.ad_uk : h.ad_us },
        ...h.sesler.flatMap((s) => s.ornekler.slice(0, 1)).slice(0, 3).map((o) => ({ metin: o.w, goster: o.w, ipa: o.ipa }))];
    }
    const out = [];
    const ekle = (w, ipa) => { if (w && !out.some((x) => x.metin === w)) out.push({ metin: w, goster: w, ipa: ipa || (VERI_H[w] || {}).ipa || '' }); };
    (d.adimlar || []).forEach((a) => {
      if (a.tur === 'ses') a.ornekler.slice(0, 1).forEach((o) => ekle(o.w, o.ipa));
      else if (a.tur === 'birlestir') ekle(a.w, a.ipa);
      else if (a.tur === 'cift') { ekle(a.sol.w, a.sol.ipa); ekle(a.sag.w, a.sag.ipa); }
      else if (a.tur === 'aile') a.kelimeler.slice(0, 1).forEach((k) => ekle(k.w, k.ipa));
      else if (a.tur === 'aksan') ekle(a.w, a[aksan()]);
      else if (a.tur === 'cumle') out.push({ metin: a.en, goster: a.en, ipa: '' });
      else if (a.w) ekle(a.w);
    });
    return out.slice(0, 4);
  }
  const VERI_H = window.HECELER || {};
  let kayitci = null, kayitParca = [], kayitSes = {};
  function kayitDurdur() { try { if (kayitci && kayitci.state !== 'inactive') kayitci.stop(); } catch (x) {} }
  function uygulaCiz() {
    const ogeler = uygulamaOgeleri(ders);
    const kayitOlur = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    kayitSes = {};
    e.govde.innerHTML = `
      <h2 class="dg-baslik">Şimdi sen söyle</h2>
      <p class="dg-yazi">Önce dinle, sonra yüksek sesle kendin söyle. ${kayitOlur ? 'Sesini kaydedip doğrusuyla karşılaştırabilirsin.' : ''}</p>
      <div class="uy-liste">${ogeler.map((o, i) => `
        <div class="uy-oge">
          <div class="uy-metin"><b${o.metin.length > 14 ? ' class="uzun"' : ''}>${kacis(o.goster)}</b>${o.ipa ? `<span class="ipa">${o.ipa}</span>` : ''}</div>
          <div class="uy-dugmeler">
            <button class="btn ana" data-dinle="${i}">🔊 Dinle</button>
            ${kayitOlur ? `<button class="btn turuncu" data-kaydet="${i}">🎙️ Kaydet</button>
            <button class="btn acik" data-kendin="${i}" disabled>▶ Kendini dinle</button>` : ''}
          </div>
        </div>`).join('')}</div>
      <div class="dg-not kucuk">${kayitOlur ? '🔒 Kaydın yalnızca bu ekranda tutulur, hiçbir yere gönderilmez ve puanlanmaz. Puanlı telaffuz değerlendirmesi Pratik sekmesindedir.' : 'ℹ️ Bu cihaz ses kaydını desteklemiyor; dinleyip yüksek sesle tekrar etmen yeterli.'}</div>`;
    e.govde.querySelectorAll('[data-dinle]').forEach((b) => { b.onclick = () => { const o = ogeler[+b.dataset.dinle]; konus(o.metin, 0.85); }; });
    e.govde.querySelectorAll('[data-kendin]').forEach((b) => { b.onclick = () => { const u = kayitSes[b.dataset.kendin]; if (u) { Ses.kes(); new Audio(u).play().catch(() => {}); } }; });
    e.govde.querySelectorAll('[data-kaydet]').forEach((b) => {
      b.onclick = async () => {
        const i = b.dataset.kaydet;
        if (kayitci && kayitci.state === 'recording') { kayitDurdur(); return; }
        Ses.kes();
        let akis;
        try { akis = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (x) { bilgi('Mikrofon izni verilmedi.'); return; }
        kayitParca = [];
        kayitci = new MediaRecorder(akis);
        kayitci.ondataavailable = (ev) => { if (ev.data.size) kayitParca.push(ev.data); };
        kayitci.onstop = () => {
          akis.getTracks().forEach((t) => t.stop());
          if (kayitSes[i]) URL.revokeObjectURL(kayitSes[i]);
          kayitSes[i] = URL.createObjectURL(new Blob(kayitParca, { type: kayitci.mimeType || 'audio/webm' }));
          b.textContent = '🎙️ Yeniden kaydet'; b.classList.remove('kayitta');
          const k = e.govde.querySelector(`[data-kendin="${i}"]`); if (k) { k.disabled = false; k.onclick(); }
        };
        kayitci.start();
        b.textContent = '⏹ Durdur'; b.classList.add('kayitta');
        setTimeout(kayitDurdur, 6000); // en fazla 6 saniye
      };
    });
  }

  // ---------- Öğrenme aşaması göstergesi: Öğren → Dinle → Anla → Uygula → Test et ----------
  const ASAMALAR = ['Öğren', 'Dinle', 'Anla', 'Uygula', 'Test et'];
  function asamaGostergesi(tur) {
    const simdi = tur === 'giris' ? [0] : tur === 'uygula' ? [3] : tur === 'sinav' || tur === 'sonuc' ? [4] : [1, 2];
    return `<div class="asama" role="list" aria-label="Öğrenme aşaması">${ASAMALAR.map((x, i) => `<span class="${simdi.includes(i) ? 'simdi' : i < Math.min(...simdi) ? 'gecti' : ''}">${x}</span>`).join('')}</div>`;
  }

  // ---------- Seviye 2-3 sınav soruları ----------
  // Doğru cevap + farklı yanlışlardan 4 şık
  function siklar(dogru, adaylar, bicim = (x) => x) {
    const yanlis = [...new Set(karistir(adaylar).filter((x) => x !== dogru))].slice(0, 3);
    return karistir([dogru, ...yanlis]).map((x) => ({ m: bicim(x), d: x === dogru }));
  }
  const ipaBicim = (x) => '<span class="ipa">' + x + '</span>';
  const SORU2 = {
    // Örnek kelimede turuncu harf hangi sesi veriyor?
    ses(a, havuz) {
      const o = karistir(a.ornekler)[0];
      const adaylar = havuz.map(ipaAksan);
      if (a.harf.length === 1 && A.harfler[a.harf]) adaylar.push(A.harfler[a.harf].ad_us);
      return { tur: 'ses', L: a.harf, soru: `<b>${isaretle(o)}</b> kelimesinde turuncu harf hangi sesi veriyor?`, dinle: () => konus(o.w.toLowerCase(), 0.85),
        secenekler: siklar(ipaAksan(a), adaylar, ipaBicim), aciklama: `${o.w}: ${a.harf} → ${ipaAksan(a)} (${a.tr}).` };
    },
    // Bu ses hangi kelimede var?
    kelime(a, havuz) {
      const o = karistir(a.ornekler)[0];
      const yabanci = havuz.flatMap((x) => x.ornekler).filter((x) => !x.b.some((b) => b[1] === a.ses)).map((x) => x.w);
      if (yabanci.length < 3) return null;
      return { tur: 'ses', L: a.harf, soru: `<span class="ipa">${ipaAksan(a)}</span> (${kacis(a.tr)}) sesi hangi kelimede var?`,
        secenekler: siklar(o.w, yabanci), aciklama: `${o.w} kelimesinde ${a.harf} → ${ipaAksan(a)}.` };
    },
    // Dinlediğin kelimeyi seç
    dinle(a, havuz) {
      const o = karistir(a.ornekler)[0];
      return { tur: 'dinleme', L: a.harf, soru: 'Dinlediğin kelime hangisi?', dinle: () => konus(o.w.toLowerCase(), 0.85),
        secenekler: siklar(o.w, havuz.flatMap((x) => x.ornekler.map((y) => y.w))), aciklama: `${o.w} = ${o.a}` };
    },
    // Kelime hangi sesle başlıyor?
    bas(a, havuz) {
      const o = karistir(a.ornekler)[0];
      const ilk = o.b.find((b) => b[1]);
      return { tur: 'ses', L: a.harf, soru: `<b>${kacis(o.w)}</b> hangi sesle başlıyor?`, dinle: () => konus(o.w.toLowerCase(), 0.85),
        secenekler: siklar(ilk[2], havuz.flatMap((x) => x.ornekler.flatMap((y) => y.b.filter((b) => b[1]).map((b) => b[2]))), ipaBicim),
        aciklama: `${o.w} ilk sesi: ${ilk[0]} → ${ilk[2]}.` };
    },
    // Kısa mı, uzun mu, zayıf mı?
    tur(a) {
      const m = /kısa|uzun|vurgusuz/.exec(a.etiket || '');
      if (!m || a.harf.length !== 1) return null;
      const dogru = { kısa: 'kısa ses', uzun: 'uzun ses (harfin adı gibi)', vurgusuz: 'zayıf ses /ə/' }[m[0]];
      const o = karistir(a.ornekler)[0];
      return { tur: 'okuma', L: a.harf, soru: `<b>${isaretle(o)}</b> kelimesindeki turuncu ${a.harf} nasıl okunur?`, dinle: () => konus(o.w.toLowerCase(), 0.85),
        secenekler: ['kısa ses', 'uzun ses (harfin adı gibi)', 'zayıf ses /ə/'].map((x) => ({ m: x, d: x === dogru })),
        aciklama: `${o.w}: ${a.harf} → ${ipaAksan(a)}, ${dogru}.` };
    },
  };
  const SORU3 = {
    // Sesler birleşince hangi kelime olur?
    formul(a, havuz) {
      return { tur: 'okuma', L: a.w, soru: `<span class="ipa">${a.birimler.filter((b) => b.ses).map((b) => b.ipa).join(' + ')}</span><br>Bu sesler birleşince hangi kelime olur?`,
        secenekler: siklar(a.w, havuz.map((x) => x.w)), aciklama: `${a.w} = ${a.a}` };
    },
    dinle(a, havuz) {
      return { tur: 'dinleme', L: a.w, soru: 'Dinlediğin kelime hangisi?', dinle: () => konus(a.w.toLowerCase(), 0.85),
        secenekler: siklar(a.w, havuz.map((x) => x.w)), aciklama: `${a.w} = ${a.a}` };
    },
    // Eksik sesli harfi bul
    eksik(a) {
      const i = a.birimler.findIndex((b) => /^[AEIOU]$/.test(b.g));
      if (i < 0) return null;
      const once = a.birimler.slice(0, i).map((b) => b.g).join(''), sonra = a.birimler.slice(i + 1).map((b) => b.g).join('');
      return { tur: 'harf', L: a.w, soru: `Eksik harfi bul: <b class="eksik">${once}_${sonra}</b><br><small>${kacis(a.a)} · <span class="ipa">${a.ipa}</span></small>`,
        dinle: () => konus(a.w.toLowerCase(), 0.85), secenekler: siklar(a.birimler[i].g, ['A', 'E', 'I', 'O', 'U']), aciklama: `${a.w}: ${a.birimler[i].g} → ${a.birimler[i].ipa}` };
    },
    // Kelime hangi sesle bitiyor?
    son(a, havuz) {
      const s = [...a.birimler].reverse().find((b) => b.ses);
      return { tur: 'ses', L: a.w, soru: `<b>${a.w}</b> hangi sesle bitiyor?`, dinle: () => konus(a.w.toLowerCase(), 0.85),
        secenekler: siklar(s.ipa, havuz.flatMap((x) => x.birimler.filter((b) => b.ses).map((b) => b.ipa)), ipaBicim), aciklama: `${a.w} son sesi: ${s.g} → ${s.ipa}.` };
    },
  };
  function sinavHazirla23() {
    const d = ders;
    const tum = seviyeDersleri(d.seviye).filter((x) => !x.tekrar).flatMap((x) => x.adimlar);
    const dersin = d.tekrar ? tum : d.adimlar;
    const havuz = d.tekrar ? tum : [...dersin, ...karistir(tum.filter((x) => !dersin.includes(x))).slice(0, 4)];
    const uretici = (a) => (a.tur === 'aile' ? SORU_AILE : a.tur === 'cift' ? SORU_CIFT : a.tur === 'heceleme' ? SORU_HECE : a.tur === 'zor' ? SORU_ZOR : a.tur === 'coz' ? SORU_COZ
      : a.tur === 'aksan' ? SORU_AKSAN : a.tur === 'cumle' ? SORU_CUMLE : a.tur === 'birlestir' ? SORU3
      : a.ses === 'SESSIZ' ? { ...SORU_SESSIZ, dinle: SORU2.dinle } : SORU2);
    const ayniTur = (a) => havuz.filter((x) => x.tur === a.tur);
    const hedef = d.tekrar ? 12 : Math.min(10, Math.max(6, dersin.length * 2));
    const out = [];
    const liste_ = karistir(dersin);
    for (let deneme = 0; out.length < hedef && deneme < 300; deneme++) {
      const a = liste_[deneme % liste_.length];
      const G = uretici(a);
      const t = Object.keys(G)[Math.floor(Math.random() * Object.keys(G).length)];
      const q = G[t](a, ayniTur(a));
      if (q && q.secenekler.length >= 2 && q.secenekler.filter((o) => o.d).length === 1) out.push(q);
    }
    return karistir(out);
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
      // Tek harfli derste o harften dört soru türünün hepsi + önceki iki harften birer tekrar sorusu;
      // çok harfli derste her harften iki farklı soru türü
      const tek = d.harfler.length === 1;
      d.harfler.forEach((L) => (tek ? turler : karistir(turler).slice(0, 2)).forEach((t) => liste.push(SORU[t](L, karistir(havuz).concat(d.harfler)))));
      if (tek) {
        const i = HARFLER.indexOf(d.harfler[0]);
        HARFLER.slice(Math.max(0, i - 2), i).forEach((L) => liste.push(SORU[karistir(turler)[0]](L, karistir(HARFLER).slice(0, 6).concat(L))));
      }
    }
    return karistir(liste);
  }

  function sinavBasla() {
    sorular = ders.seviye === 1 ? sinavHazirla() : sinavHazirla23();
    soruNo = 0; ilkSonuc = []; tekrarKuyrugu = [];
    soruCiz();
  }

  // Uzun seçenekler (uzun kelime, cümle) küçük ekranda taşmasın
  function secenekBoyu(sec) {
    const n = Math.max(...sec.map((o) => o.m.replace(/<[^>]+>/g, '').length));
    return n > 18 ? 'tek' : n > 8 ? 'uzun' : '';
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
      <div class="sn-secenekler ${secenekBoyu(s.secenekler)}">${s.secenekler.map((o, i) => `<button class="sn-secenek" data-i="${i}">${o.m}</button>`).join('')}</div>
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
          IL.soruSonucu(s.tur, o.d, ders.seviye === 1 ? s.L : null);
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
      <div class="dg-yazi" style="color:var(--soluk)">${kacis(ders.ad)}</div>
      <div class="sn-skor">%${yuzde}</div>
      <p class="dg-yazi">${dogru} / ${ilkSonuc.length} soruyu ilk denemede doğru cevapladın. ${gecti ? '' : 'Dersi geçmek için en az %' + BARAJ + ' gerekiyor.'}</p>
      ${hatalar.length ? '<div class="dg-not">Tekrar etmen gerekenler: <b>' + hatalar.map(kacis).join(', ') + '</b>.' + (ders.seviye === 1 ? ' Bunlar alfabe tekrar dersinde öne alınacak.' : '') + '</div>' : ''}
      <div class="sn-dugmeler">
        ${gecti && sonraki && sonraki.id !== ders.id ? `<button class="btn ana tam" id="snSonraki">▶ Sıradaki ders: ${kacis(sonraki.ad)}</button>` : ''}
        ${gecti && sonraki && sonraki.bolum !== ders.bolum ? `<div class="dg-not">🎓 ${kacis(ders.bolumAd)} bölümü tamamlandı! Sıradaki: Bölüm ${sonraki.bolum} · ${kacis(sonraki.bolumAd)}.</div>` : ''}
        ${gecti && !sonraki ? '<div class="dg-not">🏆 Tebrikler! 5 bölümün hepsini bitirdin. Artık yeni kelimeleri kendi başına okuyabilirsin. Kelimeler ve günlük tekrarla devam et.</div>' : ''}
        ${!gecti ? '<button class="btn turuncu tam" id="snHarfler">📖 Dersi tekrar gözden geçir</button><button class="btn ana tam" id="snYeniden">🔁 Sınavı tekrar çöz</button>' : ''}
        <button class="btn acik tam" id="snDersler">Derslere dön</button>
      </div>`;
    const b = (id, f) => { const x = $(id); if (x) x.onclick = f; };
    b('snSonraki', () => { const id = sonraki.id; const k = kapaninca; kapaninca = null; kapatIc(); window.Katman.kapandi(() => ac(id, k)); });
    b('snHarfler', () => { adim = 1; goster(); });
    b('snYeniden', () => { adim = adimlar.findIndex((a) => a.tur === 'sinav'); goster(); });
    b('snDersler', () => { kapatIc(); window.Katman.kapandi(() => { if (window.Uygulama) window.Uygulama.git('dersler'); }); });
  }

  window.Dersler = { liste, durum, siradaki, ac, seviyeDersleri, baraj: BARAJ, kilitli: KILITLI,
    // Otomatik test için: bir dersin sınav sorularını üretir (ekranı değiştirmez)
    _cevap() { const s = soruNo >= sorular.length ? tekrarKuyrugu[soruNo - sorular.length] : sorular[soruNo]; return s ? s.secenekler.findIndex((o) => o.d) : -1; },
    _sinav(id) { const eski = ders; ders = liste().find((x) => x.id === id); const q = ders.seviye === 1 ? sinavHazirla() : sinavHazirla23(); ders = eski; return q; } };
})();
