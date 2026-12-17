# "2 harfli hecelerin okunuşu" sayfasının verisini üretir ve doğrular: her ikilinin örnek kelimede gerçekten
# beklenen tek sesi verdiğini CMU sözlüğü (Amerikan) + harf-ses hizalamasıyla kontrol eder. Çıktı: ../../js/ikililer.js
# Çalıştırma: cd bak-yaz/malzeme && python3 tools/ikili-uret.py
import sys, json
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sozluk, harf
L = [
 ('Ünsüz ikilileri', [('SH','ş','SHIP','ʃ'),('CH','ç','CHIP','tʃ'),('TH','peltek s','THINK','θ'),('TH','peltek z','THIS','ð'),('PH','f','PHONE','f'),('WH','u (w)','WHAT','w'),('CK','k','BACK','k'),('NG','ng','SING','ŋ'),('GH','f','COUGH','f')]),
 ('Biri okunmayan ikililer', [('KN','n','KNIFE','n'),('WR','r','WRITE','r'),('MB','m','LAMB','m'),('GN','n','SIGN','n')]),
 ('Çift harfler', [('LL','l','BALL','l'),('SS','s','KISS','s'),('FF','f','OFF','f'),('ZZ','z','BUZZ','z'),('TT','t','BUTTER','t'),('PP','p','HAPPY','p')]),
 ('Sesli ikilileri', [('AI','ey','RAIN','eɪ'),('AY','ey','DAY','eɪ'),('EE','i','SEE','i'),('EA','i','EAT','i'),('EA','e','BREAD','ɛ'),('OA','ou','BOAT','oʊ'),('OO','u','MOON','u'),('OO','kısa u','BOOK','ʊ'),('OW','au','COW','aʊ'),('OW','ou','SNOW','oʊ'),('OU','au','HOUSE','aʊ'),('OI','oy','COIN','ɔɪ'),('OY','oy','BOY','ɔɪ'),('AW','ao','SAW','ɔ'),('AU','ao','PAUSE','ɔ'),('EW','u','NEW','u'),('IE','ay','PIE','aɪ'),('UE','u','BLUE','u')]),
 ("R'li sesler", [('ER','ır','HER','ɝ'),('IR','ır','BIRD','ɝ'),('UR','ır','TURN','ɝ')]),
]
out = []
hata = 0
for ad, l in L:
    k = []
    for d, tr, w, beklenen in l:
        fon = sozluk.telaffuz(w)[0]
        h = harf.hizala(w, fon)
        i = w.find(d)
        konum = 0; ses = []; bozuk = False
        for g, fl in h:
            a, b = konum, konum + len(g)
            if a >= i and b <= i + 2: ses += fl
            elif a < i + 2 and b > i: bozuk = True
            konum = b
        ipa = ''.join(harf.ses_ipa(f) for f in ses)
        ok = (not bozuk) and ipa == beklenen
        if not ok: hata += 1
        print(('OK ' if ok else 'HATA'), d, w, fon, '->', ipa, 'beklenen', beklenen, 'bozuk' if bozuk else '')
        tam = '/' + ''.join(sozluk.analiz(w)['ipa']) + '/'
        # okunmayan harf: ikilinin içinde hiç ses vermeyen harf (KN'de K, MB'de B)
        konum = 0; sessiz = -1
        for g, fl in h:
            if not fl and len(g) == 1 and i <= konum < i + 2: sessiz = konum - i
            konum += len(g)
        if sessiz < 0 and d == 'GN':
            sessiz = 0  # hizalama GN'yi tek birim (/n/) sayar; okunmayan harf G
        if ad.startswith('Biri okunmayan') and sessiz < 0:
            sys.exit(d + ': okunmayan harf bulunamadı')
        k.append({'d': d, 'tr': tr, 'w': w, 'k': i, 'ses': '/' + beklenen + '/', 'ipa': tam, 's': sessiz})
    out.append([ad, k])
print('hata', hata)
if hata:
    sys.exit('Doğrulanamayan ikili var; dosya yazılmadı.')
yol = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'js', 'ikililer.js')
with open(yol, 'w', encoding='utf-8') as f:
    f.write('// tools/ikili-uret.py tarafından üretildi (bak-yaz/malzeme/tools). Elle değiştirme.\n')
    f.write('// [bölüm adı, [{ d: ikili, tr: Türkçe yaklaşık okunuş, w: örnek kelime, k: ikilinin kelimedeki yeri,\n')
    f.write('//   ses: ikilinin sesi (IPA), ipa: kelimenin Amerikan IPA\'sı (CMU), s: okunmayan harfin ikilideki yeri ya da -1 }]]\n')
    f.write('window.IKILILER = ' + json.dumps(out, ensure_ascii=False) + ';\n')
print('yazıldı:', sum(len(x[1]) for x in out), 'ikili')
