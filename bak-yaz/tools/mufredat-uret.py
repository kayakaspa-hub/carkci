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
        if g == grup and fl and ses_kimligi(fl) == beklenen:
            return {'w': w, 'a': anlam, 'k': k, 'n': len(g), 'ipa': '/' + '.'.join(sozluk.analiz(w)['ipa']) + '/', 'b': birimler(b)}
        k += len(g)
    sys.exit(f'{w}: "{grup}" harfi {beklenen} sesi vermiyor -> {[(g, ses_kimligi(f) if f else "-") for g, f in b]}')


def ses_adimi(harfler, kimlik, ornekler, etiket=''):
    us, uk, tr, ipucu = SES[kimlik]
    return {'tur': 'ses', 'harf': harfler, 'ses': kimlik, 'ipa_us': '/' + us + '/', 'ipa_uk': '/' + uk + '/', 'tr': tr, 'ipucu': ipucu,
            'etiket': etiket, 'ornekler': [ornek(w, a, harfler, kimlik) for w, a in ornekler]}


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

seviyeler = [
    {'no': 2, 'ad': 'Harflerin sesleri', 'dersler': [{'id': i, 'ad': ad, 'giris': g, 'adimlar': a} for i, ad, g, a in S2]
        + [{'id': 's2d7', 'ad': 'Seviye 2 tekrarı ve sınav', 'giris': 'Bütün harf seslerini bir kez daha gözden geçir, sonra Seviye 2 sınavını çöz.', 'tekrar': True, 'adimlar': []}]},
    {'no': 3, 'ad': 'Sesleri birleştirme', 'dersler': [{'id': i, 'ad': ad, 'giris': g, 'adimlar': [birlestir_adimi(w, a) for w, a in ws]} for i, ad, g, ws in S3]
        + [{'id': 's3d5', 'ad': 'Seviye 3 tekrarı ve sınav', 'giris': 'Öğrendiğin kelimeleri seslerinden birleştirerek oku.', 'tekrar': True, 'adimlar': []}]},
]

# Ses dosyası gereken sesler
kullanilan = sorted({a['ses'] for s in seviyeler for d in s['dersler'] for a in d['adimlar'] if a['tur'] == 'ses'} |
                    {b['ses'] for s in seviyeler for d in s['dersler'] for a in d['adimlar'] if a['tur'] == 'birlestir' for b in a['birimler'] if b['ses']})
sesler = {k: {'ipa_us': SES[k][0], 'ipa_uk': SES[k][1], 'tr': SES[k][2], 'ipucu': SES[k][3]} for k in kullanilan}

with open(os.path.join(KOK, 'js/mufredat.js'), 'w', encoding='utf-8') as f:
    f.write('// tools/mufredat-uret.py tarafından üretildi. Seviye 2 (harflerin sesleri) ve Seviye 3 (sesleri birleştirme).\n')
    f.write('// Örnek kelimelerin telaffuzu CMU Pronouncing Dictionary\'den doğrulanır.\n')
    f.write('window.MUFREDAT = ' + json.dumps({'seviyeler': seviyeler, 'sesler': sesler}, ensure_ascii=False, separators=(',', ':')) + ';\n')
with open(os.path.join(KOK, 'tools/ses-listesi.json'), 'w', encoding='utf-8') as f:
    json.dump({k: {'us': SES[k][0], 'uk': SES[k][1]} for k in kullanilan}, f, ensure_ascii=False, indent=1)
print(len(kullanilan), 'ses,', sum(len(d['adimlar']) for s in seviyeler for d in s['dersler']), 'adım doğrulandı')
