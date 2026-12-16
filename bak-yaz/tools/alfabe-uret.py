# Seviye 1 (alfabe) verisini üretir: harf adları, harflerin kelime içindeki sesleri ve örnek kelimeler.
# Her örnek kelimede, harfin gerçekten o sesi verdiği CMU telaffuz sözlüğünden ve harf-ses eşleştirmesinden
# (tools/harf.py) otomatik doğrulanır; uymayan örnek varsa betik durur.
# Çalıştır: pip install cmudict && python3 tools/alfabe-uret.py   -> js/alfabe.js
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cmudict, harf, sozluk

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = cmudict.dict()

# Harf adlarının Türkçe yaklaşık okunuşu ve İngiliz (UK) IPA'sı (Cambridge Dictionary'deki standart harf adları).
# Amerikan IPA'sı CMU sözlüğünden alınır.
ADLAR = {
    'A': ('ey', 'eɪ'), 'B': ('bi', 'biː'), 'C': ('si', 'siː'), 'D': ('di', 'diː'), 'E': ('i', 'iː'), 'F': ('ef', 'ef'),
    'G': ('ci', 'dʒiː'), 'H': ('eyç', 'eɪtʃ'), 'I': ('ay', 'aɪ'), 'J': ('cey', 'dʒeɪ'), 'K': ('key', 'keɪ'), 'L': ('el', 'el'),
    'M': ('em', 'em'), 'N': ('en', 'en'), 'O': ('ou', 'əʊ'), 'P': ('pi', 'piː'), 'Q': ('kyu', 'kjuː'), 'R': ('ar', 'ɑː'),
    'S': ('es', 'es'), 'T': ('ti', 'tiː'), 'U': ('yu', 'juː'), 'V': ('vi', 'viː'), 'W': ('dabılyu', 'ˈdʌb.əl.juː'),
    'X': ('eks', 'eks'), 'Y': ('uay', 'waɪ'), 'Z': ('zi', 'zed'),
}
# Amerikan ve İngiliz adı belirgin biçimde farklı olanlar için not
AKSAN_NOTU = {
    'Z': 'Amerikan İngilizcesinde "zi", İngiliz İngilizcesinde "zed" denir.',
    'R': 'Amerikan İngilizcesinde sondaki R duyulur ("ar"), İngiliz İngilizcesinde duyulmaz ("aa").',
    'O': 'Amerikan İngilizcesinde "ou", İngiliz İngilizcesinde "ıu"ya yakın söylenir.',
}

# Harfin kelime içindeki sesleri: (etiket, örnekler [(KELİME, anlam, harf grubu)])
# harf grubu: o kelimede bu harfin içinde bulunduğu birim (çoğunlukla harfin kendisi; QU, CK gibi gruplar olabilir)
SESLER = {
    'A': [('kısa ses', [('CAT', 'kedi', 'A'), ('MAP', 'harita', 'A')]), ('uzun ses', [('CAKE', 'kek', 'A'), ('NAME', 'isim', 'A')]),
          ('zayıf ses', [('ABOUT', 'hakkında', 'A'), ('BANANA', 'muz', 'A')])],
    'B': [('', [('BED', 'yatak', 'B'), ('BOOK', 'kitap', 'B')])],
    'C': [('sert ses', [('CAT', 'kedi', 'C'), ('CUP', 'fincan', 'C')]), ('yumuşak ses (E, I, Y önünde)', [('CITY', 'şehir', 'C'), ('ICE', 'buz', 'C')])],
    'D': [('', [('DOG', 'köpek', 'D'), ('RED', 'kırmızı', 'D')])],
    'E': [('kısa ses', [('BED', 'yatak', 'E'), ('PEN', 'kalem', 'E')]), ('uzun ses', [('ME', 'beni', 'E'), ('SHE', 'o (kadın)', 'E')]),
          ('zayıf ses', [('TAKEN', 'alınmış', 'E')]), ('okunmaz (sondaki E)', [('CAKE', 'kek', 'E'), ('HOME', 'ev', 'E')])],
    'F': [('', [('FISH', 'balık', 'F'), ('LEFT', 'sol', 'F')])],
    'G': [('sert ses', [('GO', 'gitmek', 'G'), ('BAG', 'çanta', 'G')]), ('yumuşak ses (çoğu zaman E, I, Y önünde)', [('GIRAFFE', 'zürafa', 'G'), ('PAGE', 'sayfa', 'G')])],
    'H': [('', [('HAT', 'şapka', 'H'), ('HOT', 'sıcak', 'H')]), ('okunmaz', [('HOUR', 'saat (süre)', 'H')])],
    'I': [('kısa ses', [('SIT', 'oturmak', 'I'), ('BIG', 'büyük', 'I')]), ('uzun ses', [('TIME', 'zaman', 'I'), ('KITE', 'uçurtma', 'I')])],
    'J': [('', [('JOB', 'iş', 'J'), ('JAM', 'reçel', 'J')])],
    'K': [('', [('KITE', 'uçurtma', 'K'), ('BOOK', 'kitap', 'K')]), ('okunmaz (KN başında)', [('KNIFE', 'bıçak', 'K')])],
    'L': [('', [('LEG', 'bacak', 'L'), ('BALL', 'top', 'LL')])],
    'M': [('', [('MAP', 'harita', 'M'), ('ARM', 'kol', 'M')])],
    'N': [('', [('NET', 'ağ', 'N'), ('SUN', 'güneş', 'N')])],
    'O': [('kısa ses', [('HOT', 'sıcak', 'O'), ('STOP', 'durmak', 'O')]), ('uzun ses', [('HOME', 'ev', 'O'), ('GO', 'gitmek', 'O')]),
          ('kısa "a" sesi', [('SON', 'oğul', 'O'), ('LOVE', 'sevgi', 'O')])],
    'P': [('', [('PEN', 'kalem', 'P'), ('CUP', 'fincan', 'P')])],
    'Q': [('neredeyse hep QU olarak', [('QUEEN', 'kraliçe', 'QU'), ('QUIZ', 'kısa sınav', 'QU')])],
    'R': [('', [('RED', 'kırmızı', 'R'), ('RUN', 'koşmak', 'R')])],
    'S': [('', [('SUN', 'güneş', 'S'), ('BUS', 'otobüs', 'S')]), ('"z" sesi', [('ROSE', 'gül', 'S'), ('IS', '-dir (olmak)', 'S')])],
    'T': [('', [('TEN', 'on', 'T'), ('HAT', 'şapka', 'T')])],
    'U': [('kısa ses', [('CUP', 'fincan', 'U'), ('SUN', 'güneş', 'U')]), ('uzun ses', [('USE', 'kullanmak', 'U'), ('CUTE', 'şirin', 'U')]),
          ('kısa "u" sesi', [('PUT', 'koymak', 'U'), ('FULL', 'dolu', 'U')])],
    'V': [('', [('VAN', 'minibüs', 'V'), ('FIVE', 'beş', 'V')])],
    'W': [('', [('WET', 'ıslak', 'W'), ('WIN', 'kazanmak', 'W')]), ('okunmaz (WR başında)', [('WRITE', 'yazmak', 'W')])],
    'X': [('iki ses', [('BOX', 'kutu', 'X'), ('SIX', 'altı', 'X')])],
    'Y': [('ünsüz', [('YES', 'evet', 'Y'), ('YELLOW', 'sarı', 'Y')]), ('"ay" sesi', [('MY', 'benim', 'Y'), ('FLY', 'uçmak', 'Y')]),
          ('"i" sesi (sonda)', [('HAPPY', 'mutlu', 'Y'), ('BABY', 'bebek', 'Y')])],
    'Z': [('', [('ZOO', 'hayvanat bahçesi', 'Z'), ('ZERO', 'sıfır', 'Z')])],
}

# Harfin adı ile sesi arasındaki farkı anlatan kısa not
NOTLAR = {
    'A': 'A\'nın adı "ey" ama kelimelerde çoğu zaman başka ses verir: CAT\'te /æ/, ABOUT\'ta zayıf /ə/.',
    'C': 'C\'nin adı "si" ama CAT\'te /k/ okunur. "s" sesi çoğunlukla E, I, Y önünde gelir.',
    'E': 'E\'nin adı "i" ama BED\'de /ɛ/ okunur. Kelime sonundaki E çoğu zaman hiç okunmaz.',
    'G': 'G\'nin adı "ci" ama GO\'da sert /ɡ/ okunur.',
    'H': 'H\'nin adı "eyç" ama kelimede sadece hafif bir /h/ nefesidir.',
    'I': 'I\'nın adı "ay"; TIME\'da adı gibi okunur ama SIT\'te kısa /ɪ/ olur.',
    'O': 'O\'nun adı "ou"; HOME\'da adı gibi, HOT\'ta /ɑ/ okunur.',
    'Q': 'Q neredeyse her zaman U ile birlikte gelir ve QU birlikte "ku" okunur.',
    'U': 'U\'nun adı "yu"; USE\'da adı gibi, CUP\'ta kısa /ʌ/ okunur.',
    'W': 'W\'nin adı "dabılyu" (çift U) ama kelimede dudakları yuvarlayan kısa bir /w/ sesidir.',
    'X': 'X tek harf ama iki ses verir: BOX\'ta /ks/.',
    'Y': 'Y\'nin adı "uay"; YES\'te ünsüz /j/, MY\'da /aɪ/, HAPPY\'de /i/ okunur.',
}
GENEL_NOT = 'Harfin adı ile kelime içindeki sesi aynı şey değildir.'

DERSLER = [('A-E', 'ABCDE'), ('F-J', 'FGHIJ'), ('K-O', 'KLMNO'), ('P-T', 'PQRST'), ('U-Z', 'UVWXYZ')]


def ipa(fonlar):
    return '/' + ''.join(harf.ses_ipa(f) for f in fonlar) + '/'


cikti = {'harfler': {}, 'dersler': []}
hatalar = []
for L, (tr, uk) in ADLAR.items():
    ad_fon = [p for p in D[L.lower()] if not (L == 'A' and p == ['AH0'])][0]
    sesler = []
    for etiket, ornekler in SESLER[L]:
        ses_ipa = None
        orn = []
        for w, anlam, grup in ornekler:
            fon, _ = sozluk.telaffuz(w)
            birim = harf.birimler(w, fon)
            if not birim:
                hatalar.append(f'{w}: hizalanamadı'); continue
            # örnekteki ilgili birimi bul (harf grubu ve konumu)
            konum, bulundu = 0, None
            for g, ip, aciklama, _v in birim:
                if g == grup and bulundu is None and (g == grup):
                    bulundu = (konum, g, ip, aciklama)
                konum += len(g)
            if not bulundu:
                hatalar.append(f'{L} {w}: "{grup}" birimi yok -> {[b[0] for b in birim]}'); continue
            k, g, ip, aciklama = bulundu
            ip = ip or 'okunmaz'
            if ses_ipa is None:
                ses_ipa, ses_tr = ip, aciklama
            elif ip != ses_ipa:
                hatalar.append(f'{L} {etiket}: {w} {ip} != {ses_ipa}')
            orn.append({'w': w, 'a': anlam, 'k': k, 'n': len(g), 'ipa': '/' + '.'.join(sozluk.analiz(w)['ipa']) + '/'})
        sesler.append({'etiket': etiket, 'ipa': ses_ipa, 'tr': ses_tr if ses_ipa != 'okunmaz' else 'bu kelimelerde okunmaz', 'ornekler': orn})
    cikti['harfler'][L] = {
        'ad_tr': tr, 'ad_us': ipa(ad_fon), 'ad_uk': '/' + uk + '/', 'aksan_notu': AKSAN_NOTU.get(L, ''),
        'not': NOTLAR.get(L, GENEL_NOT + f' {L} harfinin adı "{tr}", kelimedeki sesi {sesler[0]["ipa"]}.'),
        'sesler': sesler,
    }
for i, (ad, harfler) in enumerate(DERSLER):
    cikti['dersler'].append({'id': f's1d{i + 1}', 'ad': f'Harfler {ad}', 'harfler': list(harfler)})
cikti['dersler'].append({'id': 's1d6', 'ad': 'Alfabe tekrarı ve sınav', 'harfler': list('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), 'tekrar': True})

if hatalar:
    print('\n'.join(hatalar)); sys.exit(1)
with open(os.path.join(KOK, 'js/alfabe.js'), 'w', encoding='utf-8') as f:
    f.write('// tools/alfabe-uret.py tarafından üretildi. Seviye 1: İngilizce alfabesi.\n')
    f.write('// Harf adlarının Amerikan IPA\'sı ve örnek kelimelerin sesleri CMU Pronouncing Dictionary\'den doğrulanır.\n')
    f.write('// İngiliz (UK) harf adları Cambridge Dictionary\'deki standart okunuşlardır.\n')
    f.write('window.ALFABE = ' + json.dumps(cikti, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('26 harf,', sum(len(s['ornekler']) for h in cikti['harfler'].values() for s in h['sesler']), 'örnek kelime doğrulandı')
