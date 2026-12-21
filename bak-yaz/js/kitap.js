// Pingoli — İngilizce Kitaplar: kitaplık ve yaprak çevirmeli okuyucu. Veri: js/kitaplar.js (tools/kitap-uret.py).
// Sayfada yalnızca İngilizce metin var. Kelimeye dokununca kelime yavaşça (Amerikan sesi) okunur ve üstünde iki kutu açılır:
// yeşil = anlamı, turuncu = Türkçe okunuşu (dokununca tekrar okunur). Her cümlenin sonunda oynatma pini: cümlenin tamamı
// okunur, kelimeleri vurgulanır. "Türkçesi" düğmesi sayfanın çevirisini açar.
// Kitap kaldığı sayfadan açılır (yalnızca bu telefonda saklanır).
(() => {
  'use strict';
  const ANAHTAR = 'ingtel-kitap';
  const kacis = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const kitaplar = () => window.KITAPLAR || [];
  const bul = (id) => kitaplar().find((k) => k.id === id);

  let kayit;
  try { kayit = JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (e) { kayit = {}; }
  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch (e) {} };

  // Kapak resimleri
  const SIMGE = {
    top: '<svg viewBox="0 0 70 70"><circle cx="35" cy="35" r="26" fill="#e8322a"/><path d="M14 30 q21 -12 42 0 M12 42 q23 10 46 0" stroke="#fff" stroke-width="4" fill="none" opacity=".85"/><circle cx="26" cy="24" r="6" fill="#fff" opacity=".5"/></svg>',
    kedi: '<svg viewBox="0 0 70 70"><path d="M17 22 l4 -14 l10 10 h8 l10 -10 l4 14 q6 8 6 18 q0 22 -22 22 q-22 0 -22 -22 q0 -10 6 -18z" fill="#fff"/><circle cx="27" cy="38" r="4" fill="#3a8a3a"/><circle cx="43" cy="38" r="4" fill="#3a8a3a"/><path d="M32 46 h6 l-3 3z" fill="#f08aa0"/><path d="M20 47 h-9 M20 51 h-8 M50 47 h9 M50 51 h8" stroke="#fff" stroke-width="2" opacity=".8"/></svg>',
    ahir: '<svg viewBox="0 0 70 70"><path d="M10 34 l25 -20 l25 20 v26 h-50z" fill="#d8342c"/><path d="M10 34 l25 -20 l25 20" fill="none" stroke="#fff" stroke-width="3"/><rect x="26" y="40" width="18" height="20" fill="#fff"/><path d="M26 40 l18 20 M44 40 l-18 20" stroke="#d8342c" stroke-width="2.5"/><circle cx="35" cy="28" r="4" fill="#fff"/></svg>',
  };
  const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#6a52c9"/><path d="M9.5 7.5 L17 12 L9.5 16.5 Z" fill="#fff"/></svg>';

  function ilerleme(k) {
    const r = kayit[k.id] || {}, n = k.sayfalar.length;
    return { sayfa: r.sayfa || 0, okunan: Math.min(n, r.okunan || 0), n, bitti: (r.okunan || 0) >= n };
  }

  // ---------- Kitaplık ----------
  function kitaplikHtml() {
    return `
      <div class="ust">
        <button class="geri" id="geri" aria-label="Geri">←</button>
        <h1 class="baslik">İngilizce Kitaplar</h1>
      </div>
      <p class="aciklama">Kısa ve basit hikâyeler. Kelimeye dokun: Amerikan sesiyle okunur. Cümlenin sonundaki ${PIN.replace('<svg', '<svg class="pin-ic"')} ile cümlenin tamamını dinle.</p>
      <div class="kt-liste">${kitaplar().map((k) => {
        const p = ilerleme(k);
        return `<button class="kt-kitap" data-git="kt-${k.id}">
          <span class="kt-kapak-kucuk kt-${k.renk}">${SIMGE[k.simge] || ''}</span>
          <span class="kt-bilgi"><b>${kacis(k.ad)}</b><small>${kacis(k.tr)} · ${p.n} sayfa · Seviye ${k.seviye}</small>
          <em class="${p.bitti ? 'bitti' : ''}">${p.bitti ? '✓ Okundu' : p.okunan ? `${p.okunan} / ${p.n} sayfa okundu` : 'Henüz başlanmadı'}</em></span>
          <span class="kart-ok" aria-hidden="true">›</span></button>`;
      }).join('')}</div>`;
  }

  // ---------- Okuyucu ----------
  let durum = null; // { k, n, mesgul }

  function sayfaEl(k, i) {
    const d = document.createElement('div');
    const N = k.sayfalar.length;
    if (i === 0) {
      d.className = `kt-kapak kt-${k.renk}`;
      d.innerHTML = `<span class="kt-simge">${SIMGE[k.simge] || ''}</span><b>${kacis(k.ad)}</b><small>${kacis(k.tr)}</small><em>Pingoli Kitaplık · Seviye ${k.seviye}</em><span class="kt-dokun">Açmak için dokun ›</span>`;
      return d;
    }
    d.className = 'kt-yaprak';
    if (i > N) {
      d.innerHTML = `<div class="kt-son"><b>🎉 Kitap bitti!</b><p>${kacis(k.tr)} kitabını okudun. Harika!</p>
        <button class="buyuk-buton" data-kt="bastan">🔄 Baştan oku</button><button class="btn-ince" data-git="kitaplar">Kitaplığa dön</button></div>`;
      return d;
    }
    const s = k.sayfalar[i - 1];
    let h = `<div class="kt-bas">${kacis(k.ad)}</div><div class="kt-metin">`;
    s.c.forEach((cm, si) => {
      h += cm.k.map(([w, anlam, ok]) => `<span class="kt-k" data-s="${si}" data-w="${kacis(w)}" data-a="${kacis(anlam)}" data-o="${kacis(ok)}">${kacis(w)}</span>`).join(' ');
      h += ` <button class="kt-pin" data-s="${si}" aria-label="Cümleyi dinle">${PIN}</button> `;
    });
    h += `</div><div class="kt-cev">${kacis(s.t)}</div>
      <div class="kt-ayak"><button class="kt-tr">Türkçesi</button><span>— ${i} —</span><span class="kt-bos"></span></div>
      <div class="kt-kose" data-kt="ileri" aria-label="Sonraki sayfa"></div>`;
    d.innerHTML = h;
    return d;
  }

  // Yazı normal boyda (15.5 px); küçük ekrana sığmazsa biraz küçülür (en az %80)
  function sigdir(el) {
    const m = el.querySelector('.kt-metin');
    if (!m) return;
    let o = 1;
    el.style.setProperty('--kt-olcek', o);
    while (el.scrollHeight > el.clientHeight + 1 && o > 0.8) { o -= 0.04; el.style.setProperty('--kt-olcek', o.toFixed(2)); }
  }

  function noYaz() {
    const { k, n } = durum, N = k.sayfalar.length;
    const e = document.getElementById('kt-no');
    if (e) e.textContent = n === 0 ? 'Kapak' : n > N ? 'Son' : `${n} / ${N}`;
    kayit[k.id] = { sayfa: n > N ? 0 : n, okunan: Math.max((kayit[k.id] || {}).okunan || 0, Math.min(n, N)) };
    kaydet();
  }

  function cevir(y) {
    const d = durum;
    if (!d || d.mesgul) return;
    const N = d.k.sayfalar.length, h = d.n + y;
    if (h < 0 || h > N + 1) return;
    d.mesgul = true;
    window.Ses.sus();
    const sahne = document.getElementById('kt-sahne'), eski = sahne.firstElementChild;
    const ease = 'cubic-bezier(.45,.05,.4,1)', sure = 850;
    const donen = (on) => { const w = document.createElement('div'); w.className = 'kt-donen'; w.appendChild(on); const a = document.createElement('div'); a.className = 'kt-arka'; w.appendChild(a); return w; };
    const bitti = (son) => { sahne.innerHTML = ''; sahne.appendChild(son); sigdir(son); d.n = h; d.mesgul = false; noYaz(); };
    const azHareket = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (azHareket || !eski || !eski.animate) { bitti(sayfaEl(d.k, h)); return; }
    if (y > 0) {
      const alt = sayfaEl(d.k, h), g = document.createElement('div');
      g.className = 'kt-golge';
      sahne.innerHTML = ''; sahne.appendChild(alt); sigdir(alt); sahne.appendChild(g);
      const w = donen(eski); sahne.appendChild(w);
      g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: sure, easing: ease });
      w.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-60deg) translateZ(4px)', offset: 0.35 }, { transform: 'rotateY(-180deg)' }], { duration: sure, easing: ease })
        .onfinish = () => bitti(alt);
    } else {
      const ust = sayfaEl(d.k, h), w = donen(ust);
      w.style.transform = 'rotateY(-180deg)';
      sahne.appendChild(w); sigdir(ust);
      w.animate([{ transform: 'rotateY(-180deg)' }, { transform: 'rotateY(-60deg) translateZ(4px)', offset: 0.65 }, { transform: 'rotateY(0deg)' }], { duration: sure, easing: ease })
        .onfinish = () => bitti(ust);
    }
  }

  function ac(id, ekran) {
    const k = bul(id);
    if (!k) { location.hash = 'kitaplar'; return; }
    const N = k.sayfalar.length;
    const kalinan = Math.min(N, (kayit[k.id] || {}).sayfa || 0);
    durum = { k, n: kalinan, mesgul: false };
    ekran.innerHTML = `
      <div class="ust">
        <button class="geri" id="geri" aria-label="Geri">←</button>
        <h1 class="baslik kt-baslik">${kacis(k.ad)}</h1>
      </div>
      <div class="kt-masa">
        <div class="kt-sahne" id="kt-sahne"></div>
        <div class="kt-alt"><button class="kt-ok" data-kt="geri" aria-label="Önceki sayfa">◀</button><span id="kt-no"></span><button class="kt-ok" data-kt="ileri" aria-label="Sonraki sayfa">▶</button></div>
      </div>`;
    ekran.scrollTop = 0;
    const sahne = document.getElementById('kt-sahne');
    const ilk = sayfaEl(k, kalinan);
    sahne.appendChild(ilk); sigdir(ilk);
    noYaz();
    document.getElementById('geri').onclick = () => { window.Ses.sus(); if (history.length > 1) history.back(); else location.hash = 'kitaplar'; };

    let x0 = null, y0 = null;
    sahne.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    sahne.addEventListener('touchend', (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) cevir(dx < 0 ? 1 : -1);
      x0 = null;
    });
    ekran.querySelector('.kt-masa').addEventListener('click', (e) => {
      const t = e.target;
      const yon = t.closest('[data-kt]');
      if (yon) {
        const a = yon.dataset.kt;
        if (a === 'ileri') return cevir(1);
        if (a === 'geri') return cevir(-1);
        if (a === 'bastan') { durum.n = 0; const s = sayfaEl(k, 0); sahne.innerHTML = ''; sahne.appendChild(s); noYaz(); return; }
      }
      if (t.closest('.kt-kapak')) return cevir(1);
      if (t.closest('.kt-tr')) {
        const c = sahne.querySelector('.kt-yaprak .kt-cev');
        if (c) { c.classList.toggle('acik'); t.closest('.kt-tr').textContent = c.classList.contains('acik') ? 'Kapat' : 'Türkçesi'; }
        return;
      }
      if (t.closest('.kt-balon')) return;
      const pin = t.closest('.kt-pin');
      if (pin) {
        kapat(sahne);
        const si = +pin.dataset.s, cm = k.sayfalar[durum.n - 1].c[si];
        const ks = sahne.querySelectorAll(`.kt-k[data-s="${si}"]`);
        const bit = () => { ks.forEach((x) => x.classList.remove('okunuyor')); pin.classList.remove('caliyor'); };
        sahne.querySelectorAll('.kt-k.okunuyor').forEach((x) => x.classList.remove('okunuyor'));
        ks.forEach((x) => x.classList.add('okunuyor')); pin.classList.add('caliyor');
        window.Ses.cumle(cm.id, cm.metin, bit);
        return;
      }
      const kel = t.closest('.kt-k');
      if (kel) return kelimeAc(kel, sahne);
      kapat(sahne);
    });
  }

  // Kelime balonu: solda anlamı (yeşil), sağda okunuşu (turuncu); kelime yavaş okunur
  const kelimeOku = (w) => window.Ses.soyle(w.toLowerCase(), 0.7, 0.8);
  function kapat(sahne) {
    sahne.querySelectorAll('.kt-balon').forEach((b) => b.remove());
    sahne.querySelectorAll('.kt-k.sec').forEach((b) => b.classList.remove('sec'));
  }
  function kelimeAc(kel, sahne) {
    const acikti = kel.classList.contains('sec');
    kapat(sahne);
    const w = kel.dataset.w.replace(/[^A-Za-z']/g, '');
    kelimeOku(w);
    if (acikti) return;
    const yap = kel.closest('.kt-yaprak');
    kel.classList.add('sec');
    const b = document.createElement('div');
    b.className = 'kt-balon';
    const anlam = kel.dataset.a && kel.dataset.a !== '—' ? kel.dataset.a : '—';
    b.innerHTML = `<span class="kt-anlam">${kacis(anlam)}</span><button class="kt-okunus" aria-label="Tekrar dinle">${kacis(kel.dataset.o || w)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>`;
    yap.appendChild(b);
    const yr = yap.getBoundingClientRect(), wr = kel.getBoundingClientRect(), br = b.getBoundingClientRect();
    let x = wr.left + wr.width / 2 - yr.left - br.width / 2;
    x = Math.max(6, Math.min(x, yr.width - br.width - 6));
    let y = wr.top - yr.top - br.height - 10, yon = 'ust';
    if (y < 4) { y = wr.bottom - yr.top + 10; yon = 'alt'; }
    b.style.left = x + 'px'; b.style.top = y + 'px';
    b.classList.add(yon);
    b.style.setProperty('--ok', (wr.left + wr.width / 2 - yr.left - x) + 'px');
    b.querySelector('.kt-okunus').onclick = (e) => { e.stopPropagation(); kelimeOku(w); };
  }

  window.Kitap = { kitaplikHtml, ac, _cevir: cevir, _durum: () => durum }; // _cevir, _durum: testler için
})();
