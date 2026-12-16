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
      const biten = dl.filter((d) => D.durum(d.id) === 'tamam').length;
      const sd = D.siradaki();
      const tekrar = IL.tekrarListesi().length;
      const oz = IL.ozet(OYUN_KELIMELERI);
      const seviyeler = [...new Set(dl.map((d) => d.seviye))];
      // Kaldığın konu kendiliğinden açık gelir; kullanıcının açıp kapattıkları korunur
      if (sd && sd.seviye !== sonOtomatik) { acikKonular.delete(sonOtomatik); acikKonular.add(sd.seviye); sonOtomatik = sd.seviye; }
      const konu = (no) => {
        const sv = dl.filter((d) => d.seviye === no);
        const sb = sv.filter((d) => D.durum(d.id) === 'tamam').length;
        const bitti = sb === sv.length;
        return `
        <details class="konu${bitti ? ' bitti' : ''}${sd && sd.seviye === no ? ' simdiki' : ''}" data-sv="${no}" ${acikKonular.has(no) ? 'open' : ''}>
          <summary>
            <span class="konu-no">${bitti ? '✓' : no}</span>
            <span class="konu-ad"><b>${kacis(sv[0].seviyeAd)}</b><small>Seviye ${no} · ${sb} / ${sv.length} ders</small></span>
            <span class="konu-ok" aria-hidden="true">⌄</span>
          </summary>
          <div class="cubuk ince"><span style="width:${yuzde(sb, sv.length)}%"></span></div>
          <div class="konu-dersler">
            ${sv.map((d) => {
              const du = D.durum(d.id);
              const k = IL.veri.dersler[d.id];
              const simdi = sd && sd.id === d.id;
              const ikon = du === 'tamam' ? '✅' : du === 'kilitli' ? '🔒' : simdi ? '▶' : '';
              const alt = du === 'tamam' ? 'Tamamlandı · en iyi %' + k.enIyi : du === 'kilitli' ? 'Önceki dersi bitirince açılır' : k ? 'Son deneme %' + k.son : simdi ? 'Sıradaki ders' : '';
              return `<button class="konu-ders${simdi ? ' simdi' : ''}${du === 'kilitli' ? ' kilitli' : ''}" ${du === 'kilitli' ? 'disabled' : `data-dersac="${d.id}"`}>
                <span class="kd-no">${d.no}</span>
                <span class="kd-ad">${kacis(d.ad)}${alt ? `<small>${alt}</small>` : ''}</span>
                <span class="kd-durum">${ikon}</span></button>`;
            }).join('')}
          </div>
        </details>`;
      };
      return `
        <div><div class="ust-selam">Merhaba 👋</div>
          <h1 class="ust-baslik">${biten ? 'İngilizce okumaya devam!' : 'İngilizce okumaya başla!'}</h1></div>
        <div class="kartK ilerleme-ozet">
          <div style="display:flex;justify-content:space-between;font-weight:900"><span>Genel ilerleme</span><span>%${yuzde(biten, dl.length)}</span></div>
          <div class="cubuk" style="margin:8px 0 6px"><span style="width:${yuzde(biten, dl.length)}%"></span></div>
          <div class="not">Biten ders: <b>${biten} / ${dl.length}</b> · Öğrenilen kelime: <b>${oz.ogrenilen}</b></div>
        </div>
        ${sd ? `
        <button class="devam-et" data-dersac="${sd.id}">
          <span class="de-ikon">▶</span>
          <span class="de-yazi"><small>${biten ? 'Devam et' : 'Başla'}</small><b>${kacis(sd.ad)}</b><small>Seviye ${sd.seviye} · ${kacis(sd.seviyeAd)} · Ders ${sd.no} / ${sd.toplam}</small></span>
          <span class="de-ok">›</span>
        </button>` : `
        <div class="kartK vurgulu"><span class="etiket yesil">🏆 Tebrikler</span>
          <p class="ekran-alt" style="margin-top:8px">12 konunun hepsini bitirdin! Kelimeler ve günlük tekrarla devam edebilirsin.</p></div>`}
        ${tekrar ? `<button class="tekrar-serit" data-git="pratik">🔁 Günlük tekrar: <b>${tekrar} kelime</b> bekliyor <span>›</span></button>` : ''}
        <div class="bolum-baslik" id="konular">Konular</div>
        <div class="konular">${seviyeler.map(konu).join('')}</div>
        <p class="not" style="text-align:center;margin:2px 0 0">${D.kilitli ? 'Dersler sırayla açılır; bir dersi geçmek' : 'İstediğin dersi açabilirsin; önerilen sıra yukarıdan aşağıya. Bir dersi tamamlamak'} için mini sınavda en az %${D.baraj} doğru gerekir.</p>
        `;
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
  // Konu aç/kapa durumunu hatırla (toggle olayı kabarmaz, yakalama aşamasında dinlenir)
  ekranlar.addEventListener('toggle', (e) => {
    const d = e.target;
    if (!d.classList || !d.classList.contains('konu')) return;
    const no = +d.dataset.sv;
    if (d.open) acikKonular.add(no); else acikKonular.delete(no);
  }, true);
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
