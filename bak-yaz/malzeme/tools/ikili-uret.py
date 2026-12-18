# "2 harfli hecelerin okunuşu" sayfasının verisini üretir ve doğrular: her ikilinin örnek kelimede gerçekten
# beklenen tek sesi verdiğini CMU sözlüğü (Amerikan) + harf-ses hizalamasıyla kontrol eder. Çıktı: ../../js/ikililer.js
# Çalıştırma: cd bak-yaz/malzeme && python3 tools/ikili-uret.py
import sys, json
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sozluk, harf
# Aynı ikilinin bütün sesleri aynı bölümde ve yan yana durur (ilk yazılan en yaygın sesi).
# Sayfada birden çok sesi olan ikililer bölümün başında, her biri yeni satırda; sesler renkle ayrılır.
L = [
 ('Ünsüz ikilileri', [('SH','ş','SHIP','ʃ'),('CH','ç','CHIP','tʃ'),('CH','k','SCHOOL','k'),('CH','ş','CHEF','ʃ'),('TH','peltek s','THINK','θ'),('TH','peltek z','THIS','ð'),('PH','f','PHONE','f'),('WH','u (w)','WHAT','w'),('WH','h','WHO','h'),('CK','k','BACK','k'),('NG','ng','SING','ŋ'),('GH','f','COUGH','f'),('GH','g','GHOST','ɡ')]),
 ('Biri okunmayan ikililer', [('KN','n','KNIFE','n'),('WR','r','WRITE','r'),('MB','m','LAMB','m'),('GN','n','SIGN','n')]),
 ('Çift harfler', [('LL','l','BALL','l'),('SS','s','KISS','s'),('SS','z','DESSERT','z'),('FF','f','OFF','f'),('ZZ','z','BUZZ','z'),('TT','t','BUTTER','t'),('PP','p','HAPPY','p')]),
 ('Sesli ikilileri', [('AI','ey','RAIN','eɪ'),('AI','e','SAID','ɛ'),('AY','ey','DAY','eɪ'),('EE','i','SEE','i'),('EA','i','EAT','i'),('EA','e','BREAD','ɛ'),('EA','ey','GREAT','eɪ'),('OA','ou','BOAT','oʊ'),('OA','o','BROAD','ɔ'),('OO','u','MOON','u'),('OO','kısa u','BOOK','ʊ'),('OO','a','BLOOD','ʌ'),('OW','au','COW','aʊ'),('OW','ou','SNOW','oʊ'),('OU','au','HOUSE','aʊ'),('OU','u','YOU','u'),('OU','a','TOUCH','ʌ'),('OU','kısa u','COULD','ʊ'),('OI','oy','COIN','ɔɪ'),('OY','oy','BOY','ɔɪ'),('AW','o','SAW','ɔ'),('AU','o','PAUSE','ɔ'),('EW','u','NEW','u'),('IE','ay','PIE','aɪ'),('IE','i','FIELD','i'),('IE','e','FRIEND','ɛ'),('UE','u','BLUE','u')]),
 ("R'li sesler", [('ER','ır','HER','ɝ'),('IR','ır','BIRD','ɝ'),('UR','ır','TURN','ɝ')]),
 ('Daha az görülen ünsüz ikilileri', [('SC','s','SCIENCE','s'),('GU','g','LEAGUE','ɡ'),('RH','r','RHYTHM','r'),('PS','s','PSYCHOLOGY','s')]),
 ('Daha az görülen çift harfler', [('BB','b','RABBIT','b'),('DD','d','LADDER','d'),('GG','g','EGG','ɡ'),('MM','m','SUMMER','m'),('NN','n','DINNER','n'),('RR','r','CARRY','r'),('CC','k','SOCCER','k')]),
 ('Daha az görülen sesli ikilileri', [('EY','i','KEY','i'),('EY','ey','THEY','eɪ'),('EI','i','RECEIVE','i'),('EI','ey','VEIN','eɪ'),('EI','ay','HEIST','aɪ'),('UI','u','FRUIT','u'),('UI','ė','BUILD','ɪ'),('OE','ou','TOE','oʊ'),('UY','ay','BUY','aɪ'),('EO','i','PEOPLE','i'),('EU','u','NEUTRAL','u')]),
]
# Kelimenin Türkçe yaklaşık okunuşu: ikililerin okunuşuyla AYNI harflerle yazılır (bir ses her yerde aynı yazılır).
# /ɪ/ -> ė, /oʊ/ -> ou, /ɔ/ -> o, /ɝ/ ve /ɚ/ -> ır, TH'nin iki sesi (/θ/, /ð/) Türkçe harfle yazılamadığı için -> th
# Kısa /ɪ/ (SHIP) Türkçede yok; kulağa "i" ile "e" arası gelir → ė. /æ/ (CAT) "e" ile "a" arası → ä (Türkçe harflerle karışmasın diye ayrı harfler)
TR = dict(sozluk.TR, OW='ou', TH='th', DH='th', IH='ė', AE='ä')


def kelime_tr(fon, ikili_fon):
    """fon: CMU fonemleri; ikili_fon: ikiliye ait fonem sıra numaraları.
    Döner: (okunuş, ikilinin okunuştaki başlangıcı, uzunluğu). Heceler '-' ile ayrılır."""
    yazi, bas, son, i = '', None, None, 0
    for hi, hece in enumerate(sozluk.hecele(fon)):
        if hi:
            yazi += '-'
        for j, (f, v) in enumerate(hece):
            if f == 'AH':
                t = 'a' if v == 1 else 'ı'
            elif f == 'ER':
                t = 'ır'
            elif f == 'Y' and j + 1 < len(hece) and hece[j + 1][0] == 'UW':
                t = 'y'
            else:
                t = TR[f]
            if i in ikili_fon:
                if bas is None:
                    bas = len(yazi)
                son = len(yazi) + len(t)
            yazi += t
            i += 1
    return yazi, (bas if bas is not None else -1), ((son - bas) if bas is not None else 0)


# İkilinin okunuşu kelimenin okunuşunda bu şekilde geçmeli
HEDEF = {'u (w)': 'u', 'kısa u': 'u', 'peltek s': 'th', 'peltek z': 'th'}

# Örnek kelimelerin Türkçe anlamları (sınavdaki "eksik ikili" sorusu için)
ANLAM = {
    'CHIP': 'cips', 'SCHOOL': 'okul', 'CHEF': 'aşçı', 'THINK': 'düşünmek', 'THIS': 'bu', 'WHAT': 'ne', 'WHO': 'kim',
    'COUGH': 'öksürmek', 'GHOST': 'hayalet', 'SHIP': 'gemi', 'PHONE': 'telefon', 'BACK': 'arka', 'SING': 'şarkı söylemek',
    'KNIFE': 'bıçak', 'WRITE': 'yazmak', 'LAMB': 'kuzu', 'SIGN': 'işaret', 'KISS': 'öpücük', 'DESSERT': 'tatlı', 'BALL': 'top',
    'OFF': 'kapalı', 'BUZZ': 'vızıltı', 'BUTTER': 'tereyağı', 'HAPPY': 'mutlu', 'RAIN': 'yağmur', 'SAID': 'dedi', 'EAT': 'yemek',
    'BREAD': 'ekmek', 'GREAT': 'harika', 'BOAT': 'tekne', 'BROAD': 'geniş', 'MOON': 'ay (gökteki)', 'BOOK': 'kitap',
    'BLOOD': 'kan', 'COW': 'inek', 'SNOW': 'kar', 'HOUSE': 'ev', 'YOU': 'sen', 'TOUCH': 'dokunmak', 'COULD': 'yapabildi',
    'PIE': 'turta', 'FIELD': 'tarla', 'FRIEND': 'arkadaş', 'DAY': 'gün', 'SEE': 'görmek', 'COIN': 'madeni para', 'BOY': 'erkek çocuk',
    'SAW': 'gördü', 'PAUSE': 'duraklama', 'NEW': 'yeni', 'BLUE': 'mavi', 'HER': 'onu (kadın)', 'BIRD': 'kuş', 'TURN': 'dönmek',
    'SCIENCE': 'bilim', 'LEAGUE': 'lig', 'RHYTHM': 'ritim', 'PSYCHOLOGY': 'psikoloji', 'RABBIT': 'tavşan', 'LADDER': 'merdiven',
    'EGG': 'yumurta', 'SUMMER': 'yaz (mevsim)', 'DINNER': 'akşam yemeği', 'CARRY': 'taşımak', 'SOCCER': 'futbol', 'KEY': 'anahtar',
    'THEY': 'onlar', 'RECEIVE': 'teslim almak', 'VEIN': 'damar', 'HEIST': 'soygun', 'FRUIT': 'meyve', 'BUILD': 'inşa etmek',
    'TOE': 'ayak parmağı', 'BUY': 'satın almak', 'PEOPLE': 'insanlar', 'NEUTRAL': 'tarafsız',
}
_SOZ = None
def sozlukte(w):
    global _SOZ
    if _SOZ is None:
        import cmudict
        _SOZ = cmudict.dict()
    return w.lower() in _SOZ

out = []
hata = 0
for ad, l in L:
    k = []
    for d, tr, w, beklenen in l:
        fon = sozluk.telaffuz(w)[0]
        h = harf.hizala(w, fon)
        i = w.find(d)
        konum = 0; ses = []; bozuk = False; fi = 0; ikili_fon = set()
        for g, fl in h:
            a, b = konum, konum + len(g)
            if a >= i and b <= i + 2:
                ses += fl
                ikili_fon.update(range(fi, fi + len(fl)))
            elif a < i + 2 and b > i: bozuk = True
            fi += len(fl)
            konum = b
        ipa = ''.join(harf.ses_ipa(f) for f in ses)
        wtr, wk, wn = kelime_tr(fon, ikili_fon)
        hedef = HEDEF.get(tr, tr)
        uyum = wtr[wk:wk + wn] == hedef
        ok = (not bozuk) and ipa == beklenen and uyum
        if not ok: hata += 1
        print(('OK ' if ok else 'HATA'), d, tr, '|', w, wtr, '[' + wtr[wk:wk + wn] + ']', 'bozuk' if bozuk else '', '' if uyum else 'TÜRKÇE UYUŞMUYOR')
        tam = '/' + ''.join(sozluk.analiz(w)['ipa']) + '/'
        # okunmayan harf: ikilinin içinde hiç ses vermeyen harf (KN'de K, MB'de B)
        konum = 0; sessiz = -1
        for g, fl in h:
            if not fl and len(g) == 1 and i <= konum < i + 2: sessiz = konum - i
            konum += len(g)
        # Hizalama bu ikilileri tek birim sayar; okunmayan harf elle belirtilir
        ELLE = {('GN', 'SIGN'): 0, ('WH', 'WHO'): 0, ('SC', 'SCIENCE'): 1, ('GH', 'GHOST'): 1, ('RH', 'RHYTHM'): 1, ('PS', 'PSYCHOLOGY'): 0}
        if sessiz < 0 and (d, w) in ELLE:
            sessiz = ELLE[(d, w)]
        if ad.startswith('Biri okunmayan') and sessiz < 0:
            sys.exit(d + ': okunmayan harf bulunamadı')
        if w not in ANLAM:
            sys.exit(w + ': Türkçe anlamı yok')
        # kelimede okunmayan bütün harflerin yeri (sınavda yanlış şık olmasınlar)
        konum = 0; ss = []
        for g, fl in h:
            if not fl: ss += list(range(konum, konum + len(g)))
            konum += len(g)
        if sessiz >= 0 and i + sessiz not in ss: ss.append(i + sessiz)
        k.append({'d': d, 'tr': tr, 'w': w, 'a': ANLAM[w], 'k': i, 'ses': '/' + beklenen + '/', 'ipa': tam, 's': sessiz, 'ss': sorted(ss),
                  'wtr': wtr, 'wk': wk, 'wn': wn})
    out.append([ad, k])
# Her bölümde: birden çok sesi olan ikililer başta (ilk görülme sırasıyla, sesleri yan yana), sonra tek sesliler.
# n: ikilinin kaçıncı sesi (0 = en yaygın), c: o ikilinin bu bölümdeki ses sayısı
for b in out:
    sayi = {}
    for x in b[1]:
        x['n'] = sayi.get(x['d'], 0); sayi[x['d']] = x['n'] + 1
    sira = list(dict.fromkeys(x['d'] for x in b[1]))
    coklu = [d for d in sira if sayi[d] > 1]
    tekli = [d for d in sira if sayi[d] == 1]
    b[1] = [x for d in coklu + tekli for x in b[1] if x['d'] == d]
    for x in b[1]:
        x['c'] = sayi[x['d']]
tum = [x['d'] for b in out for x in b[1]]
ayri = [d for d in set(tum) if len({i for i, b in enumerate(out) for x in b[1] if x['d'] == d}) > 1]
if ayri:
    sys.exit('Aynı ikili birden çok bölümde: ' + ', '.join(ayri))
# ---------- Her ses için en fazla 10 örnek kelime ----------
# Kaynak: wordfreq (İngilizcede kullanım sıklığı) + Webster 1934 sözlüğünün küçük harfli kelimeleri (özel isimleri,
# çekimli biçimleri ve yeni argo kelimeleri eler). Her kelime CMU + harf-ses hizalamasıyla doğrulanır: ikili kelimede
# bir kez geçmeli, beklenen sesi vermeli ve Türkçe okunuşta ikilinin okunuşu birebir görünmeli.
ENGEL = set('''FUCK FUCKING SHIT WHORE WHORES DAMN HELL BITCH ASS SEX SEXY KILL GUN DRUG DRUGS MURDER DEATH DEAD DIE DIED BLOODY
NAZI GAY PORN BOMB BOMBS BOMBING BOMBER BOMBED STABBED ROBBERY CHRIST CHRISTIAN JEWISH JEWS HEROIN UGH GONNA WANNA GOTTA PSYCHO PSYCH
JOE POE COE ROE DOE HARRY BOBBY LEWIS PEYTON SHAW WRIGHT MICHIGAN SCHNEIDER STEIN MARSEILLES RHINE RHEA TREY CHEVY CHIEN GUINEA
AW YEA WOMB SORGHUM BLOODTHIRSTY BLOODSHED BLOODIED BLOODED ASSAULT FRAUD SUE COUP APARTHEID ATHEISM SEIZURE LEUKEMIA PNEUMONIA
RHEUMATOID PSEUDO NEUTRALIZE GRANDEUR PHARMACEUTICAL TOMB GHOUL GHASTLY GHETTO LAWSUIT
DOUCHE BOSCH LAURA JIMMY PHOENIX SHEA REA BEY DEY LEI SEINE WEIR PASTEUR RHO PSI STABBING GERMAN WOUNDED PSORIASIS TECH'''.split())
EKLER = ('S', 'ES', 'ED', 'D', 'ING', 'ER', 'ERS', 'LY', 'Y', 'EST')
_ADAY = None


def adaylar():
    global _ADAY
    if _ADAY is None:
        from wordfreq import top_n_list
        from english_words import get_english_words_set
        web2 = {w for w in get_english_words_set(['web2'], lower=False) if w.islower()}
        _ADAY = [w.upper() for w in top_n_list('en', 40000) if w.isalpha() and len(w) >= 2 and w in web2 and w.upper() not in ENGEL]
    return _ADAY


def ornek_bilgi(w, d, beklenen, tr):
    """Kelime uygunsa [kelime, ikilinin yeri, Türkçe okunuş, okunuştaki yeri, uzunluğu], değilse None."""
    if w.count(d) != 1:
        return None
    try:
        fon = sozluk.telaffuz(w)[0]
        h = harf.hizala(w, fon)
    except Exception:
        return None
    if not h:
        return None
    i = w.find(d); konum = 0; fi = 0; ses = []; ikili_fon = set()
    for g, fl in h:
        a, b = konum, konum + len(g)
        if a >= i and b <= i + 2:
            ses += fl; ikili_fon.update(range(fi, fi + len(fl)))
        elif a < i + 2 and b > i:
            return None
        fi += len(fl); konum = b
    if ''.join(harf.ses_ipa(f) for f in ses) != beklenen:
        return None
    try:
        wtr, wk, wn = kelime_tr(fon, ikili_fon)
    except KeyError:
        return None
    if wtr[wk:wk + wn] != HEDEF.get(tr, tr):
        return None
    return [w, i, wtr, wk, wn]


def parcalar(w, i, wtr):
    """Kelimeyi ses parçalarına böler: [[harfler, Türkçe okunuş, ikili mi 1/0], ...]. İkiliye ait harfler tek parça;
    okunmayan harfin okunuşu ''. Türkçe parçaların birleşimi wtr'ye eşit olmalı (heceler '-' ile)."""
    fon = sozluk.telaffuz(w)[0]
    trs = []
    for hi, hece in enumerate(sozluk.hecele(fon)):
        for j, (f, v) in enumerate(hece):
            t = ('a' if v == 1 else 'ı') if f == 'AH' else 'ır' if f == 'ER' else \
                'y' if f == 'Y' and j + 1 < len(hece) and hece[j + 1][0] == 'UW' else TR[f]
            trs.append(('-' if hi and j == 0 else '') + t)
    out, konum, fi = [], 0, 0
    for g, fl in harf.hizala(w, fon):
        t = ''.join(trs[fi:fi + len(fl)]); fi += len(fl)
        ana = 1 if konum >= i and konum + len(g) <= i + 2 else 0
        if ana and out and out[-1][2]:
            out[-1][0] += g; out[-1][1] += t
        else:
            out.append([g, t, ana])
        konum += len(g)
    assert ''.join(x[1] for x in out) == wtr, (w, out, wtr)
    assert ''.join(x[0] for x in out) == w
    return out


for b in out:
    for x in b[1]:
        beklenen = x['ses'].strip('/')
        liste = [[x['w'], x['k'], x['wtr'], x['wk'], x['wn']]]
        for w in adaylar():
            if len(liste) >= 10:
                break
            if x['d'] not in w or w == x['w']:
                continue
            # çekimli biçimler ve aynı kökten kelimeler (TECH, TECHNICAL, TECHNOLOGY…) tekrar etmesin
            if any((min(len(w), len(c[0])) >= 4 and (w.startswith(c[0]) or c[0].startswith(w)))
                   or (len(w) >= 6 and len(c[0]) >= 6 and w[:5] == c[0][:5]) or w in (c[0] + 'S', c[0] + 'ES') for c in liste):
                continue
            o = ornek_bilgi(w, x['d'], beklenen, x['tr'])
            if o:
                liste.append(o)
        x['ornek'] = [o + [parcalar(o[0], o[1], o[2])] for o in liste]
        print('  ', x['d'], x['tr'], len(liste), ' '.join(o[0] for o in liste))

# Sınav "eksik ikili" sorusu için güvenli yanlış şıklar: yerine konunca sözlükte gerçek bir kelime OLUŞTURMAYAN ikililer
tum_ikililer = sorted({x['d'] for b in out for x in b[1]})
for b in out:
    for x in b[1]:
        w, i = x['w'], x['k']
        x['eks'] = [d for d in tum_ikililer if d != x['d'] and not sozlukte(w[:i] + d + w[i + 2:])]

# Sayfa düzeni: kategoriler (yukarıdaki doğrulama içindir) kaldırılır; ikililer ses sayısına göre üç başlıkta toplanır.
tum = [x for b in out for x in b[1]]
out = [
    ['Tek sesi olanlar', sorted([x for x in tum if x['c'] == 1], key=lambda x: x['d'])],
    ['İki sesi olanlar', [x for x in tum if x['c'] == 2]],
    ['Üç ve dört sesi olanlar', [x for x in tum if x['c'] >= 3]],
]
print('hata', hata)
if hata:
    sys.exit('Doğrulanamayan ikili var; dosya yazılmadı.')
yol = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'js', 'ikililer.js')
with open(yol, 'w', encoding='utf-8') as f:
    f.write('// tools/ikili-uret.py tarafından üretildi (bak-yaz/malzeme/tools). Elle değiştirme.\n')
    f.write('// [bölüm adı, [{ d: ikili, tr: Türkçe yaklaşık okunuş, w: örnek kelime, k: ikilinin kelimedeki yeri,\n')
    f.write('//   ses: ikilinin sesi (IPA), ipa: kelimenin Amerikan IPA\'sı (CMU), s: okunmayan harfin ikilideki yeri ya da -1,\n')
    f.write('//   wtr: kelimenin Türkçe yaklaşık okunuşu, wk/wn: ikilinin okunuşunun wtr içindeki yeri ve uzunluğu,\n')
    f.write('//   n: ikilinin kaçıncı sesi (0 en yaygın), c: ikilinin ses sayısı,\n')
    f.write('//   ornek: en fazla 10 örnek kelime [kelime, ikilinin yeri, Türkçe okunuş, okunuştaki yeri, uzunluğu,\n//     ses parçaları [[harfler, Türkçe okunuş, ikili mi]]] (ilki w) }]]\n')
    f.write('window.IKILILER = ' + json.dumps(out, ensure_ascii=False) + ';\n')
print('yazıldı:', sum(len(x[1]) for x in out), 'ikili')
