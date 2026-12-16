// İngilizce Telaffuz — telaffuz değerlendirme ekranı.
// Fonem düzeyinde puan yalnızca Microsoft Azure Speech "Pronunciation Assessment" servisi kuruluysa verilir
// (js/ayar.js > tokenAdresi). Kurulu değilse ekran bunu açıkça söyler ve puan üretmez; yalnızca telefonun ses tanımasının
// kelimeyi anlayıp anlamadığı gösterilebilir (bu bir telaffuz puanı değildir).
// Dışarıya açılan: Telaffuz.ac(KELIME, { sonraki }), Telaffuz.kurulu()
(() => {
  'use strict';
  const { $, kacis, bilgi } = window.Ortak;
  const Ses = window.Ses;
  const IL = window.Ilerleme;
  const AYAR = window.TELAFFUZ_AYAR || {};
  const VERI = window.HECELER || {};
  const kurulu = () => !!AYAR.tokenAdresi;
  const aksan = () => IL.veri.ayar.aksan;

  // Zorlanılan ses için ağız ipucu: önce müfredattaki ses ipuçları, sonra ek sesler
  const IPUCU = {};
  Object.values((window.MUFREDAT || {}).sesler || {}).forEach((s) => { IPUCU[s.ipa_us] = s.ipucu; IPUCU[s.ipa_uk] = s.ipucu; });
  Object.assign(IPUCU, {
    'θ': 'Dil ucunu üst dişlerin arasına koy ve sesli harf olmadan üfle (THINK).',
    'ð': 'Dil ucu dişlerin arasında; üflerken ses tellerini titret (THIS).',
    'ʃ': 'Türkçedeki "ş" gibi; dudaklar hafif öne.',
    'ʒ': 'Türkçedeki "j" gibi.',
    'tʃ': 'Türkçedeki "ç" gibi.',
    'ŋ': 'Genizden "ng"; dilin arkası damağa değer, sonda "g" pek duyulmaz.',
    'ɹ': 'İngilizce R: dil ucu hiçbir yere değmez ve titremez.',
    'ɝ': 'R ile kaynaşmış "ör"; dil geriye kıvrılır.',
    'ɚ': 'Zayıf "ır"; R ile kaynaşmış.',
    'ɔ': '"o" ile "a" arası; dudaklar hafif yuvarlak.',
    'ʊ': 'Kısa ve gevşek bir "u" (BOOK).',
    'aʊ': '"a"dan "u"ya kayan ses (HOUSE).',
    'ɔɪ': '"oy" (BOY).',
    'h': 'Sadece hafif bir nefes.',
  });

  const e = {
    perde: $('telaffuzEkrani'), geri: $('tlGeri'), tekrar: $('tlTekrar'), kelime: $('tlKelime'), anlam: $('tlAnlam'), ipa: $('tlIpa'),
    durum: $('tlDurum'), mik: $('tlMik'), dinle: $('tlDinle'), sonuc: $('tlSonuc'), sonraki: $('tlSonraki'), aksan: $('tlAksan'),
  };
  let kelime = '', secenek = {}, calisiyor = false, tanima = null;

  // ---------- Açma / kapama ----------
  function ac(w, sec = {}) {
    const v = VERI[w];
    if (!v) return false;
    kelime = w; secenek = sec;
    const b = window.Ders.bilgiler(w);
    e.kelime.textContent = w;
    window.Ortak.sigdir(e.kelime, 40);
    e.anlam.textContent = b ? b.anlam : '';
    ipaYaz();
    e.sonraki.hidden = !sec.sonraki;
    e.perde.hidden = false;
    window.Katman.ac(kapatIc);
    hazir();
    return true;
  }
  function kapatIc() {
    if (e.perde.hidden) return;
    durdur(); Ses.kes();
    e.perde.hidden = true;
    if (secenek.kapaninca) secenek.kapaninca();
  }
  e.geri.onclick = () => { kapatIc(); window.Katman.kapandi(); };
  e.tekrar.onclick = () => { durdur(); hazir(); };
  e.dinle.onclick = () => Ses.cal(kelime.toLowerCase(), 'en', 0.85, aksan());
  e.sonraki.onclick = () => { const f = secenek.sonraki; kapatIc(); window.Katman.kapandi(() => f && f()); };
  function ipaYaz() {
    const v = VERI[kelime];
    const uk = aksan() === 'uk';
    e.ipa.textContent = uk ? (v.ipa_uk || v.ipa + ' (İngiliz IPA\'sı sözlükte yok)') : v.ipa;
    e.aksan.querySelectorAll('button').forEach((b) => b.classList.toggle('aktif', b.dataset.aksan === aksan()));
  }
  e.aksan.querySelectorAll('button').forEach((b) => { b.onclick = () => { IL.veri.ayar.aksan = b.dataset.aksan; IL.kaydet(); ipaYaz(); hazir(); }; });

  // ---------- Ekran durumları ----------
  function hazir() {
    e.sonuc.innerHTML = '';
    e.mik.disabled = false;
    e.mik.classList.remove('dinliyor');
    if (kurulu()) {
      e.durum.innerHTML = 'Önce 🔊 ile dinle, sonra mikrofona basıp kelimeyi söyle.';
    } else {
      e.durum.innerHTML = '<b>Fonem düzeyinde telaffuz değerlendirmesi henüz kurulmadı.</b><br>' +
        'Gerçek bir telaffuz puanı için Azure Speech servisinin bağlanması gerekiyor. Şimdilik mikrofonla yalnızca telefonun ses tanımasının kelimeyi ' +
        'anlayıp anlamadığını deneyebilirsin; bu bir puan değildir.';
      const tanimaVar = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
      e.mik.disabled = !tanimaVar;
      if (!tanimaVar) e.durum.innerHTML += '<br>Bu cihazda ses tanıma da yok.';
    }
  }
  function durdur() {
    calisiyor = false;
    if (tanima) { try { tanima.close ? tanima.close() : tanima.abort(); } catch (x) {} tanima = null; }
    e.mik.classList.remove('dinliyor');
  }
  e.mik.onclick = () => {
    if (calisiyor) { durdur(); hazir(); return; }
    if (kurulu()) azureDegerlendir(); else tanimaKontrol();
  };

  // ---------- Kurulum yokken: yalnızca ses tanıma kontrolü ----------
  function tanimaKontrol() {
    const Sinif = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Sinif) return;
    calisiyor = true;
    e.mik.classList.add('dinliyor');
    e.durum.textContent = 'Dinliyorum… kelimeyi söyle.';
    e.sonuc.innerHTML = '';
    try {
      tanima = new Sinif();
      tanima.lang = aksan() === 'uk' ? 'en-GB' : 'en-US';
      tanima.maxAlternatives = 5;
      tanima.onresult = (ev) => {
        const duyulan = [...ev.results[0]].map((r) => r.transcript.trim().toLowerCase());
        const tanidi = duyulan.some((t) => t.replace(/[^a-z ]/g, '').split(' ').includes(kelime.toLowerCase()));
        e.sonuc.innerHTML = `<div class="tl-tanima ${tanidi ? 'iyi' : 'kotu'}">${tanidi ? '✓ Telefon kelimeyi tanıdı' : '✗ Telefon "' + kacis(duyulan[0] || '?') + '" anladı'}</div>
          <p class="not">Bu sonuç yalnızca telefonun ses tanımasından gelir; telaffuz puanı değildir ve hangi seste hata yaptığını söyleyemez.</p>`;
      };
      tanima.onerror = (ev) => { e.durum.textContent = ev.error === 'not-allowed' ? 'Mikrofon izni verilmedi.' : 'Ses alınamadı, bir daha dene.'; };
      tanima.onend = () => { calisiyor = false; tanima = null; e.mik.classList.remove('dinliyor'); if (e.durum.textContent.startsWith('Dinliyorum')) e.durum.textContent = 'Tekrar denemek için mikrofona bas.'; };
      tanima.start();
    } catch (x) { durdur(); e.durum.textContent = 'Ses tanıma bu cihazda çalışmadı.'; }
  }

  // ---------- Azure Speech: fonem düzeyinde değerlendirme ----------
  let sdkSozu = null;
  function sdkYukle() {
    if (window.SpeechSDK) return Promise.resolve(window.SpeechSDK);
    if (!sdkSozu) {
      sdkSozu = new Promise((tamam, hata) => {
        const s = document.createElement('script');
        s.src = AYAR.sdkAdresi;
        s.onload = () => (window.SpeechSDK ? tamam(window.SpeechSDK) : hata(new Error('SDK yüklenemedi')));
        s.onerror = () => { sdkSozu = null; hata(new Error('SDK yüklenemedi')); };
        document.head.appendChild(s);
      });
    }
    return sdkSozu;
  }
  let belirtec = null;
  async function belirtecAl() {
    if (belirtec && Date.now() - belirtec.zaman < 8 * 60 * 1000) return belirtec;
    const r = await fetch(AYAR.tokenAdresi, { cache: 'no-store' });
    if (!r.ok) throw new Error('Belirteç sunucusu yanıt vermedi (' + r.status + ')');
    const j = await r.json();
    belirtec = { token: j.token, region: j.region, zaman: Date.now() };
    return belirtec;
  }

  async function azureDegerlendir() {
    calisiyor = true;
    e.mik.classList.add('dinliyor');
    e.sonuc.innerHTML = '';
    e.durum.textContent = 'Hazırlanıyor…';
    try {
      const [SDK, b] = await Promise.all([sdkYukle(), belirtecAl()]);
      if (!calisiyor) return;
      const cfg = SDK.SpeechConfig.fromAuthorizationToken(b.token, b.region);
      cfg.speechRecognitionLanguage = aksan() === 'uk' ? 'en-GB' : 'en-US';
      const pa = new SDK.PronunciationAssessmentConfig(kelime.toLowerCase(), SDK.PronunciationAssessmentGradingSystem.HundredMark,
        SDK.PronunciationAssessmentGranularity.Phoneme, true);
      pa.phonemeAlphabet = 'IPA';
      const rec = new SDK.SpeechRecognizer(cfg, SDK.AudioConfig.fromDefaultMicrophoneInput());
      pa.applyTo(rec);
      tanima = rec;
      e.durum.textContent = 'Dinliyorum… kelimeyi söyle.';
      rec.recognizeOnceAsync((sonuc) => {
        const json = sonuc.properties && sonuc.properties.getProperty(SDK.PropertyId.SpeechServiceResponse_JsonResult);
        durdur();
        try { rec.close(); } catch (x) {}
        if (!json) { e.durum.textContent = 'Ses anlaşılamadı. Biraz daha yüksek sesle tekrar dene.'; return; }
        sonucGoster(JSON.parse(json));
      }, (hata) => { durdur(); e.durum.textContent = 'Değerlendirme yapılamadı: ' + hata; });
    } catch (x) {
      durdur();
      e.durum.textContent = x.name === 'NotAllowedError' ? 'Mikrofon izni verilmedi.' : 'Değerlendirme servisine bağlanılamadı: ' + x.message;
    }
  }

  // Azure yanıtını (NBest[0]) ekrana yazar
  function sonucGoster(json) {
    const n = (json.NBest || [])[0];
    const pa = n && n.PronunciationAssessment;
    const kelimeler = (n && n.Words) || [];
    if (!pa || !kelimeler.length || json.RecognitionStatus !== 'Success') {
      e.durum.textContent = 'Kelime duyulmadı. Mikrofona yakın konuşup tekrar dene.';
      return;
    }
    const puan = Math.round(pa.PronScore != null ? pa.PronScore : pa.AccuracyScore);
    const w = kelimeler[0];
    const heceler = (w.Syllables || []).map((s) => ({ ad: s.Grapheme || s.Syllable, p: Math.round(s.PronunciationAssessment.AccuracyScore) }));
    const fonemler = (w.Phonemes || []).map((f) => ({ ad: f.Phoneme, p: Math.round(f.PronunciationAssessment.AccuracyScore) }));
    const zayif = fonemler.filter((f) => f.p < 60);
    const hata = w.PronunciationAssessment && w.PronunciationAssessment.ErrorType;
    IL.telaffuzSonucu(kelime, puan);
    const baslik = hata === 'Omission' ? 'Kelime söylenmemiş' : puan >= 85 ? 'Harika!' : puan >= 70 ? 'İyi, biraz daha' : 'Tekrar deneyelim';
    if (puan >= 85) Ses.efekt.dogru();
    e.durum.textContent = '';
    e.sonuc.innerHTML = `
      <div class="tl-ust ${puan >= 85 ? 'iyi' : puan >= 70 ? 'orta' : 'kotu'}"><span>${puan >= 85 ? '✓' : puan >= 70 ? '◐' : '↻'}</span><b>${baslik}</b></div>
      <div class="tl-puan"><b>${puan}</b> / 100</div>
      <div class="tl-alt">
        <span>Doğruluk <b>${Math.round(pa.AccuracyScore)}</b></span>
        ${pa.FluencyScore != null ? `<span>Akıcılık <b>${Math.round(pa.FluencyScore)}</b></span>` : ''}
        ${pa.CompletenessScore != null ? `<span>Tamlık <b>${Math.round(pa.CompletenessScore)}</b></span>` : ''}
      </div>
      ${heceler.length ? '<div class="tl-baslik">Hece analizi</div>' + heceler.map((h) => `
        <div class="tl-satir"><span class="ipa">${kacis(h.ad)}</span><div class="cubuk ${h.p >= 80 ? 'yesil' : ''}"><span style="width:${h.p}%"></span></div><b>%${h.p}</b></div>`).join('') : ''}
      ${fonemler.length ? '<div class="tl-baslik">Ses analizi</div><div class="tl-fonemler">' + fonemler.map((f) => `
        <span class="${f.p >= 80 ? 'iyi' : f.p >= 60 ? 'orta' : 'kotu'}"><i class="ipa">/${kacis(f.ad)}/</i>%${f.p}</span>`).join('') + '</div>' : ''}
      ${zayif.length ? '<div class="tl-baslik">Nasıl düzeltirsin?</div><ul class="tl-ipucu">' + zayif.map((f) =>
        `<li><b class="ipa">/${kacis(f.ad)}/</b> sesinde zorlandın. ${kacis(IPUCU[f.ad] || 'Önce kelimeyi yavaş dinle, sonra bu sesi tek başına birkaç kez tekrarla.')}</li>`).join('') + '</ul>' : ''}
      <p class="not">Puan: Microsoft Azure Speech telaffuz değerlendirmesi. Yapay zekâ değerlendirmesidir; öğretmen geri bildirimi kadar kesin değildir.</p>`;
  }

  window.Telaffuz = { ac, kurulu };
})();
