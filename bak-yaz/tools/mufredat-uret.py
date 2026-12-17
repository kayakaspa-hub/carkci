# Seviye 2 (harflerin sesleri) ve Seviye 3 (sesleri birleştirme) ders verisini üretir -> js/mufredat.js
# Her örnek kelimenin telaffuzu CMU sözlüğünden alınır; harfin o kelimede gerçekten o sesi verdiği
# tools/harf.py eşleştirmesiyle doğrulanır. Uymayan örnek varsa betik durur.
# Ayrıca tek tek seslerin ses dosyası listesini (tools/ses-listesi.json) yazar; dosyalar
# .github/workflows/ingilizce-ses.yml ile Google Cloud Text-to-Speech'ten üretilir.
# Çalıştır: pip install cmudict && python3 tools/mufredat-uret.py
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import harf, sozluk

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ---- Sesler: kimlik -> (Amerikan IPA, İngiliz IPA, Türkçe yaklaşık, ağız ipucu) ----
# Kimlik CMU ses adıdır; vurgusuz zayıf ses (schwa) için 'AX' kullanılır.
SES = {
    'B': ('b', 'b', '"b" sesi', 'Dudaklar kapanır, sonra açılır; ses telleri titrer.'),
    'D': ('d', 'd', '"d" sesi', 'Dil ucu üst dişlerin arkasına değer.'),
    'F': ('f', 'f', '"f" sesi', 'Üst dişler alt dudağa hafifçe değer, hava üflenir.'),
    'HH': ('h', 'h', '"h" sesi, hafif nefes gibi', 'Ağzı açıp sadece nefes ver; Türkçedeki "h"den daha yumuşak.'),
    'JH': ('dʒ', 'dʒ', '"c" sesi', 'Türkçedeki "c" gibi.'),
    'K': ('k', 'k', '"k" sesi', 'Dilin arkası damağa değer, hava patlar.'),
    'L': ('l', 'l', '"l" sesi', 'Dil ucu üst dişlerin arkasında.'),
    'M': ('m', 'm', '"m" sesi', 'Dudaklar kapalı, ses burundan çıkar.'),
    'N': ('n', 'n', '"n" sesi', 'Dil ucu dişlerin arkasında, ses burundan çıkar.'),
    'P': ('p', 'p', '"p" sesi', 'Dudaklar kapanır, hava güçlüce patlar.'),
    'R': ('r', 'ɹ', 'İngilizce "r"', 'Dil ucu hiçbir yere değmez ve titremez; dil hafifçe geriye kıvrılır.'),
    'S': ('s', 's', '"s" sesi', 'Dişler birbirine yakın, hava ıslık gibi çıkar.'),
    'T': ('t', 't', '"t" sesi', 'Dil ucu üst dişlerin arkasına değer, hava patlar.'),
    'V': ('v', 'v', '"v" sesi', 'Üst dişler alt dudağa değer, ses telleri titrer.'),
    'W': ('w', 'w', 'kısa bir "u" ile başlayan ses', 'Dudaklar yuvarlak ve öne doğru; hemen sonraki sese geçilir.'),
    'Y': ('j', 'j', '"y" sesi', 'Türkçedeki "y" gibi.'),
    'Z': ('z', 'z', '"z" sesi', 'S gibi ama ses telleri titrer.'),
    'G': ('ɡ', 'ɡ', '"g" sesi', 'Dilin arkası damağa değer; ses telleri titrer.'),
    'AE': ('æ', 'æ', '"e" ile "a" arası', 'Ağız geniş açılır, dudaklar yana gerilir; "e" der gibi başla, çeneyi indir.'),
    'EH': ('ɛ', 'e', 'Türkçedeki "e"', 'Türkçedeki "e" gibi, kısa.'),
    'IH': ('ɪ', 'ɪ', 'kısa bir "i", "ı"ya yakın', 'Türkçe "i"den daha gevşek ve kısa; "i" ile "ı" arası.'),
    'AA': ('ɑ', 'ɒ', 'açık bir "a"', 'Ağız iyice açılır. (İngiliz İngilizcesinde dudaklar biraz yuvarlanır, "o"ya yaklaşır.)'),
    'AH': ('ʌ', 'ʌ', 'kısa ve kalın bir "a"', 'Kısa, ağız az açık; Türkçe "a" ile "ı" arası.'),
    'EY': ('eɪ', 'eɪ', '"ey"', 'E\'den başlayıp "i"ye kayar; A harfinin adı gibi.'),
    'IY': ('i', 'iː', 'uzun bir "i"', 'Dudaklar yana gerilir, "i" biraz uzatılır; E harfinin adı gibi.'),
    'AY': ('aɪ', 'aɪ', '"ay"', 'A\'dan "i"ye kayar; I harfinin adı gibi.'),
    'OW': ('oʊ', 'əʊ', '"ou"', 'O\'dan başlayıp dudaklar yuvarlanarak "u"ya kayar; O harfinin adı gibi.'),
    'UW': ('u', 'uː', 'uzun bir "u"', 'Dudaklar yuvarlak, "u" biraz uzatılır.'),
    'YUW': ('ju', 'juː', '"yu"', 'U harfinin adı gibi: "y" + uzun "u".'),
    'AX': ('ə', 'ə', 'zayıf, belirsiz bir "ı"', 'Ağız gevşek, çok kısa ve hafif; vurgusuz hecelerde en sık duyulan ses.'),
    'KS': ('ks', 'ks', '"ks"', 'İki ses art arda: "k" + "s".'),
    'KW': ('kw', 'kw', '"ku"', '"k" + dudakları yuvarlayan "w".'),
    'SH': ('ʃ', 'ʃ', '"ş" sesi', 'Türkçedeki "ş" gibi; dudaklar hafif öne doğru.'),
    'CH': ('tʃ', 'tʃ', '"ç" sesi', 'Türkçedeki "ç" gibi.'),
    'TH': ('θ', 'θ', '"t" ile "s" arası, sessiz', 'Dil ucunu üst dişlerin arasına koy ve ses tellerini titretmeden üfle (THINK). Türkçede yok.'),
    'DH': ('ð', 'ð', '"d" ile "z" arası, sesli', 'Dil ucu dişlerin arasında; üflerken ses tellerini titret (THIS). Türkçede yok.'),
    'NG': ('ŋ', 'ŋ', 'genizden "ng"', 'Dilin arkası damağa değer, ses burundan çıkar; sondaki "g" pek duyulmaz (SING).'),
    'UH': ('ʊ', 'ʊ', 'kısa ve gevşek bir "u"', 'Kısa bir "u"; dudaklar az yuvarlak (BOOK).'),
    'AW': ('aʊ', 'aʊ', '"au"', '"a"dan başlayıp "u"ya kayar (COW, HOUSE).'),
    'OY': ('ɔɪ', 'ɔɪ', '"oy"', '"o"dan "i"ye kayar (BOY).'),
    'AO': ('ɔ', 'ɔː', '"o" ile "a" arası', 'Dudaklar hafif yuvarlak, ağız açık; uzunca (SAW). Amerikan İngilizcesinde çoğu zaman /ɑ/ gibi söylenir.'),
    'AH+F': ('ʌf', 'ʌf', '"af"', 'Kısa "a" + "f" (ENOUGH).'),
    'SESSIZ': ('∅', '∅', 'okunmaz', 'Bu harf yazılır ama söylenmez; kelimeyi okurken atla.'),
}


def ses_kimligi(fonlar):
    """Bir harf grubunun CMU seslerinden ses kimliği üretir."""
    cip = [f.rstrip('012') for f in fonlar]
    if cip == ['AH'] and fonlar[0].endswith('0'):
        return 'AX'
    if cip == ['Y', 'UW']:
        return 'YUW'
    if cip == ['K', 'S']:
        return 'KS'
    if cip == ['K', 'W']:
        return 'KW'
    if cip == ['AH', 'F']:
        return 'AH+F'
    return '+'.join(cip)


def kelime_coz(w):
    fon, kaynak = sozluk.telaffuz(w)
    b = harf.hizala(w, fon)
    if not b:
        sys.exit(f'{w}: hizalanamadı')
    return fon, b


def birimler(b):
    """Kelimenin harf grupları ve sesleri: [[harfler, ses kimliği ('' = okunmaz), IPA], ...]"""
    out = []
    for g, fl in b:
        if not fl:
            out.append([g, '', '']); continue
        kim = ses_kimligi(fl)
        out.append([g, kim, '/' + (SES[kim][0] if kim in SES else ''.join(harf.ses_ipa(f) for f in fl)) + '/'])
    return out


def ornek(w, anlam, grup, beklenen):
    """w içinde 'grup' harf(ler)inin 'beklenen' sesi verdiğini doğrular."""
    fon, b = kelime_coz(w)
    k = 0
    for g, fl in b:
        if g == grup and ((beklenen == 'SESSIZ' and not fl) or (fl and ses_kimligi(fl) == beklenen)):
            return {'w': w, 'a': anlam, 'k': k, 'n': len(g), 'ipa': '/' + '.'.join(sozluk.analiz(w)['ipa']) + '/', 'b': birimler(b)}
        k += len(g)
    sys.exit(f'{w}: "{grup}" harfi {beklenen} sesi vermiyor -> {[(g, ses_kimligi(f) if f else "-") for g, f in b]}')


def ses_adimi(harfler, kimlik, ornekler, etiket=''):
    us, uk, tr, ipucu = SES[kimlik]
    return {'tur': 'ses', 'harf': harfler, 'ses': kimlik, 'ipa_us': '/' + us + '/', 'ipa_uk': '/' + uk + '/', 'tr': tr, 'ipucu': ipucu,
            'etiket': etiket, 'ornekler': [ornek(w, a, harfler, kimlik) for w, a in ornekler]}


def cift_adimi(sol, sag, odak, aciklama):
    """İki kelimeyi karşılaştırır (CAP / CAPE). odak: karşılaştırılan sesli harf."""
    out = {'tur': 'cift', 'odak': odak, 'aciklama': aciklama}
    for taraf, (w, a) in (('sol', sol), ('sag', sag)):
        k = birlestir_adimi(w, a)
        i = next(j for j, b in enumerate(k['birimler']) if b['g'] == odak)
        k['odak'] = i
        out[taraf] = k
    if out['sol']['birimler'][out['sol']['odak']]['ses'] == out['sag']['birimler'][out['sag']['odak']]['ses']:
        sys.exit(f'{sol[0]}/{sag[0]}: {odak} iki kelimede aynı sesi veriyor')
    return out


def birlestir_adimi(w, anlam):
    fon, b = kelime_coz(w)
    birim = []
    for g, fl in b:
        if not fl:
            birim.append({'g': g, 'ses': None, 'ipa': '', 'tr': 'okunmaz'})
        else:
            kim = ses_kimligi(fl)
            if kim not in SES:
                sys.exit(f'{w}: {kim} sesi tanımlı değil')
            birim.append({'g': g, 'ses': kim, 'ipa': '/' + SES[kim][0] + '/', 'tr': SES[kim][2]})
    return {'tur': 'birlestir', 'w': w, 'a': anlam, 'ipa': '/' + '.'.join(sozluk.analiz(w)['ipa']) + '/', 'birimler': birim}


# ---------------- SEVİYE 2 ----------------
S2 = [
    ('s2d1', 'Ünsüz sesleri 1', 'B, D, F, H, J, K ve L harflerinin kelime içindeki sesleri. Bu harflerin çoğu Türkçedekine yakın okunur.', [
        ses_adimi('B', 'B', [('BED', 'yatak'), ('BOX', 'kutu')]),
        ses_adimi('D', 'D', [('DOG', 'köpek'), ('RED', 'kırmızı')]),
        ses_adimi('F', 'F', [('FISH', 'balık'), ('LEFT', 'sol')]),
        ses_adimi('H', 'HH', [('HAT', 'şapka'), ('HOT', 'sıcak')]),
        ses_adimi('J', 'JH', [('JAM', 'reçel'), ('JOB', 'iş')]),
        ses_adimi('K', 'K', [('KITE', 'uçurtma'), ('KID', 'çocuk')]),
        ses_adimi('L', 'L', [('LEG', 'bacak'), ('LEMON', 'limon')]),
    ]),
    ('s2d2', 'Ünsüz sesleri 2', 'M, N, P, R, T, V, W, Y ve Z. Dikkat: İngilizce R ve W Türkçedekinden farklıdır.', [
        ses_adimi('M', 'M', [('MAP', 'harita'), ('ARM', 'kol')]),
        ses_adimi('N', 'N', [('NET', 'ağ'), ('SUN', 'güneş')]),
        ses_adimi('P', 'P', [('PEN', 'kalem'), ('CUP', 'fincan')]),
        ses_adimi('R', 'R', [('RED', 'kırmızı'), ('RUN', 'koşmak')]),
        ses_adimi('T', 'T', [('TEN', 'on'), ('HAT', 'şapka')]),
        ses_adimi('V', 'V', [('VAN', 'minibüs'), ('FIVE', 'beş')]),
        ses_adimi('W', 'W', [('WET', 'ıslak'), ('WIN', 'kazanmak')]),
        ses_adimi('Y', 'Y', [('YES', 'evet'), ('YELLOW', 'sarı')]),
        ses_adimi('Z', 'Z', [('ZOO', 'hayvanat bahçesi'), ('ZERO', 'sıfır')]),
    ]),
    ('s2d3', 'Birden çok sesi olan ünsüzler', 'C, G ve S harfleri kelimeye göre farklı ses verir; X iki ses, QU birlikte "ku" okunur.', [
        ses_adimi('C', 'K', [('CAT', 'kedi'), ('CUP', 'fincan')], 'sert C'),
        ses_adimi('C', 'S', [('CITY', 'şehir'), ('ICE', 'buz')], 'yumuşak C (E, I, Y önünde)'),
        ses_adimi('G', 'G', [('GO', 'gitmek'), ('BAG', 'çanta')], 'sert G'),
        ses_adimi('G', 'JH', [('GYM', 'spor salonu'), ('PAGE', 'sayfa')], 'yumuşak G (çoğu zaman E, I, Y önünde)'),
        ses_adimi('S', 'S', [('SUN', 'güneş'), ('BUS', 'otobüs')], 's sesi'),
        ses_adimi('S', 'Z', [('IS', '-dir (olmak)'), ('ROSE', 'gül')], 'z sesi'),
        ses_adimi('X', 'KS', [('BOX', 'kutu'), ('SIX', 'altı')], 'iki ses'),
        ses_adimi('QU', 'KW', [('QUEEN', 'kraliçe'), ('QUIZ', 'kısa sınav')], 'Q hep U ile'),
    ]),
    ('s2d4', 'Kısa sesli harfler', 'A, E, I, O, U iki ünsüzün arasında tek başına kalınca çoğu zaman kısa okunur: CAT, BED, SIT, HOT, CUP.', [
        ses_adimi('A', 'AE', [('CAT', 'kedi'), ('MAP', 'harita')], 'kısa A'),
        ses_adimi('E', 'EH', [('BED', 'yatak'), ('PEN', 'kalem')], 'kısa E'),
        ses_adimi('I', 'IH', [('SIT', 'oturmak'), ('BIG', 'büyük')], 'kısa I'),
        ses_adimi('O', 'AA', [('HOT', 'sıcak'), ('TOP', 'tepe')], 'kısa O'),
        ses_adimi('U', 'AH', [('CUP', 'fincan'), ('SUN', 'güneş')], 'kısa U'),
    ]),
    ('s2d5', 'Uzun sesli harfler', 'Uzun sesli, harfin kendi adı gibi okunur: CAKE\'te A "ey", TIME\'da I "ay". Çoğu zaman sondaki okunmayan E bunu sağlar.', [
        ses_adimi('A', 'EY', [('CAKE', 'kek'), ('NAME', 'isim')], 'uzun A'),
        ses_adimi('E', 'IY', [('ME', 'beni'), ('SHE', 'o (kadın)')], 'uzun E'),
        ses_adimi('I', 'AY', [('TIME', 'zaman'), ('KITE', 'uçurtma')], 'uzun I'),
        ses_adimi('O', 'OW', [('HOME', 'ev'), ('GO', 'gitmek')], 'uzun O'),
        ses_adimi('U', 'YUW', [('CUTE', 'şirin'), ('USE', 'kullanmak')], 'uzun U'),
    ]),
    ('s2d6', 'Zayıf ses (schwa) ve vurgusuz heceler', 'İngilizcede vurgusuz hecelerdeki sesli harfler çoğu zaman hangi harf olursa olsun aynı zayıf /ə/ sesine dönüşür.', [
        ses_adimi('A', 'AX', [('ABOUT', 'hakkında'), ('BANANA', 'muz')], 'vurgusuz A'),
        ses_adimi('E', 'AX', [('TAKEN', 'alınmış'), ('OPEN', 'açık')], 'vurgusuz E'),
        ses_adimi('O', 'AX', [('LEMON', 'limon'), ('SECOND', 'ikinci')], 'vurgusuz O'),
    ]),
]

# ---------------- SEVİYE 3 ----------------
S3 = [
    ('s3d1', 'Kısa A ile kelime okuma', 'Sesleri tek tek söyle, sonra birleştir: C + A + T = CAT.', [('CAT', 'kedi'), ('MAP', 'harita'), ('BAG', 'çanta'), ('HAT', 'şapka'), ('SAD', 'üzgün')]),
    ('s3d2', 'Kısa E ve I ile kelime okuma', 'B + E + D = BED, S + I + T = SIT.', [('BED', 'yatak'), ('PEN', 'kalem'), ('TEN', 'on'), ('SIT', 'oturmak'), ('BIG', 'büyük'), ('PIG', 'domuz')]),
    ('s3d3', 'Kısa O ve U ile kelime okuma', 'H + O + T = HOT, S + U + N = SUN.', [('HOT', 'sıcak'), ('TOP', 'tepe'), ('POT', 'tencere'), ('SUN', 'güneş'), ('CUP', 'fincan'), ('BUS', 'otobüs')]),
    ('s3d4', 'Dört sesli kelimeler', 'Yan yana iki ünsüz de ayrı ayrı okunur: S + T + O + P = STOP.', [('STOP', 'durmak'), ('HAND', 'el'), ('LAMP', 'lamba'), ('BEST', 'en iyi'), ('MILK', 'süt'), ('JUMP', 'zıplamak')]),
]

# ---------------- SEVİYE 4-8 ----------------
def ses_dersi(i, ad, giris, adimlar):
    return {'id': i, 'ad': ad, 'giris': giris, 'adimlar': adimlar}


def tekrar_dersi(i, ad, giris):
    return {'id': i, 'ad': ad, 'giris': giris, 'tekrar': True, 'adimlar': []}


S4 = [
    ses_dersi('s4d1', 'Sessiz E ile uzun sesli', 'Kelimenin sonuna okunmayan bir E gelince, önceki sesli harf kendi adı gibi uzun okunur: CAP → CAPE.', [
        cift_adimi(('CAP', 'kep'), ('CAPE', 'pelerin'), 'A', 'CAP\'te A kısa /æ/; CAPE\'te sondaki E okunmaz ama A\'yı uzatır: /eɪ/.'),
        cift_adimi(('KIT', 'takım, set'), ('KITE', 'uçurtma'), 'I', 'KIT\'te I kısa /ɪ/; KITE\'ta sessiz E yüzünden I adı gibi okunur: /aɪ/.'),
        cift_adimi(('HOP', 'zıplamak'), ('HOPE', 'umut'), 'O', 'HOP\'ta O kısa /ɑ/; HOPE\'ta uzun /oʊ/.'),
        cift_adimi(('CUT', 'kesmek'), ('CUTE', 'şirin'), 'U', 'CUT\'ta U kısa /ʌ/; CUTE\'ta uzun /ju/.'),
        cift_adimi(('TAP', 'musluk'), ('TAPE', 'bant'), 'A', 'TAP: kısa A /æ/; TAPE: uzun A /eɪ/.'),
        cift_adimi(('PIN', 'iğne'), ('PINE', 'çam'), 'I', 'PIN: kısa I /ɪ/; PINE: uzun I /aɪ/.'),
    ]),
    ses_dersi('s4d2', 'Açık ve kapalı hece', 'Sesli harf hecenin sonunda kalırsa (açık hece) çoğu zaman adı gibi uzun okunur: GO. Arkasından ünsüz gelirse (kapalı hece) kısa okunur: GOT.', [
        cift_adimi(('GO', 'gitmek'), ('GOT', 'aldı'), 'O', 'GO açık hece: O uzun /oʊ/. GOT kapalı hece: O kısa /ɑ/.'),
        cift_adimi(('ME', 'beni'), ('MET', 'tanıştı'), 'E', 'ME açık hece: E uzun /i/. MET kapalı hece: E kısa /ɛ/.'),
        cift_adimi(('HI', 'merhaba'), ('HIT', 'vurmak'), 'I', 'HI açık hece: I uzun /aɪ/. HIT kapalı hece: I kısa /ɪ/.'),
        cift_adimi(('NO', 'hayır'), ('NOT', 'değil'), 'O', 'NO açık hece: O uzun /oʊ/. NOT kapalı hece: O kısa /ɑ/.'),
        cift_adimi(('WE', 'biz'), ('WET', 'ıslak'), 'E', 'WE açık hece: E uzun /i/. WET kapalı hece: E kısa /ɛ/.'),
    ]),
    ses_dersi('s4d3', 'Sesli harf birleşimleri 1', 'İki sesli harf yan yana gelince çoğu zaman tek bir ses verir; genellikle ilk harfin adı duyulur.', [
        ses_adimi('AI', 'EY', [('RAIN', 'yağmur'), ('TRAIN', 'tren')], 'AI = uzun A'),
        ses_adimi('AY', 'EY', [('DAY', 'gün'), ('PLAY', 'oynamak')], 'AY = uzun A'),
        ses_adimi('EE', 'IY', [('SEE', 'görmek'), ('TREE', 'ağaç')], 'EE = uzun E'),
        ses_adimi('EA', 'IY', [('EAT', 'yemek'), ('SEA', 'deniz')], 'EA = uzun E'),
        ses_adimi('OA', 'OW', [('BOAT', 'tekne'), ('ROAD', 'yol')], 'OA = uzun O'),
        ses_adimi('IE', 'AY', [('PIE', 'turta'), ('TIE', 'kravat')], 'IE = uzun I'),
    ]),
    ses_dersi('s4d4', 'Sesli harf birleşimleri 2', 'Bazı birleşimlerin birden çok sesi var: OO, OW ve EA kelimeye göre farklı okunur. Aynı yazım her zaman aynı sesi vermez.', [
        ses_adimi('OO', 'UW', [('MOON', 'ay'), ('FOOD', 'yemek')], 'uzun OO'),
        ses_adimi('OO', 'UH', [('BOOK', 'kitap'), ('LOOK', 'bakmak')], 'kısa OO'),
        ses_adimi('OW', 'AW', [('COW', 'inek'), ('NOW', 'şimdi')], 'OW = "au"'),
        ses_adimi('OW', 'OW', [('SNOW', 'kar'), ('SLOW', 'yavaş')], 'OW = uzun O'),
        ses_adimi('EA', 'EH', [('BREAD', 'ekmek'), ('HEAD', 'baş')], 'EA = kısa E'),
        ses_adimi('OU', 'AW', [('HOUSE', 'ev'), ('OUT', 'dışarı')], 'OU = "au"'),
        ses_adimi('OI', 'OY', [('COIN', 'madeni para'), ('OIL', 'yağ')], 'OI = "oy"'),
        ses_adimi('OY', 'OY', [('BOY', 'oğlan'), ('TOY', 'oyuncak')], 'OY = "oy"'),
        ses_adimi('AW', 'AO', [('SAW', 'gördü'), ('DRAW', 'çizmek')], 'AW'),
    ]),
    tekrar_dersi('s4d5', 'Kısa-uzun sesliler tekrarı ve sınav', 'Sessiz E, açık-kapalı hece ve sesli birleşimlerini tekrar et, sonra sınavı çöz.'),
]
S5 = [
    ses_dersi('s5d1', 'SH, CH, PH ve CK', 'Bu harf çiftleri iki harf olarak yazılır ama tek bir ses verir.', [
        ses_adimi('SH', 'SH', [('SHIP', 'gemi'), ('FISH', 'balık')], 'SH = "ş"'),
        ses_adimi('CH', 'CH', [('CHAIR', 'sandalye'), ('LUNCH', 'öğle yemeği')], 'CH = "ç"'),
        ses_adimi('PH', 'F', [('PHONE', 'telefon'), ('GRAPH', 'grafik')], 'PH = "f"'),
        ses_adimi('CK', 'K', [('DUCK', 'ördek'), ('BACK', 'arka')], 'CK = "k"'),
    ]),
    ses_dersi('s5d2', 'TH\'nin iki sesi', 'TH Türkçede olmayan iki ses verir: sessiz /θ/ (THINK) ve sesli /ð/ (THIS). İkisinde de dil ucu dişlerin arasındadır.', [
        ses_adimi('TH', 'TH', [('THINK', 'düşünmek'), ('BATH', 'banyo')], 'sessiz TH /θ/'),
        ses_adimi('TH', 'DH', [('THIS', 'bu'), ('MOTHER', 'anne')], 'sesli TH /ð/'),
    ]),
    ses_dersi('s5d3', 'NG, WH ve QU', 'NG genizden tek ses, WH çoğu zaman sadece /w/, QU ise "kw" okunur.', [
        ses_adimi('NG', 'NG', [('SING', 'şarkı söylemek'), ('LONG', 'uzun')], 'NG = /ŋ/'),
        ses_adimi('WH', 'W', [('WHAT', 'ne'), ('WHEN', 'ne zaman')], 'WH = /w/'),
        ses_adimi('QU', 'KW', [('QUEEN', 'kraliçe'), ('QUICK', 'hızlı')], 'QU = /kw/'),
    ]),
    tekrar_dersi('s5d4', 'İki harf, tek ses tekrarı ve sınav', 'İki harfin oluşturduğu sesleri tekrar et; özellikle TH\'nin iki sesine dikkat et.'),
]
S6 = [
    ses_dersi('s6d1', 'IGH, TCH ve DGE', 'Üç-dört harflik bu gruplarda bazı harfler hiç okunmaz: IGH\'de GH, TCH\'de T, DGE\'de D ve E.', [
        ses_adimi('IGH', 'AY', [('NIGHT', 'gece'), ('LIGHT', 'ışık')], 'IGH = /aɪ/'),
        ses_adimi('TCH', 'CH', [('CATCH', 'yakalamak'), ('WATCH', 'izlemek')], 'TCH = /tʃ/'),
        ses_adimi('DG', 'JH', [('BRIDGE', 'köprü'), ('BADGE', 'rozet')], 'DGE = /dʒ/ (E okunmaz)'),
    ]),
    ses_dersi('s6d2', 'EIGH ve OUGH', 'EIGH hep /eɪ/ okunur. OUGH ise İngilizcenin en düzensiz yazımıdır: aynı dört harf kelimeye göre beş farklı ses verebilir.', [
        ses_adimi('EIGH', 'EY', [('EIGHT', 'sekiz'), ('WEIGHT', 'ağırlık')], 'EIGH = /eɪ/'),
        ses_adimi('OUGH', 'OW', [('THOUGH', 'gerçi'), ('DOUGH', 'hamur')], 'OUGH 1'),
        ses_adimi('OUGH', 'UW', [('THROUGH', 'içinden')], 'OUGH 2'),
        ses_adimi('OUGH', 'AH+F', [('ENOUGH', 'yeterli'), ('TOUGH', 'zor, sert')], 'OUGH 3'),
        ses_adimi('OUGH', 'AO', [('THOUGHT', 'düşündü')], 'OUGH 4'),
        ses_adimi('OUGH', 'AW', [('PLOUGH', 'saban'), ('BOUGH', 'dal')], 'OUGH 5'),
    ]),
    tekrar_dersi('s6d3', 'Birleşimler tekrarı ve sınav', 'Karmaşık harf birleşimlerini tekrar et.'),
]
S8 = [
    ses_dersi('s8d1', 'Okunmayan harfler 1', 'Bazı harfler yazılır ama hiç söylenmez. KN\'de K, WR\'de W, MB\'de B, bazı kelimelerin başındaki H.', [
        ses_adimi('K', 'SESSIZ', [('KNIFE', 'bıçak'), ('KNOW', 'bilmek')], 'KN: K okunmaz'),
        ses_adimi('W', 'SESSIZ', [('WRITE', 'yazmak'), ('WRONG', 'yanlış')], 'WR: W okunmaz'),
        ses_adimi('B', 'SESSIZ', [('LAMB', 'kuzu'), ('CLIMB', 'tırmanmak')], 'MB: B okunmaz'),
        ses_adimi('H', 'SESSIZ', [('HOUR', 'saat (süre)'), ('HONEST', 'dürüst')], 'H okunmaz'),
    ]),
    ses_dersi('s8d2', 'Okunmayan harfler 2', 'Kelimenin ortasında da okunmayan harfler olur: ISLAND\'de S, LISTEN ve CASTLE\'da T, WALK ve TALK\'ta L.', [
        ses_adimi('S', 'SESSIZ', [('ISLAND', 'ada')], 'S okunmaz'),
        ses_adimi('T', 'SESSIZ', [('LISTEN', 'dinlemek'), ('CASTLE', 'kale')], 'T okunmaz'),
        ses_adimi('L', 'SESSIZ', [('WALK', 'yürümek'), ('TALK', 'konuşmak')], 'L okunmaz'),
    ]),
    tekrar_dersi('s8d3', 'Okunmayan harfler tekrarı ve sınav', 'Okunmayan harfleri tekrar et.'),
]

# Seviye 7 (heceleme): kelimeler js/heceler.js içindeki doğrulanmış hece verisinden seçilir
_HV = json.loads(open(os.path.join(KOK, 'js/heceler.js'), encoding='utf-8').read().split('window.HECELER = ', 1)[1].rstrip().rstrip(';'))
def hece_adimi(w):
    if w not in _HV:
        sys.exit(f'{w}: hece verisi yok')
    return {'tur': 'heceleme', 'w': w}
_vurgu2 = [w for w in ['ADVENTURE', 'ACHIEVEMENT', 'DEVELOPMENT', 'TOMORROW', 'BANANA', 'IMPORTANCE', 'TRANSPARENT', 'PERFORMANCE', 'RECOMMEND', 'UNDERSTAND']
           if w in _HV and _HV[w]['vurgu'] > 0][:6]
S7 = [
    ses_dersi('s7d1', 'Tek heceli kelimeler', 'Hece, tek bir sesli ses etrafında toplanan ses grubudur. Bu kelimelerde tek sesli ses var, yani tek hece.', [hece_adimi(w) for w in ['CAT', 'DOG', 'SHIP', 'BOOK', 'NIGHT', 'PHONE']]),
    ses_dersi('s7d2', 'İki heceli kelimeler', 'Kelimedeki sesli sesleri say: iki sesli ses = iki hece. Vurgulu heceyi biraz daha güçlü söyle.', [hece_adimi(w) for w in ['GARDEN', 'WINTER', 'PLANET', 'SILVER', 'CASTLE', 'KITCHEN']]),
    ses_dersi('s7d3', 'Üç heceli kelimeler', 'Uzun kelimeleri hecelere ayırarak oku, sonra birleştir.', [hece_adimi(w) for w in ['LIBRARY', 'ELEPHANT', 'BEAUTIFUL', 'CALENDAR', 'HOSPITAL', 'ADVENTURE']]),
    ses_dersi('s7d4', 'Çok heceli kelimeleri parçalama', 'Dört ve daha çok heceli kelimelerde heceleri tek tek oku; vurgunun yerini bul.', [hece_adimi(w) for w in ['UNIVERSITY', 'TELEVISION', 'VOCABULARY', 'INTERNATIONAL', 'ENCYCLOPEDIA', 'CONVERSATION']]),
    ses_dersi('s7d5', 'Vurgu her zaman ilk hecede değil', 'İngilizcede vurgu kelimeye göre değişir; yanlış hecede vurgu yapmak kelimeyi anlaşılmaz yapabilir.', [hece_adimi(w) for w in _vurgu2]),
    tekrar_dersi('s7d6', 'Heceleme tekrarı ve sınav', 'Hece sayma ve vurgu bulmayı tekrar et.'),
]

# ---------------- SEVİYE 9: zor kelimeler ----------------
def zor_adimi(w):
    if w not in _HV:
        sys.exit(f'{w}: hece verisi yok')
    if not _HV[w]['duzensiz']:
        sys.exit(f'{w}: düzensiz okuma notu yok')
    return {'tur': 'zor', 'w': w}
S9 = [
    ses_dersi('s9d1', 'Yazıldığı gibi okunmayan kelimeler', 'Çok sık kullanılan bazı kelimeler öğrendiğin kurallara uymaz. Bunları kelime olarak tanıyıp ezberlemek gerekir.', [zor_adimi(w) for w in ['SAID', 'ONE', 'WOMEN', 'PEOPLE', 'FRIEND', 'BUSINESS']]),
    ses_dersi('s9d2', 'Konuşmada kısalan kelimeler', 'Bazı kelimelerde yazılan bir hece konuşmada düşer: VEGETABLE dört heceli görünür ama üç hece söylenir.', [zor_adimi(w) for w in ['DIFFERENT', 'FAMILY', 'VEGETABLE', 'COMFORTABLE', 'CHOCOLATE', 'WEDNESDAY']]),
    ses_dersi('s9d3', 'Ezber gerektiren kelimeler', 'Bu kelimelerin yazılışı okunuşunu neredeyse hiç göstermez. Önce dinle, sonra yazılışla eşleştir.', [zor_adimi(w) for w in ['COLONEL', 'ENOUGH', 'THROUGH', 'ISLAND', 'BREAKFAST', 'KNOWLEDGE']]),
    tekrar_dersi('s9d4', 'Zor kelimeler tekrarı ve sınav', 'Zor kelimeleri tekrar et.'),
]

# ---------------- SEVİYE 10: Amerikan ve İngiliz telaffuzu ----------------
import analiz as AN
def aksan_adimi(w, anlam, uk_harf=None):
    us = '/' + ''.join(sozluk.analiz(w)['ipa']) + '/'
    uk = AN.uk_ipa(w)
    if not uk:
        sys.exit(f'{w}: Britfone kaydı yok')
    if us.replace('ː', '') == uk.replace('ː', ''):
        sys.exit(f'{w}: iki okunuş aynı görünüyor ({us})')
    return {'tur': 'aksan', 'w': w, 'a': anlam, 'us': us, 'uk': uk}
def aksan_dersi(i, ad, giris, kural, kelimeler):
    d = ses_dersi(i, ad, giris, [aksan_adimi(w, a) for w, a in kelimeler])
    for a in d['adimlar']:
        a['kural'] = kural
    return d
S10 = [
    aksan_dersi('s10d1', 'R sesi', 'Amerikan ve İngiliz İngilizcesi arasındaki en belirgin fark R sesidir.',
                'Amerikan İngilizcesinde R her yerde okunur. İngiliz İngilizcesinde R, arkasından sesli harf gelmiyorsa okunmaz; önceki sesli biraz uzar.',
                [('CAR', 'araba'), ('HARD', 'zor, sert'), ('FOUR', 'dört'), ('PARTY', 'parti')]),
    aksan_dersi('s10d2', 'T sesi', 'İki sesli harf arasındaki T iki aksanda farklı duyulur.',
                'Sözlükte iki aksanda da /t/ yazılır. Ama Amerikan İngilizcesinde iki sesli arasındaki T çoğu zaman hızlı, yumuşak bir "d"ye benzer (WATER → "uadır"). İngiliz İngilizcesinde T net söylenir. Sondaki ER de Amerikan\'da R\'li, İngiliz\'de R\'siz okunur.',
                [('WATER', 'su'), ('BETTER', 'daha iyi'), ('LATER', 'daha sonra')]),
    aksan_dersi('s10d3', 'A sesi', 'Bazı kelimelerdeki A iki aksanda farklı sesli harf verir.',
                'Bu kelimelerde A, Amerikan İngilizcesinde /æ/ ("e" ile "a" arası), İngiliz İngilizcesinde uzun /ɑː/ ("aa") okunur.',
                [('BATH', 'banyo'), ('DANCE', 'dans'), ('ASK', 'sormak'), ('GRASS', 'çimen')]),
    aksan_dersi('s10d4', 'O sesi', 'O harfi de iki aksanda farklı okunabilir.',
                'Kısa O: Amerikan /ɑ/ (ağız açık "a"), İngiliz /ɒ/ (kısa, yuvarlak "o"). Uzun O: Amerikan /oʊ/ ("ou"), İngiliz /əʊ/ ("ıu").',
                [('HOT', 'sıcak'), ('STOP', 'durmak'), ('GO', 'gitmek'), ('HOME', 'ev')]),
    aksan_dersi('s10d5', 'U sesi ve kelimeye özgü farklar', 'Bazı farklar bir kurala değil, kelimenin kendisine bağlıdır.',
                'NEW ve TUESDAY gibi kelimelerde İngiliz İngilizcesi U\'dan önce bir /j/ ("y") ekler. TOMATO, SCHEDULE, GARAGE ve EITHER ise iki aksanda farklı okunan kelimelerdir; tek tek öğrenilir.',
                [('NEW', 'yeni'), ('TUESDAY', 'salı'), ('TOMATO', 'domates'), ('SCHEDULE', 'program'), ('GARAGE', 'garaj'), ('EITHER', 'ikisinden biri')]),
    tekrar_dersi('s10d6', 'Aksan farkları tekrarı ve sınav', 'İki aksan arasındaki farkları tekrar et.'),
]

# ---------------- SEVİYE 11: cümle okuma ----------------
# Zayıf okunuşlar (vurgusuz) ve güçlü okunuşlar: Roach, English Phonetics and Phonology, "weak forms"; güçlü biçimler CMU.
ZAYIF = {'A': ('ə', 'eɪ'), 'THE': ('ðə', 'ði'), 'AND': ('ən', 'ænd'), 'BUT': ('bət', 'bʌt'), 'OR': ('ər', 'ɔr'),
         'TO': ('tə', 'tu'), 'OF': ('əv', 'ʌv'), 'FOR': ('fər', 'fɔr'), 'FROM': ('frəm', 'frʌm'), 'AT': ('ət', 'æt'),
         'AS': ('əz', 'æz'), 'THAN': ('ðən', 'ðæn'), 'CAN': ('kən', 'kæn'), 'WAS': ('wəz', 'wʌz'), 'ARE': ('ər', 'ɑr'),
         'HAVE': ('həv', 'hæv'), 'HAS': ('həz', 'hæz'), 'DO': ('də', 'du'), 'SOME': ('səm', 'sʌm'), 'THEM': ('ðəm', 'ðɛm'),
         'HER': ('hər', 'hɝ'), 'YOUR': ('jər', 'jɔr'), 'WOULD': ('wəd', 'wʊd')}
VURGUSUZ = set(ZAYIF) | {'I', 'YOU', 'HE', 'SHE', 'IT', 'WE', 'THEY', 'ME', 'HIM', 'US', 'MY', 'HIS', 'OUR', 'THEIR', 'ITS',
                          'IS', 'AM', 'BE', 'IN', 'ON', 'WITH', 'WILL', 'THERE', 'WHO', 'IF', 'WHEN'}
SORU_KELIMESI = {'WHAT', 'WHERE', 'WHEN', 'WHY', 'HOW', 'WHO', 'WHICH'}
def cumle_adimi(en, tr):
    import re
    kelimeler = []
    for i, ham in enumerate(en.split()):
        w = re.sub(r'[^A-Za-z\']', '', ham).upper()
        zorla = ham[0] in '*_'
        if zorla:
            ham = ham[1:]
        t = ('v' if ham.startswith('*') or en.split()[i][0] == '*' else 'z') if zorla else ('v' if w not in VURGUSUZ else 'z')
        if i == 0 and w in SORU_KELIMESI and en.rstrip().endswith('?'):
            t = 'v'
        k = {'g': ham, 't': t}
        if t == 'z' and w in ZAYIF:
            k['zayif'], k['guclu'] = '/' + ZAYIF[w][0] + '/', '/' + ZAYIF[w][1] + '/'
        if ham.endswith(','):
            k['durak'] = 1
        kelimeler.append(k)
    temiz = ' '.join(k['g'] for k in kelimeler)
    ilk = re.sub(r'[^A-Za-z]', '', kelimeler[0]['g']).upper()
    ton = 'yukselen' if temiz.endswith('?') and ilk not in SORU_KELIMESI else 'dusen'
    return {'tur': 'cumle', 'en': temiz, 'tr': tr, 'k': kelimeler, 'ton': ton, 'soru': temiz.endswith('?')}
S11 = [
    ses_dersi('s11d1', 'Cümlede vurgulu kelimeler', 'Cümlede anlamı taşıyan kelimeler (isim, fiil, sıfat, zarf) vurgulu ve net söylenir. A, THE, TO gibi küçük yardımcı kelimeler hızlı ve hafif geçer.', [
        cumle_adimi('I want to buy a new car.', 'Yeni bir araba almak istiyorum.'),
        cumle_adimi('She is reading a book in the garden.', 'Bahçede kitap okuyor.'),
        cumle_adimi('We can meet at the station.', 'İstasyonda buluşabiliriz.'),
        cumle_adimi('The children are playing in the park.', 'Çocuklar parkta oynuyor.'),
        cumle_adimi('He bought some bread and milk.', 'Biraz ekmek ve süt aldı.'),
    ]),
    ses_dersi('s11d2', 'Zayıf okunuşlar', 'Vurgusuz küçük kelimeler cümle içinde kısalır ve sesli harfleri çoğu zaman /ə/ olur: OF tek başına /ʌv/, cümlede /əv/.', [
        cumle_adimi('A cup of tea, please.', 'Bir fincan çay lütfen.'),
        cumle_adimi('I need to go to the shop.', 'Markete gitmem gerekiyor.'),
        cumle_adimi('There was a lot of rain.', 'Çok yağmur vardı.'),
        cumle_adimi('I like bread and butter.', 'Tereyağlı ekmeği severim.'),
        cumle_adimi('She can swim faster than me.', 'Benden hızlı yüzebilir.'),
    ]),
    ses_dersi('s11d3', 'Tonlama: cümle ve soru', 'Düz cümlelerin ve WHAT, WHERE gibi soru kelimesiyle başlayan soruların sonunda ses düşer. Evet/hayır sorularının sonunda ses yükselir.', [
        cumle_adimi('It is cold today.', 'Bugün hava soğuk.'),
        cumle_adimi('Are you ready?', 'Hazır mısın?'),
        cumle_adimi('Where do you live?', 'Nerede yaşıyorsun?'),
        cumle_adimi('Do you like coffee?', 'Kahve sever misin?'),
        cumle_adimi('What time is it?', 'Saat kaç?'),
        cumle_adimi('Can you help me?', 'Bana yardım edebilir misin?'),
    ]),
    ses_dersi('s11d4', 'Duraklar ve ritim', 'Virgüllerde kısa bir durak yapılır. Uzun cümleyi anlam gruplarına bölerek okumak hem anlaşılmayı hem nefesi kolaylaştırır.', [
        cumle_adimi('When I got home, I made some tea.', 'Eve gelince biraz çay yaptım.'),
        cumle_adimi('If it rains tomorrow, we will stay at home.', 'Yarın yağmur yağarsa evde kalacağız.'),
        cumle_adimi('My brother, who lives in London, is a doctor.', 'Londra\'da yaşayan erkek kardeşim doktor.'),
        cumle_adimi('First, wash your hands, then sit down.', 'Önce ellerini yıka, sonra otur.'),
    ]),
    tekrar_dersi('s11d5', 'Cümle okuma tekrarı ve sınav', 'Vurgu, zayıf okunuş, tonlama ve durakları tekrar et.'),
]

# ---------------- SEVİYE 12: bağımsız okuma ----------------
_kullanilan = set()
for _d in S4 + S5 + S6 + S7 + S8 + S9 + S10:
    for _a in _d['adimlar']:
        for _k in ('w',):
            if _k in _a: _kullanilan.add(_a[_k])
        for _o in _a.get('ornekler', []): _kullanilan.add(_o['w'])
        for _t in ('sol', 'sag'):
            if _t in _a: _kullanilan.add(_a[_t]['w'])
def coz_sec(n, kosul):
    aday = sorted((w for w, v in _HV.items() if w not in _kullanilan and 'anlam' not in v and kosul(v)), key=lambda w: (_HV[w]['zorluk'], w))
    if len(aday) < n:
        sys.exit('Seviye 12 için yeterli kelime yok')
    adim = len(aday) / n
    secim = [aday[int(i * adim)] for i in range(n)]
    _kullanilan.update(secim)
    return [{'tur': 'coz', 'w': w} for w in secim]
S12 = [
    ses_dersi('s12d1', 'Yeni kelimeyi kendin oku', 'Bu kelimeleri ilk kez görüyorsun. Önce kendin okumayı dene: heceleri ayır, tanıdığın kalıpları bul. Sonra çözümü açıp kontrol et.',
              coz_sec(6, lambda v: not v['duzensiz'] and not v['sessiz'] and len(v['h']) == 2 and v['kaliplar'])),
    ses_dersi('s12d2', 'Uzun kelimeleri çöz', 'Üç ve dört heceli kelimelerde önce heceleri bul, sonra vurgunun yerini tahmin et.',
              coz_sec(6, lambda v: not v['duzensiz'] and len(v['h']) in (3, 4))),
    ses_dersi('s12d3', 'Kurala uymayan kısmı fark et', 'Bazı kelimelerin bir kısmı kurallarla tahmin edilemez. Bu kelimelerde hangi kısmın düzensiz olduğunu bulmaya çalış.',
              coz_sec(6, lambda v: v['duzensiz'] and len(v['h']) <= 4)),
    tekrar_dersi('s12d4', 'Son sınav', 'Yeni kelimeleri çözmeyi tekrar et ve son sınavı çöz.'),
]

# ---------------- SEVİYE 13: kelime aileleri (yazım ve ses kalıpları) ----------------
def _fon(w):
    return [re.sub(r'\d', '', f) for f in sozluk.telaffuz(w)[0]]
def _ipa(w):
    return '/' + ''.join(sozluk.analiz(w)['ipa']) + '/'
def aile_adimi(kalip, fonler, ipa, kelimeler, istisnalar=(), not_=''):
    out = {'tur': 'aile', 'kalip': kalip, 'ipa': ipa, 'not': not_, 'kelimeler': [], 'istisna': []}
    for w, a in kelimeler:
        if not w.endswith(kalip) or _fon(w)[-len(fonler):] != fonler:
            sys.exit(f'{w}: {kalip} ailesi {fonler} ile bitmiyor ({_fon(w)})')
        out['kelimeler'].append({'w': w, 'a': a, 'ipa': _ipa(w)})
    for w, a, ac in istisnalar:
        if not w.endswith(kalip) or _fon(w)[-len(fonler):] == fonler:
            sys.exit(f'{w}: {kalip} için istisna değil')
        out['istisna'].append({'w': w, 'a': a, 'ipa': _ipa(w), 'not': ac})
    return out
import re
S13 = [
    ses_dersi('s13d1', 'Kısa sesli kelime aileleri', 'Sonu aynı yazılan kelimeler çoğu zaman aynı okunur. Bir aileyi öğrenince o ailedeki yeni kelimeleri de okuyabilirsin: BACK\'i okuyan PACK\'i de okur.', [
        aile_adimi('ACK', ['AE', 'K'], '/æk/', [('BACK', 'arka'), ('PACK', 'paketlemek'), ('BLACK', 'siyah'), ('SNACK', 'atıştırmalık')], not_='CK tek bir /k/ sesidir; A kısa /æ/ okunur.'),
        aile_adimi('ING', ['IH', 'NG'], '/ɪŋ/', [('SING', 'şarkı söylemek'), ('RING', 'yüzük'), ('KING', 'kral'), ('THING', 'şey')], not_='NG genizden tek ses /ŋ/; sondaki G ayrıca söylenmez.'),
        aile_adimi('OCK', ['AA', 'K'], '/ɑk/', [('ROCK', 'kaya'), ('SOCK', 'çorap'), ('CLOCK', 'saat')], not_='Amerikan İngilizcesinde O burada ağzı açık bir /ɑ/ ("a") gibi okunur.'),
        aile_adimi('ELL', ['EH', 'L'], '/ɛl/', [('BELL', 'zil'), ('TELL', 'anlatmak'), ('SHELL', 'kabuk')], not_='Çift L tek bir /l/ sesidir.'),
    ]),
    ses_dersi('s13d2', 'Uzun sesli kelime aileleri', 'Bu ailelerde sesli harf uzun okunur, yani kendi adı gibi duyulur. Ama aynı yazımın farklı okunduğu birkaç kelime de vardır.', [
        aile_adimi('AKE', ['EY', 'K'], '/eɪk/', [('CAKE', 'kek'), ('MAKE', 'yapmak'), ('LAKE', 'göl'), ('SNAKE', 'yılan')], not_='Sondaki E okunmaz ama A\'yı uzatır (Silent E).'),
        aile_adimi('IGHT', ['AY', 'T'], '/aɪt/', [('NIGHT', 'gece'), ('LIGHT', 'ışık'), ('RIGHT', 'doğru, sağ'), ('BRIGHT', 'parlak')], not_='GH okunmaz; I uzun /aɪ/ okunur.'),
        aile_adimi('EAT', ['IY', 'T'], '/it/', [('MEAT', 'et'), ('SEAT', 'koltuk'), ('HEAT', 'ısı'), ('WHEAT', 'buğday')],
                   [('GREAT', 'harika', 'EA burada /eɪ/ okunur.'), ('SWEAT', 'ter', 'EA burada kısa /ɛ/ okunur.')], 'EA çoğu zaman uzun /i/ okunur.'),
        aile_adimi('OOK', ['UH', 'K'], '/ʊk/', [('BOOK', 'kitap'), ('LOOK', 'bakmak'), ('COOK', 'pişirmek'), ('HOOK', 'kanca')],
                   [('SPOOK', 'hayalet', 'OO burada uzun /u/ okunur.')], 'OOK ailesinde OO çoğu zaman kısa /ʊ/ okunur.'),
    ]),
    ses_dersi('s13d3', 'Aynı yazım, farklı ses', 'İngilizcede aynı yazım kalıbı her kelimede aynı sesi vermez. Önce çoğunluğun okunuşunu öğren, sonra kurala uymayanları ayrıca tanı.', [
        aile_adimi('AVE', ['EY', 'V'], '/eɪv/', [('SAVE', 'kurtarmak'), ('CAVE', 'mağara'), ('WAVE', 'dalga')],
                   [('HAVE', 'sahip olmak', 'Çok sık kullanılan bu kelimede A kısa /æ/ okunur.')], 'Silent E kuralıyla A uzun /eɪ/ okunur.'),
        aile_adimi('OST', ['OW', 'S', 'T'], '/oʊst/', [('MOST', 'en çok'), ('POST', 'posta')],
                   [('LOST', 'kayıp', 'O burada /ɔ/ okunur.'), ('COST', 'maliyet', 'O burada /ɑ/ okunur.')], 'OST\'un iki okunuşu da yaygındır; kelimeyi tanımak gerekir.'),
        aile_adimi('INT', ['IH', 'N', 'T'], '/ɪnt/', [('MINT', 'nane'), ('HINT', 'ipucu')],
                   [('PINT', 'pint (ölçü birimi)', 'I burada uzun /aɪ/ okunur.')], 'INT ailesinde I kısa /ɪ/ okunur.'),
        aile_adimi('OVE', ['AH', 'V'], '/ʌv/', [('LOVE', 'sevgi'), ('GLOVE', 'eldiven')],
                   [('MOVE', 'hareket etmek', 'O burada /u/ okunur.'), ('STOVE', 'ocak', 'O burada /oʊ/ okunur (Silent E kuralı).')], 'OVE üç farklı okunabilir.'),
    ]),
    tekrar_dersi('s13d4', 'Kelime aileleri tekrarı ve sınav', 'Kelime ailelerini ve kurala uymayan kelimeleri tekrar et.'),
]

# ---------------- SEVİYE 14: kelime analizi ----------------
S14 = [
    ses_dersi('s14d1', 'Bir kelimeyi analiz etmek', 'Yeni bir kelimeyle karşılaşınca: anlamına bak, tamamını dinle, harf gruplarının seslerini bul, hecelere ayır, vurgulu heceyi bul, heceleri ayrı ayrı dinle, sonra birleştirip kelimeyi yeniden oku. Her kelimede "Kelime analizini aç" ile bu adımları tek tek uygula.',
              [hece_adimi(w) for w in ['LANGUAGE', 'BEAUTIFUL', 'KNOWLEDGE', 'ELEPHANT']]),
]

seviyeler = [
    {'no': 2, 'ad': 'Harflerin sesleri', 'dersler': [{'id': i, 'ad': ad, 'giris': g, 'adimlar': a} for i, ad, g, a in S2]
        + [{'id': 's2d7', 'ad': 'Harf sesleri tekrarı ve sınav', 'giris': 'Bütün harf seslerini bir kez daha gözden geçir, sonra harf sesleri sınavını çöz.', 'tekrar': True, 'adimlar': []}]},
    {'no': 3, 'ad': 'Sesleri birleştirme', 'dersler': [{'id': i, 'ad': ad, 'giris': g, 'adimlar': [birlestir_adimi(w, a) for w, a in ws]} for i, ad, g, ws in S3]
        + [{'id': 's3d5', 'ad': 'Birleştirme tekrarı ve sınav', 'giris': 'Öğrendiğin kelimeleri seslerinden birleştirerek oku.', 'tekrar': True, 'adimlar': []}]},
    {'no': 4, 'ad': 'Sesli harf kalıpları', 'dersler': S4},
    {'no': 5, 'ad': 'İki harfin oluşturduğu sesler', 'dersler': S5},
    {'no': 6, 'ad': 'Karmaşık harf birleşimleri', 'dersler': S6},
    {'no': 7, 'ad': 'Heceleme ve vurgu', 'dersler': S7},
    {'no': 8, 'ad': 'Okunmayan harfler', 'dersler': S8},
    {'no': 9, 'ad': 'Zor kelimeler', 'dersler': S9},
    {'no': 10, 'ad': 'Amerikan ve İngiliz telaffuzu', 'dersler': S10},
    {'no': 11, 'ad': 'Cümle okuma', 'dersler': S11},
    {'no': 12, 'ad': 'Bağımsız okuma', 'dersler': S12},
    {'no': 13, 'ad': 'Kelime aileleri', 'dersler': S13},
    {'no': 14, 'ad': 'Kelime analizi', 'dersler': S14},
]

# Ses dosyası gereken sesler
kullanilan = sorted(({a['ses'] for s in seviyeler for d in s['dersler'] for a in d['adimlar'] if a['tur'] == 'ses'} |
                    {b['ses'] for s in seviyeler for d in s['dersler'] for a in d['adimlar'] if a['tur'] == 'birlestir' for b in a['birimler'] if b['ses']} |
                    {b['ses'] for s in seviyeler for d in s['dersler'] for a in d['adimlar'] if a['tur'] == 'cift' for t in ('sol', 'sag') for b in a[t]['birimler'] if b['ses']})
                   - {'SESSIZ'})
sesler = {k: {'ipa_us': SES[k][0], 'ipa_uk': SES[k][1], 'tr': SES[k][2], 'ipucu': SES[k][3]} for k in kullanilan}

with open(os.path.join(KOK, 'js/mufredat.js'), 'w', encoding='utf-8') as f:
    f.write('// tools/mufredat-uret.py tarafından üretildi. Seviye 2 (harflerin sesleri) ve Seviye 3 (sesleri birleştirme).\n')
    f.write('// Örnek kelimelerin telaffuzu CMU Pronouncing Dictionary\'den doğrulanır.\n')
    f.write('window.MUFREDAT = ' + json.dumps({'seviyeler': seviyeler, 'sesler': sesler}, ensure_ascii=False, separators=(',', ':')) + ';\n')
with open(os.path.join(KOK, 'tools/ses-listesi.json'), 'w', encoding='utf-8') as f:
    json.dump({k: {'us': SES[k][0], 'uk': SES[k][1]} for k in kullanilan}, f, ensure_ascii=False, indent=1)
print(len(kullanilan), 'ses,', sum(len(d['adimlar']) for s in seviyeler for d in s['dersler']), 'adım doğrulandı,', sum(len(s['dersler']) for s in seviyeler), 'ders')
