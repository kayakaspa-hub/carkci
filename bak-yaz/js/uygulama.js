// İngilizce Telaffuz — uygulama kabuğu: alt menü (Ana Sayfa, Kelimeler, Pratik, İlerleme) ve ekranlar.
// Ana Sayfa: genel ilerleme, "Devam et", 12 konu alt alta (açılır), her konunun içinde sıralı dersler.
// Ekranlar adres çubuğundaki #ana, #kelimeler... ile seçilir (eski #dersler bağlantısı Ana Sayfa'ya gider); telefonun geri tuşu önceki sekmeye döner.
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
    ['ana', '🏠', 'Ana Sayfa'], ['kelimeler', '📖', 'Kelimeler'], ['pratik', '🎤', 'Pratik'], ['ilerleme', '📊', 'İlerleme'],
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
  // Açık konular (yalnızca bu oturumda hatırlanır)
  const acikKonular = new Set();
  let sonOtomatik = null;
  function konularaKaydir() { const k = document.querySelector('.konu.simdiki') || $('konular'); if (k) k.scrollIntoView({ block: 'start' }); }
  function git(id) {
    if (id === 'dersler') { if (sekme() !== 'ana') { location.hash = 'ana'; setTimeout(konularaKaydir, 50); } else { ciz(); konularaKaydir(); } return; }
    if (sekme() === id) { ciz(); ekranlar.scrollTop = 0; } else location.hash = id;
  }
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
      const D = window.Dersler;
      const dl = D.liste();
      const sd = D.siradaki();
      const duzen = window.BOLUM_DUZENI || [];
      // Kaldığın bölüm kendiliğinden açık gelir; kullanıcının açıp kapattıkları korunur
      if (sd && sd.bolum !== sonOtomatik) { acikKonular.delete(sonOtomatik); acikKonular.add(sd.bolum); sonOtomatik = sd.bolum; }
      const dersSatiri = (d) => {
        const du = D.durum(d.id);
        const k = IL.veri.dersler[d.id];
        const simdi = sd && sd.id === d.id;
        const ikon = du === 'tamam' ? '✅' : du === 'kilitli' ? '🔒' : simdi ? '▶' : '';
        const alt = du === 'tamam' ? 'Tamamlandı · en iyi %' + k.enIyi : du === 'kilitli' ? 'Önceki dersi bitirince açılır' : k ? 'Son deneme %' + k.son : simdi ? 'Sıradaki ders' : '';
        return `<button class="konu-ders${simdi ? ' simdi' : ''}${du === 'kilitli' ? ' kilitli' : ''}" ${du === 'kilitli' ? 'disabled' : `data-dersac="${d.id}"`}>
          <span class="kd-no">${d.no}</span>
          <span class="kd-ad">${kacis(d.ad)}${alt ? `<small>${alt}</small>` : ''}</span>
          <span class="kd-durum">${ikon}</span></button>`;
      };
      const bolum = (b) => {
        const bd = dl.filter((d) => d.bolum === b.no);
        const sb = bd.filter((d) => D.durum(d.id) === 'tamam').length;
        const bitti = bd.length && sb === bd.length;
        return `
        <details class="konu${bitti ? ' bitti' : ''}${sd && sd.bolum === b.no ? ' simdiki' : ''}" data-sv="${b.no}" ${acikKonular.has(b.no) ? 'open' : ''}>
          <summary>
            <span class="konu-no">${bitti ? '✓' : b.no}</span>
            <span class="konu-ad"><b>${kacis(b.ad)}</b><small>${kacis(b.acik)}</small></span>
            <span class="konu-ok" aria-hidden="true">⌄</span>
          </summary>
          <div class="konu-dersler">
            ${b.uniteler.map((u, ui) => {
              const ud = bd.filter((d) => d.unite === ui);
              if (!ud.length) return '';
              const ub = ud.filter((d) => D.durum(d.id) === 'tamam').length;
              return `<div class="unite-bas"><span>${kacis(u.ad)}</span><small>${ub} / ${ud.length}</small></div>
                ${u.harfler ? `<div class="harf-izgara">${ud.map((d) => { const du = D.durum(d.id); return `<button class="harf-ders${du === 'tamam' ? ' tamam' : ''}${sd && sd.id === d.id ? ' simdi' : ''}" ${du === 'kilitli' ? 'disabled' : `data-dersac="${d.id}"`} aria-label="${kacis(d.ad)}">${d.harfler[0]}<small>${d.harfler[0].toLowerCase()}</small></button>`; }).join('')}</div>`
                  : ud.map(dersSatiri).join('')}`;
            }).join('')}
            ${b.no === 5 ? '<button class="konu-ders" data-git="kelimeler"><span class="kd-no">🔍</span><span class="kd-ad">Kelime analiz ekranı<small>262 kelimeyi harf, ses, hece ve vurgu bakımından incele</small></span><span class="kd-durum">›</span></button>' : ''}
          </div>
        </details>`;
      };
      return `
        <h1 class="ust-baslik" style="margin-top:4px">İngilizce Telaffuz</h1>
        ${sd ? `<button class="devam-et ince" data-dersac="${sd.id}">
          <span class="de-ikon">▶</span>
          <span class="de-yazi"><small>${IL.veri.dersler && Object.keys(IL.veri.dersler).length ? 'Devam et' : 'Başla'} · Bölüm ${sd.bolum}</small><b>${kacis(sd.ad)}</b></span>
          <span class="de-ok">›</span></button>` : ''}
        <div class="konular">${duzen.map(bolum).join('')}</div>`;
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
          <div class="bolum-baslik" style="margin:0 0 10px">Bölümler</div>
          <div class="beceri">
            ${(window.BOLUM_DUZENI || []).map((bl) => { const bd = window.Dersler.liste().filter((d) => d.bolum === bl.no); const t = bd.filter((d) => window.Dersler.durum(d.id) === 'tamam').length; return `
              <span class="ad">${bl.no}. ${kacis(bl.ad)}</span>
              <span class="yuzde">${t} / ${bd.length} ders</span>
              <div class="cubuk"><span style="width:${yuzde(t, bd.length)}%"></span></div>`; }).join('')}
          </div>
        </div>
        <div class="kartK">
          <div class="bolum-baslik" style="margin:0 0 6px">Telaffuz aksanı</div>
          <p class="not" style="margin:0 0 10px">Derslerde ve kelimelerde önce bu aksan çalınır. Diğer aksanı kelime analizinde ve Bölüm 5'te dinleyebilirsin.</p>
          <div class="aksan-sec">
            <button class="btn ${IL.veri.ayar.aksan === 'us' ? 'ana' : 'acik'}" data-aksanayar="us">🇺🇸 Amerikan<small>General American</small></button>
            <button class="btn ${IL.veri.ayar.aksan === 'uk' ? 'ana' : 'acik'}" data-aksanayar="uk">🇬🇧 İngiliz<small>Southern British</small></button>
          </div>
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
  // Konu aç/kapa durumunu hatırla (toggle olayı kabarmaz, yakalama aşamasında dinlenir)
  ekranlar.addEventListener('toggle', (e) => {
    const d = e.target;
    if (!d.classList || !d.classList.contains('konu')) return;
    const no = +d.dataset.sv;
    if (d.open) acikKonular.add(no); else acikKonular.delete(no);
  }, true);
  function aksanAyarla(a) { IL.veri.ayar.aksan = a; IL.veri.ayar.aksanSecildi = true; IL.kaydet(); }
  ekranlar.addEventListener('click', (e) => {
    const ak = e.target.closest('[data-aksanayar]');
    if (ak) { aksanAyarla(ak.dataset.aksanayar); ciz(); return; }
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

  // İlk açılışta aksan seçimi (sonra İlerleme sekmesinden değiştirilebilir)
  if (!IL.veri.ayar.aksanSecildi) {
    const p = document.createElement('div');
    p.id = 'aksanPerde';
    p.innerHTML = `<div class="aksan-kutu" role="dialog" aria-labelledby="aksanBaslik">
      <h2 id="aksanBaslik">Hangi aksanla öğrenmek istersin?</h2>
      <p>Derslerde önce bu aksanın telaffuzu ve IPA gösterimi kullanılır. Diğer aksanı da istediğin zaman dinleyebilirsin; tercihini İlerleme sekmesinden değiştirebilirsin.</p>
      <button class="btn ana tam" data-ilkaksan="us">🇺🇸 Amerikan İngilizcesi<small>General American</small></button>
      <button class="btn mavi tam" data-ilkaksan="uk">🇬🇧 İngiliz İngilizcesi<small>Standard Southern British</small></button>
    </div>`;
    document.body.appendChild(p);
    p.querySelectorAll('[data-ilkaksan]').forEach((b) => { b.onclick = () => { aksanAyarla(b.dataset.ilkaksan); p.remove(); ciz(); }; });
  }

  // Doğrudan ders bağlantısı: ?ders=CAT
  const dersParam = (new URLSearchParams(location.search).get('ders') || '').toUpperCase();
  if (dersParam && VERI[dersParam]) dersAc(dersParam, false);
})();
