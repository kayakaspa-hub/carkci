// İngilizce Telaffuz — kelime ders sayfası: harf harf · hece hece · bütün kelime modları ve "Kendini dene".
// Dışarıya açılan: Ders.ac(KELIME, { deneme, kapaninca }), Ders.kapat(), Ders.acikMi()
(() => {
  'use strict';
  const { $, bilgi } = window.Ortak;
  const { konusma, soyle } = window.Ses;
  const sesler = window.Ses.efekt;
  const sesiKes = () => window.Ses.kes();
  const KELIMELER = window.BOLUMLER.flat();
  let kelime = '', anlam = '', okunus = '';

  // ---------- Heceleme sayfası (ders) ----------
  const hp = {
    perde: $('hecePerde'), ders: document.querySelector('#hecePerde .heceIc'), kelime: $('heceKelime'), anlam: $('heceAnlam'),
    ipaUs: $('ipaUs'), ipaUk: $('ipaUk'), bilgi: $('heceBilgi'), notlar: $('okunusNotlari'), cumle: $('ornekCumle'), sira: $('ogrenmeSira'), kartlar: $('heceKartlar'), birles: $('heceBirles'), aciklama: $('heceAciklama'),
    dinle: $('heceDinle'), tum: $('heceTum'), yavas: $('heceYavas'), kapat: $('heceKapat'), adim: $('heceAdim'), denemeAc: $('denemeAc'),
  };
  let heceSira = 0; // her okuma için numara: eski okuma yarıda kesilince durur
  const heceler = () => okunus.split('-');
  const HECE_VERI = window.HECELER || {};
  const veri = () => HECE_VERI[kelime] || null;
  const enHeceler = () => (veri() ? veri().h.map((x) => x[0].map((p) => p[0]).join('')) : heceler().map((h) => h.toUpperCase()));
  const kacis = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // İngilizce heceyi işaretli yazar: birlikte tek ses veren harfler mor, okunmayanlar üstü çizili
  const isaretli = (parcalar) => parcalar.map(([m, t]) => t === 'g' ? '<span class="hg">' + m + '</span>' : t === 's' ? '<span class="hs">' + m + '</span>' : m).join('');

  // ---------- Kelime analizi: aksanlı IPA, bilgi, okunuş notları, örnek cümle, öğrenme sırası ----------
  function analizCiz(v) {
    hp.ipaUs.textContent = v ? v.ipa : '';
    const uk = v && v.ipa_uk;
    hp.ipaUk.textContent = uk || 'sözlükte yok';
    hp.ipaUk.classList.toggle('yok', !uk);
    document.querySelectorAll('.aksanIpa').forEach((b) => b.classList.toggle('secili', b.dataset.ipa === aksan()));
    const hs = heceler().length;
    const bilgiler = [hs + ' hece'];
    if (v && hs > 1) bilgiler.push('Vurgu: ' + (v.vurgu + 1) + '. hece (' + enHeceler()[v.vurgu] + ')');
    if (v && v.seviye) bilgiler.push('Zorluk ' + v.seviye + ' / 5');
    hp.bilgi.innerHTML = bilgiler.map((x) => '<span>' + kacis(x) + '</span>').join('');
    // Okunuş notları
    if (v) {
      const sessiz = v.sessiz || [], kalip = v.kaliplar || [], duz = v.duzensiz || [];
      hp.notlar.innerHTML = '<h3>Okunuş notları</h3>' +
        '<div class="akAlt">Okunmayan harfler</div>' + (sessiz.length
          ? sessiz.map(([g, k]) => '<span class="sessizCip">' + kacis(kelime.slice(0, k)) + '<s>' + g + '</s>' + kacis(kelime.slice(k + g.length)) + '</span>').join('')
          : '<span class="not">Yok — bütün harfler okunuyor.</span>') +
        (kalip.length ? '<div class="akAlt">Yazım kalıpları</div>' + kalip.map((x) => '<span class="kalipCip">' + kacis(x) + '</span>').join('') : '') +
        '<div class="akAlt">Düzensiz okuma</div>' + (duz.length ? '<ul>' + duz.map((x) => '<li>' + kacis(x) + '</li>').join('') + '</ul>'
          : '<span class="not">Bu kelime yazıldığı kurallara uygun okunuyor.</span>') +
        (v.ipa_uk ? '' : '<div class="not" style="margin-top:8px">İngiliz IPA\'sı bu kelime için kaynak sözlükte (Britfone) bulunmuyor.</div>');
      const c = v.cumle;
      if (c) {
        const i = c.en.toLowerCase().indexOf(kelime.toLowerCase());
        const en = i < 0 ? kacis(c.en) : kacis(c.en.slice(0, i)) + '<em>' + kacis(c.en.slice(i, i + kelime.length)) + '</em>' + kacis(c.en.slice(i + kelime.length));
        hp.cumle.innerHTML = '<h3>Örnek cümle</h3><div class="cumleEn">' + en + '</div><div class="cumleTr">' + kacis(c.tr) + '</div>' +
          '<div class="cumleDugmeler"><button class="n" id="cumleNormal">🔊 Dinle</button><button class="y" id="cumleYavas">🐢 Yavaş</button></div>';
        const cal = (hiz) => { if (!konusma) return; heceSira++; konusma.cancel(); konusma.speak(soyle(c.en, 'en', hiz, aksan())); };
        $('cumleNormal').onclick = () => cal(0.9);
        $('cumleYavas').onclick = () => cal(0.6);
      } else hp.cumle.innerHTML = '';
    } else { hp.notlar.innerHTML = ''; hp.cumle.innerHTML = ''; }
    hp.sira.querySelectorAll('[data-os]').forEach((b) => b.classList.remove('yapildi'));
  }
  document.querySelectorAll('.aksanIpa').forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll('.aksanIpa').forEach((x) => x.classList.toggle('secili', x === b));
      window.Ilerleme.veri.ayar.aksan = b.dataset.ipa; window.Ilerleme.kaydet();
      kelimeSoyle(0.85, null, b.dataset.ipa);
    };
  });
  // Öğrenme sırası (kelime ve anlamı en üstte): 1 bütün kelimeyi dinle, 2 harf grupları ve sesleri, 3 hecelere ayır,
  // 4 vurgulu hece, 5 heceleri ayrı ayrı dinle, 6 heceleri birleştir, 7 kelimeyi kendin oku
  function siraAdimi(n) {
    const yap = {
      1: () => { modSec('tum'); kelimeSoyle(0.9); },
      2: () => { modSec('harf'); harfSec(0); },
      3: () => { modSec('hece'); },
      4: () => { modSec('hece'); const v = veri(); if (v && heceler().length > 1) heceIsaretle(v.vurgu); },
      5: () => { modSec('hece'); heceOku(1, true); },
      6: () => { modSec('hece'); heceIsaretle('hepsi'); kelimeSoyle(0.8); },
      7: () => { window.Telaffuz.ac(kelime); },
    }[n];
    hp.sira.querySelector('[data-os="' + n + '"]').classList.add('yapildi');
    yap();
    if (n !== 7) { const hedef = n === 1 ? md.tumHeceler : n === 2 ? md.harfKartlar : hp.kartlar; setTimeout(() => hedef.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50); }
  }

  // Hece sesi: İngilizce hece kaydı (IPA'dan üretilmiş, Amerikan) varsa o çalınır; yoksa Türkçe yaklaşık okunuş
  // yardımcı olarak okunur (ekranda bu açıkça yazılır).
  function heceSesi(i, hiz, bitti) {
    const v = veri();
    if (v && window.Ses.parcaCal(v.h[i][2], bitti)) return;
    const u = soyle(heceler()[i], 'tr', 0.8 * (hiz || 1));
    if (bitti) u.onend = u.onerror = bitti;
    if (konusma) konusma.speak(u); else if (bitti) bitti();
  }
  const heceKaydiVar = () => { const v = veri(); return !!v && v.h.every((x) => window.Ses.parcaVar(x[2])); };
  hp.sira.querySelectorAll('[data-os]').forEach((b) => { b.onclick = () => siraAdimi(+b.dataset.os); });

  function heceAc(e) {
    if (e) e.stopPropagation();
    sesiKes();
    const v = veri();
    hp.kelime.textContent = kelime;
    window.Ortak.sigdir(hp.kelime, 44);
    hp.anlam.textContent = anlam;
    analizCiz(v);
    hp.kartlar.classList.remove('birlesik');
    hp.kartlar.innerHTML = '';
    heceler().forEach((h, i) => {
      if (i) { const a = document.createElement('span'); a.className = 'arti'; a.textContent = '+'; hp.kartlar.appendChild(a); }
      const b = document.createElement('button');
      const hv = v && v.h[i];
      b.className = 'hece' + (v && v.vurgu === i && heceler().length > 1 ? ' vurgulu' : '');
      b.innerHTML = '<small>' + (i + 1) + '</small>' + (v && v.vurgu === i && heceler().length > 1 ? '<span class="vbadge">VURGU</span>' : '') +
        (hv ? '<span class="en">' + isaretli(hv[0]) + '</span>' : '') + h + (hv ? '<span class="hipa">' + hv[2] + '</span>' : '');
      b.onclick = () => heceTek(i);
      hp.kartlar.appendChild(b);
    });
    hp.birles.innerHTML = enHeceler().join(' <i>+</i> ') + ' <b>=</b> <span>' + kelime + '</span>' +
      '<span class="satir2">' + heceler().join(' + ') + ' → ' + kelime.toLowerCase() + '</span>';
    hp.aciklama.innerHTML = (v ? v.h : []).map(([parca, tr, ipa, notlar], i) =>
      '<div class="acSatir"><div class="acNo">' + (i + 1) + '</div><div class="acIc">' +
      '<div class="acBas">' + isaretli(parca) + '<span class="ok">→</span><span class="tr">' + tr + '</span><span class="aipa">' + ipa + '</span></div>' +
      '<ul>' + notlar.map((n) => '<li>' + kacis(n) + '</li>').join('') + '</ul></div></div>').join('');
    hp.aciklama.parentElement.style.display = v ? '' : 'none';
    hp.adim.textContent = (heceler().length > 1
      ? 'Kelimede ' + heceler().length + ' hece var. Bir heceye dokun ya da önce her heceyi ayrı ayrı dinle ve söyle, sonra hepsini birleştirip tek seferde oku.'
      : 'Bu kelime tek hecede okunur. Dinle ve aynen tekrarla.') +
      (heceKaydiVar() ? ' Hece sesleri İngilizce kayıttan (Amerikan) çalınır.' : ' Hecelerin İngilizce ses kaydı henüz hazır değil; hece düğmeleri şimdilik Türkçe yaklaşık okunuşu okur. Doğru telaffuz için IPA\'ya ve bütün kelimenin İngilizce sesine güven.');
    hp.ders.hidden = false;
    dn.kutu.hidden = true;
    harfKur();
    tumKur();
    modSec('hece');
    hp.perde.classList.add('acik');
    hp.perde.scrollTop = 0;
    setTimeout(() => heceOku(1), 350);
  }

  function heceKapat() {
    heceSira++;
    birlestirNo++;
    if (konusma) konusma.cancel();
    mikrofonDur();
    hp.perde.classList.remove('acik');
  }

  function heceIsaretle(i) {
    hp.kartlar.classList.toggle('birlesik', i === 'hepsi');
    [...hp.kartlar.querySelectorAll('.hece')].forEach((b, j) => {
      b.classList.toggle('simdi', j === i);
      b.classList.toggle('okundu', typeof i === 'number' && j < i);
    });
    hp.birles.classList.toggle('parla', i === 'hepsi');
    [...hp.aciklama.children].forEach((r, j) => r.classList.toggle('simdi', j === i));
  }

  function heceTek(i) {
    if (!konusma) { bilgi('Bu cihaz seslendirmeyi desteklemiyor.'); return; }
    heceSira++;
    konusma.cancel();
    heceIsaretle(i);
    heceSesi(i, 1, () => heceIsaretle(-1));
  }

  const aksan = () => window.Ilerleme.veri.ayar.aksan;
  function kelimeSoyle(hiz, bitti, aksanSec) {
    heceSira++;
    window.Ses.kelime(kelime, aksanSec || aksan(), hiz, bitti);
  }

  // Heceleri sırayla (Türkçe yaklaşık sesle) oku, kartları birleştir, sonra kelimenin tamamını İngilizce oku
  function heceOku(hiz, kelimesiz) {
    if (!konusma) { bilgi('Bu cihaz seslendirmeyi desteklemiyor.'); return; }
    const no = ++heceSira;
    konusma.cancel();
    const liste = heceler();
    let i = 0;
    const adim = () => {
      if (no !== heceSira) return;
      if (i < liste.length) {
        heceIsaretle(i);
        heceSesi(i++, hiz, () => setTimeout(adim, 450 / hiz));
      } else if (kelimesiz) {
        heceIsaretle(-1);
      } else {
        heceIsaretle('hepsi');
        setTimeout(() => {
          if (no !== heceSira) return;
          // Yavaş modda İngilizce kelime iki kez: önce yavaş, sonra normal hızda
          const u = soyle(kelime.toLowerCase(), 'en', hiz < 1 ? 0.6 : 0.9, aksan());
          if (hiz < 1) u.onend = () => setTimeout(() => { if (no === heceSira) konusma.speak(soyle(kelime.toLowerCase(), 'en', 0.95, aksan())); }, 600);
          konusma.speak(u);
        }, 500);
      }
    };
    adim();
  }

  hp.dinle.onclick = () => heceOku(1);
  hp.yavas.onclick = () => heceOku(0.7);
  hp.tum.onclick = () => { heceIsaretle('hepsi'); kelimeSoyle(0.9); };
  hp.kapat.onclick = heceKapat;
  hp.denemeAc.onclick = denemeBasla;

  // ---------- Öğrenme modları: harf harf · hece hece · bütün kelime ----------
  const md = {
    butonlar: [...document.querySelectorAll('.modlar .mod')],
    bol: { harf: $('bolHarf'), hece: $('bolHece'), tum: $('bolTum') },
    harfAdim: $('harfAdim'), harfKartlar: $('harfKartlar'), harfDetay: $('harfDetay'), harfBirles: $('harfBirles'),
    harfIleri: $('harfIleri'), harfBirlestir: $('harfBirlestir'),
    tumHeceler: $('tumHeceler'), tumIpa: $('tumIpa'), tumTr: $('tumTr'), tumNormal: $('tumNormal'), tumYavas: $('tumYavas'),
  };
  // Harflerin alfabedeki adları (kelimedeki sesleriyle karıştırılmasın diye gösterilir)
  const HARF_ADI = { A: 'ey', B: 'bi', C: 'si', D: 'di', E: 'i', F: 'ef', G: 'ci', H: 'eyç', I: 'ay', J: 'cey', K: 'key', L: 'el', M: 'em',
    N: 'en', O: 'ou', P: 'pi', Q: 'kyu', R: 'ar', S: 'es', T: 'ti', U: 'yu', V: 'vi', W: 'dabılyu', X: 'eks', Y: 'uay', Z: 'zi' };
  let harfIdx = -1, birlestirNo = 0;

  function modSec(mod) {
    heceSira++; birlestirNo++;
    if (konusma) konusma.cancel();
    md.butonlar.forEach((b) => b.classList.toggle('aktif', b.dataset.mod === mod));
    Object.entries(md.bol).forEach(([k, e]) => { e.hidden = k !== mod; });
    heceIsaretle(-1);
  }
  md.butonlar.forEach((b) => { b.onclick = () => modSec(b.dataset.mod); });

  function harfKur() {
    const v = veri();
    const hf = v ? v.hf : [];
    harfIdx = -1; birlestirNo++;
    md.harfAdim.textContent = '1) Kelimeyi tanı. 2) Harflere sırayla dokun ya da "Sıradaki harf" ile ilerle; her harfin bu kelimedeki sesini oku. 3) Sonra "Birleştir" ile sesleri birleştir.';
    md.harfKartlar.className = '';
    md.harfKartlar.innerHTML = '';
    hf.forEach(([g, ipa, , vurgu], i) => {
      const b = document.createElement('button');
      b.className = 'harf' + (!ipa ? ' sessiz' : g.length > 1 ? ' grup' : '') + (vurgu ? ' vurgu' : '');
      b.innerHTML = '<span class="hb">' + g + '</span><span class="hi">' + (ipa || 'okunmaz') + '</span>';
      b.onclick = () => harfSec(i);
      md.harfKartlar.appendChild(b);
    });
    md.harfDetay.innerHTML = '<div class="dt">Bir harfe dokun ya da "Sıradaki harf" ile başla.</div>' +
      '<div class="dn">Mor kartlar: birlikte tek ses veren harfler · Üstü çizili: okunmayan harf · Turuncu nokta: vurgulu ses</div>';
    const sesli = hf.filter((x) => x[1]);
    md.harfBirles.className = '';
    md.harfBirles.innerHTML = '<div class="ipaz">' + sesli.map((x) => '<span class="nw">' + x[1] + '</span>').join(' <i>+</i> ') + ' <i>→</i> ' + kelime + '</div>' +
      '<div class="insa"><span>' + kelime + '</span></div>';
  }

  function harfSec(i) {
    const v = veri();
    if (!v || i < 0 || i >= v.hf.length) return;
    birlestirNo++;
    md.harfKartlar.classList.remove('yakin');
    const kartlar = [...md.harfKartlar.children];
    kartlar.forEach((k, j) => { k.classList.remove('birlesti'); if (k.classList.contains('simdi') && j !== i) k.classList.add('ogrenildi'); k.classList.toggle('simdi', j === i); });
    harfIdx = i;
    const [g, ipa, acik, vurgu] = v.hf[i];
    let html = '<div class="db">' + g + '<span class="ok">→</span><span class="ip">' + (ipa || '∅') + '</span></div>';
    if (!ipa) {
      html += '<div class="dt">' + g + (g.length > 1 ? ' harfleri' : ' harfi') + ' bu kelimede yazılır ama okunmaz.</div>';
    } else {
      html += '<div class="dt">Yaklaşık: ' + kacis(acik) + '</div>';
      if (g.length > 1) html += '<div class="dn">' + g.split('').join(' + ') + ' burada birlikte tek ses birimi olarak okunur.</div>';
      else if (HARF_ADI[g]) html += '<div class="dn">Dikkat: ' + g + ' harfinin adı "' + HARF_ADI[g] + '", ama bu kelimedeki sesi ' + ipa + '.</div>';
      if (vurgu) html += '<div class="dn">Bu ses vurgulu hecede; biraz daha güçlü söylenir.</div>';
    }
    if (ipa) {
      const kayit = window.Ses.parcaVar(ipa);
      html += '<div class="dn">' + (kayit ? '🔊 Bu harf grubunun sesi İngilizce kayıttan (Amerikan) çalındı. Karta tekrar dokunarak yeniden dinle.' : '🔇 Bu sesin İngilizce kaydı henüz hazır değil; sesi IPA gösteriminden ve bütün kelimenin sesinden izle.') + '</div>';
    }
    html += '<div class="dn">Türkçe karşılıklar yalnızca yardımcıdır; asıl telaffuz IPA ve İngilizce sestir.</div>';
    md.harfDetay.innerHTML = html;
    if (ipa && window.Ses.parcaCal(ipa)) return;
    sesler.tus();
  }

  function harfBirlestir() {
    const v = veri();
    if (!v) return;
    const no = ++birlestirNo;
    heceSira++;
    if (konusma) konusma.cancel();
    const kartlar = [...md.harfKartlar.children];
    kartlar.forEach((k) => k.classList.remove('simdi', 'birlesti'));
    md.harfKartlar.classList.remove('yakin');
    md.harfBirles.classList.remove('parla');
    const insa = md.harfBirles.querySelector('.insa');
    const parcalar = v.hf.map((x) => x[0]);
    md.harfDetay.innerHTML = '<div class="dt">Sesleri sırayla birleştiriyoruz…</div>';
    let k = 0;
    const adim = () => {
      if (no !== birlestirNo) return;
      if (k < parcalar.length) {
        kartlar[k].classList.add('birlesti', 'ogrenildi');
        const yapilan = parcalar.slice(0, k + 1).join(''), kalan = parcalar.slice(k + 1).join('');
        insa.innerHTML = kacis(yapilan) + '<span>' + kacis(kalan) + '</span>';
        md.harfDetay.innerHTML = '<div class="db">' + (k ? kacis(parcalar.slice(0, k).join('')) + ' + ' : '') + parcalar[k] + '<span class="ok">→</span>' + kacis(yapilan) + '</div>';
        k++;
        setTimeout(adim, 650);
      } else {
        md.harfKartlar.classList.add('yakin');
        md.harfBirles.classList.add('parla');
        insa.textContent = kelime + ' = ' + anlam;
        md.harfDetay.innerHTML = '<div class="dt">Şimdi kelimenin tamamını dinle: önce yavaş, sonra normal hızda.</div>';
        setTimeout(() => {
          if (no !== birlestirNo) return;
          kelimeSoyle(0.6, () => setTimeout(() => { if (no === birlestirNo) kelimeSoyle(0.95); }, 600));
        }, 500);
      }
    };
    adim();
  }

  md.harfIleri.onclick = () => harfSec(harfIdx + 1 < (veri() ? veri().hf.length : 0) ? harfIdx + 1 : 0);
  md.harfBirlestir.onclick = harfBirlestir;

  function tumKur() {
    const v = veri();
    const en = enHeceler();
    md.tumHeceler.innerHTML = en.map((h, i) => '<span class="' + (v && v.vurgu === i && en.length > 1 ? 'v' : '') + '">' + h + '</span>').join('<span class="nokta">·</span>');
    md.tumIpa.textContent = v ? v.ipa : '';
    md.tumTr.innerHTML = 'Yaklaşık okunuş: <b>' + kacis(okunus) + '</b><br>Anlamı: <b>' + kacis(anlam) + '</b>';
  }
  md.tumNormal.onclick = () => kelimeSoyle(0.95);
  md.tumYavas.onclick = () => kelimeSoyle(0.6);

  // ---------- Kendini dene ----------
  const dn = {
    kutu: $('deneme'), soru: $('denemeSoru'), alan: $('denemeAlan'), sonuc: $('denemeSonuc'), ilerleme: $('denemeIlerleme'),
    adimNo: $('denemeAdimNo'), atla: $('denemeAtla'), ileri: $('denemeIleri'), kapat: $('denemeKapat'),
  };
  const TanimaSinifi = window.SpeechRecognition || window.webkitSpeechRecognition;
  let adimlar = [], adimNo = 0, sonuclar = [], tanima = null;
  const karistir = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  function denemeBasla() {
    heceSira++;
    if (konusma) konusma.cancel();
    const cok = heceler().length > 1;
    adimlar = [];
    if (cok) adimlar.push(adimSirala, adimDuydugun);
    adimlar.push(adimEksik, adimOkunus);
    if (TanimaSinifi) adimlar.push(adimSoyle);
    adimNo = 0; sonuclar = [];
    hp.ders.hidden = true;
    dn.kutu.hidden = false;
    hp.perde.scrollTop = 0;
    adimGoster();
  }

  function ilerlemeYaz() {
    dn.ilerleme.innerHTML = adimlar.map((_, i) => '<span class="' + (sonuclar[i] === true ? 'dogru' : sonuclar[i] === false ? 'yanlis' : i === adimNo ? 'simdi' : '') + '"></span>').join('');
    dn.adimNo.textContent = adimNo < adimlar.length ? (adimNo + 1) + ' / ' + adimlar.length : 'Sonuç';
  }

  function adimGoster() {
    mikrofonDur();
    dn.sonuc.className = ''; dn.sonuc.innerHTML = '';
    dn.alan.innerHTML = '';
    dn.ileri.hidden = true; dn.atla.hidden = false;
    ilerlemeYaz();
    if (adimNo >= adimlar.length) { sonucGoster(); return; }
    adimlar[adimNo]();
  }

  function adimBitti(dogru, mesaj, ek) {
    if (sonuclar[adimNo] === undefined) sonuclar[adimNo] = dogru;
    dn.sonuc.className = dogru ? 'iyi' : 'kotu';
    dn.sonuc.innerHTML = kacis(mesaj) + (ek ? '<small>' + kacis(ek) + '</small>' : '');
    dn.alan.querySelectorAll('button.secenek').forEach((b) => { b.disabled = true; });
    dn.ileri.hidden = false; dn.atla.hidden = true;
    if (dogru) sesler.dogru(); else sesler.yanlis();
    ilerlemeYaz();
  }

  const dugme = (metin, sinif, tik) => {
    const b = document.createElement('button');
    b.className = 'secenek' + (sinif ? ' ' + sinif : '');
    b.innerHTML = metin;
    b.onclick = () => tik(b);
    dn.alan.appendChild(b);
    return b;
  };

  // 1) Heceleri doğru sıraya koy
  function adimSirala() {
    const en = enHeceler();
    dn.soru.innerHTML = 'Heceleri doğru sıraya koy.<span class="ipucu">Anlamı: ' + kacis(anlam) + '</span>';
    const yuvalar = document.createElement('div');
    yuvalar.className = 'yuvalar';
    const kutular = en.map(() => { const y = document.createElement('div'); y.className = 'yuva'; yuvalar.appendChild(y); return y; });
    dn.alan.appendChild(yuvalar);
    let sira = 0, hata = false;
    let karisik = karistir(en.map((h, i) => i));
    if (karisik.every((x, i) => x === i)) karisik = karisik.reverse();
    karisik.forEach((i) => {
      dugme(en[i], '', (b) => {
        if (en[i] === en[sira]) {
          kutular[sira].textContent = en[i]; kutular[sira].classList.add('dolu');
          b.classList.add('kullanildi'); b.disabled = true;
          sesler.tus();
          if (++sira === en.length) adimBitti(!hata, hata ? 'Tamamlandı, ama bir yanlış oldu.' : 'Doğru sıra!', en.join(' + ') + ' = ' + kelime);
        } else {
          hata = true;
          b.classList.remove('yanlis'); void b.offsetWidth; b.classList.add('yanlis');
          sesler.yanlis();
        }
      });
    });
  }

  // 2) Duyduğun heceyi seç
  function adimDuydugun() {
    const en = enHeceler(), tr = heceler();
    const hedef = Math.floor(Math.random() * en.length);
    const cal = () => { if (konusma) { konusma.cancel(); konusma.speak(soyle(tr[hedef], 'tr', 0.8)); } };
    dn.soru.innerHTML = 'Dinlediğin hece hangisi?<span class="ipucu">Tekrar dinlemek için 🔊 düğmesine bas.</span>';
    const d = document.createElement('button'); d.className = 'dinleDugme'; d.textContent = '🔊'; d.onclick = cal;
    const sar = document.createElement('div'); sar.style.width = '100%'; sar.appendChild(d); dn.alan.appendChild(sar);
    karistir(en.map((h, i) => i)).forEach((i) => {
      dugme(en[i], '', (b) => {
        const dogru = en[i] === en[hedef];
        b.classList.add(dogru ? 'dogru' : 'yanlis');
        if (!dogru) [...dn.alan.querySelectorAll('.secenek')].find((x) => x.textContent === en[hedef]).classList.add('dogru');
        adimBitti(dogru, dogru ? 'Doğru!' : 'Duyduğun hece ' + en[hedef] + ' idi.', en[hedef] + ' → yaklaşık "' + tr[hedef] + '"');
      });
    });
    setTimeout(cal, 300);
  }

  // 3) Eksik harfi tamamla: önce okunmayan ya da birlikte ses veren harflerden seç
  function adimEksik() {
    const v = veri();
    let adaylar = [];
    if (v) {
      let k = 0;
      v.h.forEach(([parca]) => parca.forEach(([m, t]) => { for (let j = 0; j < m.length; j++) { if (t !== 'n') adaylar.push(k + j); } k += m.length; }));
    }
    if (!adaylar.length) adaylar = [...kelime].map((_, i) => i).filter((i) => 'AEIOUY'.includes(kelime[i]));
    if (!adaylar.length) adaylar = [...kelime].map((_, i) => i);
    const yer = adaylar[Math.floor(Math.random() * adaylar.length)];
    const harf = kelime[yer];
    let sik = karistir([...'ABCDEFGHIKLMNOPRSTUWY'].filter((h) => h !== harf)).slice(0, 3);
    sik = karistir([harf, ...sik]);
    const yaz = (h) => kacis(kelime.slice(0, yer)) + '<b>' + h + '</b>' + kacis(kelime.slice(yer + 1));
    dn.soru.innerHTML = 'Eksik harfi tamamla.<span class="ipucu">' + kacis(anlam) + ' · okunuşu: ' + kacis(okunus) + '</span>';
    const k = document.createElement('div'); k.className = 'eksikKelime'; k.innerHTML = yaz('_'); dn.alan.appendChild(k);
    sik.forEach((h) => dugme(h, '', (b) => {
      const dogru = h === harf;
      b.classList.add(dogru ? 'dogru' : 'yanlis');
      k.innerHTML = yaz(harf);
      const sessiz = v && (() => { let n = 0; for (const [parca] of v.h) for (const [m, t] of parca) { if (yer >= n && yer < n + m.length) return t; n += m.length; } return 'n'; })();
      const not = sessiz === 's' ? harf + ' bu kelimede yazılır ama okunmaz.' : sessiz === 'g' ? harf + ' yanındaki harfle birlikte tek bir ses verir.' : '';
      adimBitti(dogru, dogru ? 'Doğru: ' + kelime : 'Doğrusu: ' + kelime, not);
    }));
  }

  // 4) Doğru okunuşu seç
  function adimOkunus() {
    const dogru = okunus.replace(/-/g, '·');
    const harfHarf = kelime.toLowerCase().replace(/c([eiy])/g, 's$1').replace(/w/g, 'v').replace(/q/g, 'k').replace(/x/g, 'ks');
    const degistir = (t) => {
      const ciftler = [['ı', 'a'], ['ey', 'a'], ['ay', 'i'], ['i', 'e'], ['e', 'a'], ['o', 'a'], ['u', 'o'], ['ş', 's'], ['ç', 'k'], ['c', 'g']];
      for (const [a, b] of karistir(ciftler)) { if (t.includes(a)) { const yeni = t.replace(a, b); if (yeni !== t) return yeni; } }
      return t + 'e';
    };
    let sik = [dogru, harfHarf, degistir(dogru)];
    sik = [...new Set(sik)];
    while (sik.length < 3) sik.push(degistir(sik[sik.length - 1]));
    dn.soru.innerHTML = kacis(kelime) + ' nasıl okunur?<span class="ipucu">İstersen önce 🔊 ile dinle.</span>';
    const d = document.createElement('button'); d.className = 'dinleDugme'; d.textContent = '🔊'; d.onclick = () => kelimeSoyle(0.85);
    const sar = document.createElement('div'); sar.style.width = '100%'; sar.appendChild(d); dn.alan.appendChild(sar);
    karistir(sik).forEach((s) => dugme(s, 'genis', (b) => {
      const ok = s === dogru;
      b.classList.add(ok ? 'dogru' : 'yanlis');
      if (!ok) [...dn.alan.querySelectorAll('.secenek')].find((x) => x.textContent === dogru).classList.add('dogru');
      adimBitti(ok, ok ? 'Doğru!' : 'Doğru okunuş: ' + dogru,
        s === harfHarf && !ok ? 'İngilizce kelimeler çoğu zaman yazıldığı gibi okunmaz.' : (veri() ? 'IPA: ' + veri().ipa : ''));
    }));
  }

  // 5) Söyle: telefonun ses tanıması kelimeyi anlıyor mu? (telaffuz puanı değildir)
  function adimSoyle() {
    dn.soru.innerHTML = 'Şimdi sen söyle: <b>' + kacis(kelime.toLowerCase()) + '</b>' +
      '<span class="ipucu">Mikrofona bas ve kelimeyi söyle. Telefon yalnızca kelimeyi tanıyıp tanımadığını söyler; bu bir telaffuz puanı değildir.</span>';
    const m = document.createElement('button'); m.className = 'mikrofon'; m.textContent = '🎤';
    const d = document.createElement('button'); d.className = 'dinleDugme'; d.textContent = '🔊'; d.onclick = () => kelimeSoyle(0.85);
    const sar = document.createElement('div'); sar.style.cssText = 'width:100%;display:flex;gap:18px;justify-content:center;align-items:center';
    sar.append(d, m); dn.alan.appendChild(sar);
    m.onclick = () => {
      if (tanima) { mikrofonDur(); return; }
      try {
        tanima = new TanimaSinifi();
        tanima.lang = 'en-US'; tanima.maxAlternatives = 5; tanima.interimResults = false;
        tanima.onresult = (e) => {
          const duyulan = [...e.results[0]].map((r) => r.transcript.trim().toLowerCase());
          const tanidi = duyulan.some((t) => t.replace(/[^a-z ]/g, '').split(' ').includes(kelime.toLowerCase()));
          if (tanidi) adimBitti(true, 'Telefon kelimeyi tanıdı: "' + kelime.toLowerCase() + '"', 'Bu, sesinin anlaşılır olduğunu gösterir; kusursuz telaffuz puanı değildir.');
          else { dn.sonuc.className = 'kotu'; dn.sonuc.innerHTML = 'Telefon "' + kacis(duyulan[0] || '?') + '" anladı. Bir daha dene.<small>Dinle, heceleri hatırla ve tekrar söyle. İstersen Atla.</small>'; }
        };
        tanima.onerror = (e) => {
          dn.sonuc.className = 'kotu';
          dn.sonuc.innerHTML = e.error === 'not-allowed' ? 'Mikrofon izni verilmedi.<small>İzin vermek istemezsen bu adımı atlayabilirsin.</small>' : 'Ses alınamadı, bir daha dene.';
        };
        tanima.onend = () => { tanima = null; m.classList.remove('dinliyor'); };
        tanima.start();
        m.classList.add('dinliyor');
        dn.sonuc.className = ''; dn.sonuc.textContent = 'Dinliyorum…';
      } catch (err) { tanima = null; dn.sonuc.textContent = 'Ses tanıma bu cihazda çalışmadı.'; }
    };
  }

  function mikrofonDur() { if (tanima) { try { tanima.abort(); } catch (e) {} tanima = null; } }

  function sonucGoster() {
    const dogru = sonuclar.filter((x) => x === true).length;
    dn.soru.innerHTML = '<div class="skor">' + dogru + ' / ' + adimlar.length + '</div>' +
      (dogru === adimlar.length ? 'Harika! Bu kelimenin okunuşunu öğrendin.' : 'İyi gidiyorsun. Dersi bir kez daha dinleyip tekrar deneyebilirsin.');
    dn.atla.hidden = true;
    dugme('🔁 Tekrar dene', 'genis', denemeBasla);
    dugme('📖 Derse dön', 'genis', denemeKapat);
    if (dogru === adimlar.length) sesler.bolum();
    window.Ilerleme.denemeSonucu(kelime, dogru, adimlar.length, adimlar.map((f, i) => ({ tur: f.tur, dogru: sonuclar[i] === true })));
  }

  function denemeKapat() { mikrofonDur(); dn.kutu.hidden = true; hp.ders.hidden = false; hp.perde.scrollTop = 0; }

  dn.atla.onclick = () => { if (sonuclar[adimNo] === undefined) sonuclar[adimNo] = false; adimNo++; adimGoster(); };
  dn.ileri.onclick = () => { adimNo++; adimGoster(); };
  dn.kapat.onclick = denemeKapat;

  // ---------- Dışarıya açılan arayüz ----------
  adimSirala.tur = 'hece'; adimDuydugun.tur = 'dinleme'; adimEksik.tur = 'harf'; adimOkunus.tur = 'okuma'; adimSoyle.tur = 'soyleme';
  let kapaninca = null;
  function kapatIc() {
    if (!hp.perde.classList.contains('acik')) return;
    heceKapat();
    if (kapaninca) { const f = kapaninca; kapaninca = null; f(); }
  }
  // Kendi düğmesiyle kapanınca geri tuşu kaydı da silinir; geri tuşuyla kapanınca Katman kapatIc'i çağırır
  hp.kapat.onclick = () => { if (!hp.perde.classList.contains('acik')) return; kapatIc(); window.Katman.kapandi(); };

  // Oyunda olan kelimenin anlam ve okunuşu kelime listesinden, deneme kelimelerininki ders verisinden gelir
  function bilgiler(w) {
    const v = HECE_VERI[w];
    if (!v) return null;
    const oyundaki = KELIMELER.find((x) => x[0] === w);
    return { kelime: w, anlam: oyundaki ? oyundaki[1] : (v.anlam || ''), okunus: oyundaki ? oyundaki[2] : v.h.map((x) => x[1]).join('-') };
  }

  window.Ders = {
    bilgiler,
    ac(w, secenek = {}) {
      const b = bilgiler(w);
      if (!b) return false;
      ({ kelime, anlam, okunus } = b);
      const zatenAcik = hp.perde.classList.contains('acik');
      kapaninca = secenek.kapaninca || null;
      heceAc();
      if (!zatenAcik) window.Katman.ac(kapatIc);
      window.Ilerleme.incelendi(kelime);
      if (secenek.deneme) denemeBasla();
      return true;
    },
    kapat() { if (hp.perde.classList.contains('acik')) hp.kapat.onclick(); },
    acikMi: () => hp.perde.classList.contains('acik'),
  };
})();
