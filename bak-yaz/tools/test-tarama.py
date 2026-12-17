#!/usr/bin/env python3
"""Uçtan uca tarama testi (Playwright + Chromium gerekir: pip install playwright && playwright install chromium).
Bütün dersleri sırayla açar, her adımda ekrandan taşan öğe arar, mini sınavları doğru cevaplarla çözer
(58 dersin hepsi geçilmeli), sonra bütün kelimelerin analiz sayfasını açar. Kullanım: python3 tools/test-tarama.py [genişlik]"""
import asyncio, json, sys, os
ADRES = 'file://' + os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html')
from playwright.async_api import async_playwright
TASMA = """(sec) => { const W = innerWidth; const out=[]; document.querySelectorAll(sec + ' *').forEach(el => { if (!el.offsetParent && getComputedStyle(el).position!=='fixed') return; const r = el.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1)) { const p = el.closest('.aksan,.ses-tablo,.dg-noktalar,#dersNoktalar,.cipler'); if (!p) out.push((el.id||el.className||el.tagName)+':'+(el.textContent||'').trim().slice(0,30)+':'+Math.round(r.right)); } }); return out.slice(0,3); }"""
async def main():
    W = int(sys.argv[1]) if len(sys.argv) > 1 else 360
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':W,'height':640}, device_scale_factor=1)
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("""Object.defineProperty(window,"speechSynthesis",{value:{getVoices:()=>[],cancel(){},speak(u){setTimeout(()=>u.onend&&u.onend(),5)}}});""")
        await pg.add_init_script("if(!localStorage.getItem('ingtel-v1'))localStorage.setItem('ingtel-v1',JSON.stringify({v:2,ayar:{aksan:'us',aksanSecildi:true,efekt:true}}))"); await pg.goto(ADRES); await pg.wait_for_timeout(300)
        sorun = []
        for s in ['ana','kelimeler','pratik','ilerleme']:
            await pg.click(f'#altMenu button[data-s={s}]'); await pg.wait_for_timeout(150)
            t = await pg.evaluate(TASMA, '#kabuk')
            if t: sorun.append((s, t))
        ids = await pg.evaluate("window.Dersler.liste().map(d=>d.id)")
        gecen = 0
        for id_ in ids:
            await pg.evaluate(f"window.Dersler.ac('{id_}')"); await pg.wait_for_timeout(120)
            adim = 0
            while not await pg.is_visible('.sn-soru') and adim < 25:
                t = await pg.evaluate(TASMA, '#dersEkrani')
                if t: sorun.append((id_, adim, t))
                await pg.click('#dersIleri'); await pg.wait_for_timeout(60); adim += 1
            # sınavı doğru cevaplarla çöz
            n = 0
            while await pg.is_visible('.sn-soru') and n < 40:
                t = await pg.evaluate(TASMA, '#dersEkrani')
                if t: sorun.append((id_, 'sinav', t))
                i = await pg.evaluate("window.Dersler._cevap()")
                await pg.click(f'.sn-secenek[data-i="{i}"]'); await pg.wait_for_timeout(30)
                t = await pg.evaluate(TASMA, '#dersEkrani')
                if t: sorun.append((id_, 'sinav-sonuc', t))
                await pg.click('#snIleri'); await pg.wait_for_timeout(30); n += 1
            ok = await pg.evaluate(f"window.Dersler.durum('{id_}')")
            if ok == 'tamam': gecen += 1
            else: sorun.append((id_, 'gecmedi', ok))
            t = await pg.evaluate(TASMA, '#dersEkrani')
            if t: sorun.append((id_, 'sonuc', t))
            await pg.click('#snDersler'); await pg.wait_for_timeout(120)
                # bütün kelimelerin analiz sayfası
        ws = await pg.evaluate("Object.keys(window.HECELER)")
        for w in ws:
            await pg.evaluate(f"window.Ders.ac('{w}')"); await pg.wait_for_timeout(450)
            t = await pg.evaluate(TASMA, '#hecePerde')
            if t: sorun.append((w, t))
            await pg.evaluate("window.Ders.kapat()"); await pg.wait_for_timeout(15)
        print(W, 'ders geçti', gecen, '/', len(ids), 'kelime', len(ws))
        print('SORUN', len(sorun))
        from collections import Counter
        c = Counter(str(x[-1][0]).split(':')[0] if isinstance(x[-1], list) else str(x[-1]) for x in sorun); print(c.most_common(15))
        [print(' ', x) for x in sorun[:12]]
        print('ERR', errs[:5])
        await b.close()
        sys.exit(1 if sorun or errs or gecen != len(ids) else 0)
asyncio.run(main())
