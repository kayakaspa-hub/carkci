# Kelime analiz verisi: İngiliz IPA (Britfone), örnek cümle, yazım kalıpları, okunmayan harfler, düzensiz okuma notları.
import os, re

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SESLI_IPA = set('aeiouæɑɒɔəɛɜɪʊʌ')

# ---------- İngiliz IPA (Britfone) ----------
_UK = {}
for satir in open(os.path.join(KOK, 'tools/britfone/secim.csv'), encoding='utf-8'):
    if satir.startswith('#') or ',' not in satir:
        continue
    w, ipa = satir.rstrip('\n').split(',', 1)
    _UK[w] = ipa.strip().split()

ONSET2 = {('p', 'r'), ('p', 'l'), ('b', 'r'), ('b', 'l'), ('t', 'r'), ('d', 'r'), ('k', 'r'), ('k', 'l'), ('g', 'r'), ('g', 'l'), ('f', 'r'),
          ('f', 'l'), ('θ', 'r'), ('ʃ', 'r'), ('k', 'w'), ('t', 'w'), ('d', 'w'), ('g', 'w'), ('s', 'w'), ('s', 'p'), ('s', 't'), ('s', 'k'),
          ('s', 'm'), ('s', 'n'), ('s', 'l'), ('p', 'j'), ('b', 'j'), ('f', 'j'), ('m', 'j'), ('k', 'j'), ('v', 'j'), ('h', 'j'), ('n', 'j'), ('t', 'j'), ('d', 'j')}


ONSET2 |= {(a, 'ɹ') for a, b in list(ONSET2) if b == 'r'}


def _sesli(t):
    return any(c in SESLI_IPA for c in t)


def uk_ipa(w):
    """Britfone vurgu işaretini sesliden önce yazar (b ˈæ l ə n s); işareti hecenin başına taşır: /ˈbæləns/"""
    t = _UK.get(w)
    if not t:
        return None
    # "ˈæ" gibi sesliye yapışık vurgu işaretlerini ayrı parça yap
    t2 = []
    for x in t:
        if x[0] in ('ˈ', 'ˌ') and len(x) > 1:
            t2 += [x[0], x[1:]]
        else:
            t2.append(x)
    t = t2
    out = []
    i = 0
    while i < len(t):
        if t[i] in ('ˈ', 'ˌ') and i + 1 < len(t):
            isaret = t[i]
            # öndeki ünsüzlerden hece başı olabilenleri işaretin arkasına al
            geri = 0
            k = len(out)
            while k > 0 and not _sesli(out[k - 1]):
                k -= 1
            unsuz = out[k:]
            if len(unsuz) >= 1:
                geri = 1
                if len(unsuz) >= 2 and (unsuz[-2].replace('g', 'g'), unsuz[-1]) in ONSET2:
                    geri = 2
                    if len(unsuz) >= 3 and unsuz[-3] == 's' and unsuz[-2] in ('p', 't', 'k'):
                        geri = 3
                if k == 0:
                    geri = len(unsuz)
            out.insert(len(out) - geri, isaret)
            i += 1
            continue
        out.append(t[i])
        i += 1
    return '/' + ''.join(out).replace('g', 'ɡ') + '/'


# ---------- Örnek cümleler ----------
CUMLE = {}
for satir in open(os.path.join(KOK, 'tools/cumleler.txt'), encoding='utf-8'):
    if satir.startswith('#') or '|' not in satir:
        continue
    w, en, tr = satir.rstrip('\n').split('|')
    CUMLE[w] = {'en': en, 'tr': tr}

# ---------- Düzensiz okuma: harf grubunun yaygın sesleri ----------
TIPIK = {
    'A': 'æ eɪ ə ɑ ɛ', 'E': 'ɛ i ə ɪ', 'I': 'ɪ aɪ ə i', 'O': 'ɑ oʊ ə ʌ ɔ', 'U': 'ʌ ju jə ə u ʊ jʊ', 'Y': 'i aɪ ɪ j ə',
    'OW': 'aʊ oʊ', 'OU': 'aʊ ʌ ə u', 'EA': 'i ɛ eɪ', 'OO': 'u ʊ', 'IE': 'i aɪ ɛ', 'EI': 'eɪ i aɪ', 'AI': 'eɪ ə', 'AY': 'eɪ',
    'EE': 'i', 'AU': 'ɔ ɑ', 'IGH': 'aɪ', 'OA': 'oʊ', 'EY': 'i eɪ', 'EW': 'ju u', 'OI': 'ɔɪ', 'OY': 'ɔɪ',
    'AR': 'ɑr ɚ ɛr', 'ER': 'ɚ ɝ ɪr ɛr', 'IR': 'ɝ ɚ aɪr', 'OR': 'ɔr ɚ ɝ', 'UR': 'ɝ ɚ', 'OUR': 'ɔr aʊr ɚ ɝ ʊr', 'EAR': 'ɪr ɝ ɛr',
    'C': 'k s', 'G': 'ɡ dʒ', 'S': 's z', 'CH': 'tʃ k', 'TH': 'θ ð', 'X': 'ks ɡz', 'GH': 'ɡ f',
}
SESSIZ_E_SESLI = {'A': 'eɪ', 'E': 'i', 'I': 'aɪ', 'O': 'oʊ', 'U': 'ju'}


def analiz(w, hf):
    """hf: [[harfler, '/ipa/', açıklama, vurgu], ...] (tools/harf.py çıktısı)"""
    kaliplar, sessiz, duzensiz = [], [], []
    konum = 0
    for i, (g, ipa, _a, _v) in enumerate(hf):
        ses = ipa.strip('/')
        if not ipa and i > 0 and hf[i - 1][0].endswith(g) and len(g) == 1:
            # SQUIRREL'deki ikinci R gibi: çift harfin ikincisi (okunmayan değil, tek okunan çift harf)
            kaliplar.append(f'{hf[i - 1][0][-1]}{g} → çift harf, tek okunur')
        elif not ipa:
            sessiz.append([g, konum])
            son = konum + len(g) == len(w)
            if g == 'E' and son:
                # sondaki sessiz E: önceki sesli uzun okunuyorsa "sessiz E" kalıbı
                onceki = [x for x in hf[:i] if x[0] in SESSIZ_E_SESLI and x[1]]
                if onceki and len(hf) >= 3 and onceki[-1][1].strip('/') == SESSIZ_E_SESLI[onceki[-1][0]]:
                    kaliplar.append('Sessiz E: ' + onceki[-1][0] + '…E (önceki sesli harfin adı gibi okunur)')
            elif g != 'E':
                duzensiz.append(f'{g} yazılır ama okunmaz.')
        else:
            if len(g) > 1 and not re.fullmatch(r'(.)\1', g):
                tur = 'iki sesli harf, tek ses' if re.fullmatch(r'[AEIOUY]+W?', g) else ('R\'li sesli' if g.endswith('R') and g[0] in 'AEIOU' else 'harf grubu, tek ses')
                kaliplar.append(f'{g} → {ipa} ({tur})')
            elif len(g) == 2:
                kaliplar.append(f'{g} → {ipa} (çift ünsüz, tek okunur)')
            tip = TIPIK.get(g)
            if tip and ses not in tip.split() and not ses.startswith('ə'):
                ilk = tip.split()
                duzensiz.append(f'{g} burada {ipa} okunur; genelde ' + ' ya da '.join('/' + x + '/' for x in ilk[:2]) + ' olur.')
        konum += len(g)
    for ek, ad in [('TION', '-TION eki: /ʃən/'), ('SION', '-SION eki: /ʃən/ ya da /ʒən/'), ('TURE', '-TURE eki: /tʃɚ/'), ('OUS', '-OUS eki: /əs/'),
                   ('ABLE', '-ABLE eki: /əbəl/'), ('IBLE', '-IBLE eki: /əbəl/'), ('MENT', '-MENT eki: /mənt/'), ('NESS', '-NESS eki: /nəs/'),
                   ('ING', '-ING eki: /ɪŋ/'), ('LY', '-LY eki: /li/'), ('ITY', '-ITY eki: /əti/')]:
        if w.endswith(ek) and len(w) > len(ek) + 2:
            kaliplar.append(ad)
            break
    return kaliplar, sessiz, list(dict.fromkeys(duzensiz))
