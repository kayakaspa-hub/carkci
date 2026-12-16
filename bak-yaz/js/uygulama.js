// İngilizce Telaffuz — uygulama kabuğu: alt menü (Ana Sayfa, Dersler, Kelimeler, Pratik, İlerleme) ve ekranlar.
// Ekranlar adres çubuğundaki #ana, #dersler... ile seçilir; telefonun geri tuşu önceki sekmeye döner.
(() => {
  'use strict';
  const { $, kacis } = window.Ortak;
  const IL = window.Ilerleme;
  const VERI = window.HECELER || {};
  const BOLUMLER = window.BOLUMLER;
  const OYUN_KELIMELERI = BOLUMLER.flat().map((x) => x[0]);
  // Oyunda olmayan kısa deneme kelimeleri (CAT, DOG...): yalnızca "anlam" alanı olanlar
  const KISA = Object.keys(VERI).filter((w) => VERI[w].anlam);
  const TUM = [...KISA, ...OYUN_KELIMELERI];

  const SEKMELER = [
    ['ana', '🏠', 'Ana Sayfa'], ['dersler', '🎓', 'Dersler'], ['kelimeler', '📖', 'Kelimeler'], ['pratik', '🎤', 'Pratik'], ['ilerleme', '📊', 'İlerleme'],
  ];

  // Müfredat (dersler sonraki aşamalarda sırayla açılacak)
  const MUFREDAT = [
    ['İngilizce alfabesi', '26 harf, büyük-küçük yazılış ve harflerin İngilizce adları.'],
    ['Harflerin sesleri', 'Harfin adı ile kelimedeki sesi farklıdır: kısa-uzun sesliler, schwa.'],
    ['Sesleri birleştirme', 'C + A + T = CAT: sesleri tek tek birleştirip kelime okuma.'],
    ['Sesli harf kalıpları', 'Açık-kapalı hece, silent E: CAP / CAPE, KIT / KITE.'],
    ['İki harfin oluşturduğu sesler', 'SH, CH, TH (iki sesi), PH, NG, CK, WH, QU.'],
    ['Karmaşık harf birleşimleri', 'IGH, TCH, DGE, EIGH, OUGH ve aynı yazımın farklı sesleri.'],
    ['Heceleme ve vurgu', 'Tek, iki ve çok heceli kelimeler; vurgulu hece.'],
    ['Okunmayan harfler', 'KNIFE, WRITE, HOUR, LAMB, ISLAND.'],
    ['Zor kelimeler', 'LANGUAGE, BEAUTIFUL, KNOWLEDGE, THROUGH, ENOUGH.'],
    ['Amerikan ve İngiliz İngilizcesi', 'İki aksanın farkları ve farklı IPA gösterimleri.'],
    ['Cümle okuma', 'Kelime ve cümle vurgusu, ritim, tonlama, duraklama.'],
    ['Bağımsız okuma', 'Daha önce görmediğin kelimeleri kurallarla çözümleme.'],
  ];

  const BECERILER = [
    ['harf', 'Harf bilgisi', 'Harf adları, büyük-küçük harf, eksik harf'],
    ['ses', 'Ses bilgisi', 'Harfin kelime içindeki sesi'],
    ['okuma', 'Okuma', 'Doğru okunuşu seçme'],
    ['hece', 'Heceleme', 'Heceleri sıraya koyma'],
    ['dinleme', 'Dinleme', 'Duyulan harfi ya da heceyi seçme'],
    ['soyleme', 'Söyleme', 'Telefonun ses tanıması kelimeyi anladı mı (telaffuz puanı değildir)'],
  ];

  const ekranlar = $('ekranlar');
  const menu = $('altMenu');
  menu.innerHTML = SEKMELER.map(([id, i, ad]) => '<button data-s="' + id + '"><span class="i">' + i + '</span>' + ad + '</button>').join('');
  menu.querySelectorAll('button').forEach((b) => { b.onclick = () => git(b.dataset.s); });

  const sekme = () => { const h = location.hash.slice(1); return SEKMELER.some((s) => s[0] === h) ? h : 'ana'; };
  function git(id) { if (sekme() === id) { ciz(); ekranlar.scrollTop = 0; } else location.hash = id; }
  window.addEventListener('hashchange', () => { ciz(); ekranlar.scrollTop = 0; });

  const siradaki = () => OYUN_KELIMELERI.find((w) => IL.durum(w) !== 'ogrenildi') || null;
  const durumIkon = (w) => ({ ogrenildi: '<span title="Öğrenildi">✅</span>', tekrar: '<span title="Tekrar">🔁</span>', incelendi: '<span title="İncelendi">👁️</span>' }[IL.durum(w)] || '');
  const yuzde = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  // Telaffuz değerlendirmesi: bitince listedeki sonraki kelimeye geçilebilir
  function telaffuzBaslat(w) {
    const i = OYUN_KELIMELERI.indexOf(w);
    const sonraki = OYUN_KELIMELERI[i + 1];
    window.Telaffuz.ac(w, { kapaninca: ciz, sonraki: sonraki ? () => telaffuzBaslat(sonraki) : null });
  }

  function dersAc(w, deneme) {
    window.Ders.ac(w, { deneme, kapaninca: ciz });
  }

  // ---------- Ekranlar ----------
  const EKRAN = {
    ana() {
      const oz = IL.ozet(OYUN_KELIMELERI);
      const s = siradaki();
      const v = s && VERI[s];
      const b = s && window.Ders.bilgiler(s);
      const tekrar = IL.tekrarListesi().length;
      const D = window.Dersler;
      const dl = D.liste();
      const biten = dl.filter((d) => D.durum(d.id) === 'tamam').length;
      const sd = D.siradaki();
      let sdHarf = '', sdIpa = '';
      if (sd && sd.seviye === 1) { sdHarf = sd.tekrar ? 'A–Z' : sd.harfler[0] + ' ' + sd.harfler[0].toLowerCase(); sdIpa = sd.tekrar ? '' : window.ALFABE.harfler[sd.harfler[0]].ad_us; }
      else if (sd && !sd.tekrar && sd.adimlar[0].tur === 'ses') { sdHarf = sd.adimlar[0].harf; sdIpa = sd.adimlar[0].ipa_us; }
      else if (sd && !sd.tekrar && sd.adimlar[0].tur === 'cumle') { sdHarf = '💬'; sdIpa = ''; }
      else if (sd && !sd.tekrar) {
        const a0 = sd.adimlar[0];
        sdHarf = a0.w || (a0.sol ? a0.sol.w + ' / ' + a0.sag.w : '');
        sdIpa = a0.tur === 'coz' ? '' : a0.ipa || a0.us || (a0.sol ? '' : (window.HECELER[a0.w] || {}).ipa || '');
      }
      else if (sd) sdHarf = '🔁';
      const svBiten = sd ? D.seviyeDersleri(sd.seviye).filter((d) => D.durum(d.id) === 'tamam').length : 0;
      const svToplam = sd ? D.seviyeDersleri(sd.seviye).length : 0;
      return `
        <div><div class="ust-selam">Merhaba 👋</div>
          <h1 class="ust-baslik">${oz.incelenen ? 'İngilizce öğrenmeye devam et!' : 'İngilizce okumaya başla!'}</h1></div>
        <div class="kartK">
          <div style="display:flex;justify-content:space-between;font-weight:900"><span>Öğrenme ilerlemen</span><span>%${yuzde(biten, dl.length)}</span></div>
          <div class="cubuk" style="margin:10px 0 8px"><span style="width:${yuzde(biten, dl.length)}%"></span></div>
          <div class="not" style="text-align:center">${sd ? `Seviye ${sd.seviye}: ${kacis(sd.seviyeAd)} · ${svBiten} / ${svToplam} ders` : 'Hazır derslerin hepsi bitti'} · toplam ${biten} / ${dl.length} ders<br>${oz.ogrenilen} / ${oz.toplam} kelime öğrenildi</div>
        </div>
        ${sd ? `
        <div class="kartK vurgulu">
          <span class="etiket yesil">★ Sıradaki ders</span>
          <div style="display:flex;gap:12px;align-items:center;margin:12px 0 14px">
            <div style="flex:1;min-width:0">
              <div class="not" style="font-weight:900">Seviye ${sd.seviye} · Ders ${sd.no} / ${sd.toplam}</div>
              <div style="font-size:21px;font-weight:900;line-height:1.2">${kacis(sd.ad)}</div>
              <div class="not">${sd.tekrar ? 'Seviyeyi tekrar et ve seviye sınavını çöz.' : sd.seviye === 1 ? 'Harflerin adını ve kelime içindeki seslerini öğren.' : kacis(sd.giris)}</div>
            </div>
            <div style="flex:0 0 auto;min-width:92px;background:var(--kart);border:1px solid var(--cizgi);border-radius:18px;padding:10px 12px;text-align:center;box-shadow:var(--golge)">
              <div style="font-size:${sdHarf.length > 4 ? 24 : 36}px;font-weight:900;color:var(--mor-koyu);line-height:1.1">${sdHarf}</div>
              ${sdIpa ? `<div class="ipa" style="font-weight:800;color:var(--mor-koyu)">${sdIpa}</div>` : ''}
            </div>
          </div>
          <button class="btn ana tam" data-dersac="${sd.id}">▶ Derse başla</button>
        </div>` : `
        <div class="kartK vurgulu"><span class="etiket yesil">✓ Hazır derslerin hepsi tamamlandı</span>
          <p class="ekran-alt" style="margin-top:8px">${D.liste().length && D.liste().every((d) => D.durum(d.id) === 'tamam') ? '12 seviyenin hepsini bitirdin! Kelimeler ve günlük tekrarlarla devam edebilirsin.' : 'Sonraki seviyeler hazırlanıyor; o zamana kadar kelime çalışmalarına ve tekrarlara devam edebilirsin.'}</p></div>`}
        ${s ? `
        <div class="kartK">
          <span class="etiket mor">📖 Sıradaki kelime</span>
          <div style="display:flex;gap:12px;align-items:center;margin:12px 0 14px">
            <div style="flex:1;min-width:0">
              <div style="font-size:26px;font-weight:900;letter-spacing:1px;overflow-wrap:anywhere">${s}</div>
              <div style="font-size:18px;font-weight:900;color:var(--turuncu)">${kacis(b.anlam)}</div>
              <div class="not">Dinle, hecele, harflerini incele, sonra kendini dene.</div>
            </div>
            <div class="ipa" style="flex:0 0 auto;max-width:45%;background:var(--mor-zemin);border-radius:16px;padding:12px 10px;font-weight:700;color:var(--mor-koyu);font-size:16px;text-align:center">${kacis(v.ipa)}</div>
          </div>
          <button class="btn acik tam" data-ders="${s}">Kelimeyi aç</button>
        </div>` : `
        <div class="kartK vurgulu bos">🎉 Listedeki bütün kelimeleri öğrendin!</div>`}
        <div class="izgara">
          <button class="kisayol" data-git="kelimeler"><span class="i">📚</span><span><b>Kelime Hazinesi</b><small>${TUM.length} kelimeyi incele</small></span></button>
          <button class="kisayol" data-git="pratik"><span class="i">🎤</span><span><b>Telaffuz Çalışması</b><small>Dinle ve söyle</small></span></button>
          <button class="kisayol" data-git="pratik"><span class="i">🔁</span><span><b>Günlük Tekrar</b><small>${tekrar ? tekrar + ' kelime bekliyor' : 'Bekleyen yok'}</small></span></button>
          <button class="kisayol" data-git="ilerleme"><span class="i">📊</span><span><b>İlerlemem</b><small>Başarı durumunu gör</small></span></button>
        </div>
        `;
    },

    dersler() {
      const D = window.Dersler;
      const dl = D.liste();
      const seviyeler = [...new Set(dl.map((d) => d.seviye))];
      const ikon = { tamam: '✅', acik: '▶', kilitli: '🔒' };
      const kart = (no) => {
        const sd = dl.filter((d) => d.seviye === no);
        const biten = sd.filter((d) => D.durum(d.id) === 'tamam').length;
        const acik = sd.some((d) => D.durum(d.id) !== 'kilitli');
        return `
        <div class="kartK${acik ? ' vurgulu' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <b style="font-size:17px">Seviye ${no} · ${kacis(sd[0].seviyeAd)}</b><span class="etiket mor">${biten} / ${sd.length}</span>
          </div>
          <div class="cubuk" style="margin:10px 0 12px"><span style="width:${yuzde(biten, sd.length)}%"></span></div>
          <div class="liste">
            ${sd.map((d) => { const du = D.durum(d.id); const k = IL.veri.dersler[d.id]; return `
              <button class="satirK${du === 'kilitli' ? ' kilitli' : ''}" ${du === 'kilitli' ? 'disabled' : `data-dersac="${d.id}"`}>
                <span class="no">${d.no}</span>
                <span class="ana-yazi"><b style="font-size:16px;letter-spacing:0">${kacis(d.ad)}</b>
                  <small>${du === 'tamam' ? 'Tamamlandı · en iyi %' + k.enIyi : du === 'acik' ? (k ? 'Son deneme %' + k.son + ' · tekrar dene' : 'Başlamaya hazır') : 'Önceki dersi bitirince açılır'}</small></span>
                <span class="durum">${ikon[du]}</span></button>`; }).join('')}
          </div>
        </div>`;
      };
      return `
        <h1 class="ekran-baslik">Dersler</h1>
        <p class="ekran-alt">İngilizceyi hiç bilmeden başlayıp kelimeleri kendi başına okuyabilmen için 12 seviyelik yol. ${D.kilitli ? 'Dersler sırayla açılır; bir dersi geçmek' : 'İstediğin dersi açabilirsin; önerilen sıra yukarıdan aşağıya. Bir dersi tamamlamak'} için mini sınavda en az %${D.baraj} doğru gerekir.</p>
        ${seviyeler.map(kart).join('')}
        ${seviyeler.length < MUFREDAT.length ? `<div class="bolum-baslik">Sonraki seviyeler</div>
        <div class="liste">
          ${MUFREDAT.map(([ad, acik], i) => [ad, acik, i + 1]).filter((x) => !seviyeler.includes(x[2])).map(([ad, acik, no]) => `
            <div class="satirK kilitli"><span class="no">${no}</span>
              <span class="ana-yazi"><b style="font-size:16px;letter-spacing:0">${ad}</b><small>${acik}</small></span>
              <span class="etiket gri">Hazırlanıyor</span></div>`).join('')}
        </div>` : ''}`;
    },

    kelimeler() {
      return `
        <h1 class="ekran-baslik">Kelimeler</h1>
        <p class="ekran-alt">Bir kelimeye dokun: dinle, hecelerine ayır, harflerini incele, kendini dene.</p>
        <input class="arama" id="kelimeAra" type="search" placeholder="Kelime ya da anlam ara…" autocomplete="off" value="${kacis(durum.arama)}">
        <div class="cipler" id="kelimeFiltre">
          ${[['tumu', 'Tümü'], ['kisa', 'Kısa'], ['6', '6 harf'], ['7', '7 harf'], ['8', '8 harf'], ['9', '9 harf'], ['10', '10+ harf'], ['tekrar', '🔁 Tekrar'], ['ogrenildi', '✅ Öğrenilen']]
            .map(([id, ad]) => `<button class="cip${durum.filtre === id ? ' aktif' : ''}" data-f="${id}">${ad}</button>`).join('')}
        </div>
        <div class="liste" id="kelimeListe"></div>`;
    },

    pratik() {
      const o = window.Oyun.ozet();
      const s = siradaki();
      const tekrar = IL.tekrarListesi();
      const tanima = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
      return `
        <h1 class="ekran-baslik">Pratik</h1>
        <div class="kartK">
          <span class="etiket mor">🎤 Telaffuz çalışması</span>
          <p class="ekran-alt" style="margin:8px 0 12px">Sıradaki kelimeyle "Kendini dene": heceleri sırala, dinlediğini seç, eksik harfi bul, doğru okunuşu seç${tanima ? ' ve mikrofonla söyle' : ''}.</p>
          ${s ? `<button class="btn ana tam" data-deneme="${s}">▶ ${s} ile başla</button>` : '<div class="bos">Bütün kelimeleri öğrendin.</div>'}
          ${tanima ? '<p class="not" style="margin:10px 0 0">Mikrofon adımı yalnızca telefonun ses tanımasının kelimeyi anlayıp anlamadığını gösterir; fonem düzeyinde telaffuz puanı değildir.</p>'
            : '<p class="not" style="margin:10px 0 0">Bu cihazda ses tanıma yok; mikrofon adımı gösterilmez.</p>'}
        </div>
        <div class="kartK">
          <span class="etiket yesil">🗣️ Telaffuz değerlendirme</span>
          <p class="ekran-alt" style="margin:8px 0 12px">Kelimeyi mikrofona söyle; ${window.Telaffuz.kurulu() ? 'hece ve ses düzeyinde puan al, zorlandığın sesin nasıl çıkarılacağını öğren.' : 'fonem düzeyindeki puanlama için Azure Speech servisinin kurulması gerekiyor. Şimdilik yalnızca telefonun ses tanıması kontrol edilir (puan değildir).'}</p>
          ${s ? `<button class="btn yesil tam" data-telaffuz="${s}">🎤 ${s} ile başla</button>` : ''}
          <p class="not" style="margin:10px 0 0">${window.Telaffuz.kurulu() ? '✓ Azure Speech bağlı.' : '⚙️ Kurulmadı: sunucu/azure-token/README.md'}</p>
        </div>
        <div class="kartK">
          <span class="etiket turuncu">🔁 Günlük tekrar</span>
          <p class="ekran-alt" style="margin:8px 0 12px">${tekrar.length ? `Bugün tekrar zamanı gelen <b>${tekrar.length}</b> kelime var.` : 'Bugün bekleyen tekrar yok.' + (IL.sonrakiTekrarGunu() ? ` Sıradaki tekrar <b>${IL.sonrakiTekrarGunu()} gün</b> sonra.` : ' Kendini dene\'de çalıştığın kelimeler buraya eklenir.')}</p>
          ${tekrar.length ? `<button class="btn turuncu tam" data-deneme="${tekrar[0]}">🔁 Tekrara başla (${tekrar[0]})</button>` : ''}
          <p class="not" style="margin:10px 0 0">Aralıklı tekrar: hata yaptığın kelime hemen tekrar gelir; tam doğru yaptıkça 1, 3, 7, 14 ve 30 gün sonra yeniden sorulur.</p>
        </div>
        <div class="kartK">
          <span class="etiket mor">🎯 Bak &amp; Yaz</span>
          <p class="ekran-alt" style="margin:8px 0 6px">Hafıza oyunu: kelimeyi 3 saniye gör, kart kapanınca harfi harfine yaz.</p>
          <p class="not" style="margin:0 0 12px">Bölüm ${o.bolum} / ${o.bolumSayisi} · ${o.puan} puan</p>
          <button class="btn mavi tam" id="oyunAc">🎮 Oyna</button>
        </div>`;
    },

    ilerleme() {
      const oz = IL.ozet(OYUN_KELIMELERI);
      const o = window.Oyun.ozet();
      const tekrar = IL.tekrarListesi().length;
      const b = IL.veri.beceri;
      return `
        <h1 class="ekran-baslik">İlerleme</h1>
        <div class="sayilar">
          <div class="sayi"><b>${oz.ogrenilen}</b><small>Öğrenilen kelime</small></div>
          <div class="sayi"><b>${oz.incelenen}</b><small>İncelenen kelime</small></div>
          <div class="sayi"><b>${window.Dersler.liste().filter((d) => window.Dersler.durum(d.id) === 'tamam').length}<span style="font-size:16px;color:var(--soluk)"> / ${window.Dersler.liste().length}</span></b><small>Tamamlanan ders</small></div>
          <div class="sayi"><b>${tekrar}</b><small>Bugün tekrar</small></div>
          <div class="sayi"><b>${o.bolum}<span style="font-size:16px;color:var(--soluk)"> / ${o.bolumSayisi}</span></b><small>Bak &amp; Yaz bölümü</small></div>
        </div>
        <div class="kartK">
          <div class="bolum-baslik" style="margin:0 0 10px">Beceriler</div>
          <div class="beceri">
            ${BECERILER.map(([id, ad, acik]) => { const x = b[id]; return `
              <span class="ad">${ad}<br><span class="not">${acik}</span></span>
              <span class="yuzde">${x && x.t ? '%' + yuzde(x.d, x.t) + ' · ' + x.t + ' soru' : 'henüz yok'}</span>
              <div class="cubuk yesil"><span style="width:${x && x.t ? yuzde(x.d, x.t) : 0}%"></span></div>`; }).join('')}
          </div>
          <p class="not" style="margin:4px 0 0">Beceriler ders sınavlarındaki ve "Kendini dene" alıştırmalarındaki cevaplardan hesaplanır.</p>
        </div>
        <div class="kartK">
          <div class="bolum-baslik" style="margin:0 0 6px">Telaffuz</div>
          ${(() => { const t = IL.telaffuzOzet(); return t.sayi
            ? `<div class="cubuk yesil"><span style="width:${t.ortalama}%"></span></div><p class="not" style="margin:6px 0 0">${t.sayi} kelime değerlendirildi · son puanların ortalaması <b>${t.ortalama} / 100</b> (Azure Speech).</p>`
            : `<p class="not" style="margin:0">${window.Telaffuz.kurulu() ? 'Henüz telaffuz değerlendirmesi yapılmadı.' : 'Fonem düzeyinde telaffuz puanı için Azure Speech servisi henüz kurulmadı; bu yüzden telaffuz puanı yok.'}</p>`; })()}
        </div>
        <div class="kartK">
          <div class="bolum-baslik" style="margin:0 0 6px">Kelime listesi</div>
          <div class="cubuk"><span style="width:${yuzde(oz.ogrenilen, oz.toplam)}%"></span></div>
          <p class="not" style="margin:6px 0 0">${oz.ogrenilen} / ${oz.toplam} kelime öğrenildi (Kendini dene'de hepsi doğru).</p>
        </div>
        <p class="not">İlerlemen yalnızca bu telefonda saklanır.</p>
        <button class="btn acik tam" id="ilerlemeSifirla">İlerlemeyi sıfırla</button>`;
    },
  };

  // Kelimeler ekranının durumu (sekme değişince korunur)
  const durum = { arama: '', filtre: 'tumu' };
  const kucuk = (t) => t.toLocaleLowerCase('tr');

  function kelimeListesiCiz() {
    const liste = $('kelimeListe');
    if (!liste) return;
    const q = kucuk(durum.arama.trim());
    const f = durum.filtre;
    const tekrarlar = new Set(IL.tekrarListesi());
    const sonuc = TUM.filter((w) => {
      const b = window.Ders.bilgiler(w);
      if (!b) return false;
      if (q && !kucuk(w).includes(q) && !kucuk(b.anlam).includes(q)) return false;
      if (f === 'kisa') return KISA.includes(w);
      if (/^\d+$/.test(f)) return f === '10' ? w.length >= 10 && !KISA.includes(w) : w.length === +f && !KISA.includes(w);
      if (f === 'tekrar') return tekrarlar.has(w);
      if (f === 'ogrenildi') return IL.durum(w) === 'ogrenildi';
      return true;
    });
    liste.innerHTML = sonuc.length ? sonuc.map((w) => {
      const b = window.Ders.bilgiler(w);
      return `<button class="satirK" data-ders="${w}"><span class="ana-yazi"><b>${w}</b>
        <small>${kacis(b.anlam)} · <span class="ipa">${kacis(VERI[w].ipa)}</span></small></span><span class="durum">${durumIkon(w)}</span></button>`;
    }).join('') : '<div class="bos">Kelime bulunamadı.</div>';
  }

  function ciz() {
    const id = sekme();
    menu.querySelectorAll('button').forEach((b) => b.classList.toggle('aktif', b.dataset.s === id));
    ekranlar.innerHTML = '<div class="ekran" id="e-' + id + '">' + EKRAN[id]() + '</div>';
    if (id === 'kelimeler') {
      kelimeListesiCiz();
      const ara = $('kelimeAra');
      ara.oninput = () => { durum.arama = ara.value; kelimeListesiCiz(); };
      $('kelimeFiltre').querySelectorAll('.cip').forEach((c) => {
        c.onclick = () => { durum.filtre = c.dataset.f; $('kelimeFiltre').querySelectorAll('.cip').forEach((x) => x.classList.toggle('aktif', x === c)); kelimeListesiCiz(); };
      });
    }
    const oyun = $('oyunAc');
    if (oyun) oyun.onclick = () => window.Oyun.ac();
    const sifirla = $('ilerlemeSifirla');
    if (sifirla) sifirla.onclick = () => { if (confirm('Ders, kelime ve beceri ilerlemen silinsin mi? (Bak & Yaz oyun ilerlemesi kalır.)')) { IL.sifirla(); ciz(); } };
  }

  // Ekrandaki düğmeler: data-ders (ders sayfası), data-deneme (Kendini dene), data-git (sekme)
  ekranlar.addEventListener('click', (e) => {
    const t = e.target.closest('[data-ders],[data-deneme],[data-git],[data-dersac],[data-telaffuz]');
    if (!t) return;
    if (t.dataset.telaffuz) telaffuzBaslat(t.dataset.telaffuz);
    else if (t.dataset.dersac) window.Dersler.ac(t.dataset.dersac, ciz);
    else if (t.dataset.ders) dersAc(t.dataset.ders, false);
    else if (t.dataset.deneme) dersAc(t.dataset.deneme, true);
    else if (t.dataset.git) git(t.dataset.git);
  });

  window.Uygulama = { yenile: ciz, git };
  ciz();

  // Doğrudan ders bağlantısı: ?ders=CAT
  const dersParam = (new URLSearchParams(location.search).get('ders') || '').toUpperCase();
  if (dersParam && VERI[dersParam]) dersAc(dersParam, false);
})();
