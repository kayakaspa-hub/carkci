# CMU Pronouncing Dictionary verisinden hece, IPA, vurgu ve Türkçe yaklaşık okunuş üretir.
# Kaynak: http://www.speech.cs.cmu.edu/cgi-bin/cmudict (pip install cmudict)
import cmudict

_D = None

# Sözlükte olmayan kelimeler (Cambridge Dictionary telaffuzundan ARPAbet'e aktarıldı)
EK = {
    'sandcastle': 'S AE1 N D K AE2 S AH0 L',
    'onomatopoeia': 'AA2 N AH0 M AE2 T AH0 P IY1 AH0',
}
# CMU'daki ilk telaffuz yerine tercih edilenler (yaygın Amerikan okunuşu)
TERCIH = {}

SESLI = {'AA', 'AE', 'AH', 'AO', 'AW', 'AY', 'EH', 'ER', 'EY', 'IH', 'IY', 'OW', 'OY', 'UH', 'UW'}

# Hece başında birlikte durabilen ünsüz çiftleri (ünsüz + R/L/W/Y)
ONSET2 = {('P', 'R'), ('P', 'L'), ('B', 'R'), ('B', 'L'), ('T', 'R'), ('D', 'R'), ('K', 'R'), ('K', 'L'),
          ('G', 'R'), ('G', 'L'), ('F', 'R'), ('F', 'L'), ('TH', 'R'), ('SH', 'R'),
          ('K', 'W'), ('T', 'W'), ('D', 'W'), ('G', 'W'), ('S', 'W'),
          ('P', 'Y'), ('B', 'Y'), ('F', 'Y'), ('M', 'Y'), ('K', 'Y'), ('V', 'Y'), ('HH', 'Y'), ('N', 'Y'), ('L', 'Y'), ('G', 'Y'), ('T', 'Y'), ('D', 'Y'), ('S', 'Y')}
# Kelime başındaki S kümeleri (yalnız kelime başında birlikte bırakılır)
BAS_S = {'P', 'T', 'K', 'M', 'N', 'L', 'W'}

IPA = {
    'AA': 'ɑ', 'AE': 'æ', 'AH': 'ʌ', 'AO': 'ɔ', 'AW': 'aʊ', 'AY': 'aɪ', 'EH': 'ɛ', 'ER': 'ɝ', 'EY': 'eɪ',
    'IH': 'ɪ', 'IY': 'i', 'OW': 'oʊ', 'OY': 'ɔɪ', 'UH': 'ʊ', 'UW': 'u',
    'B': 'b', 'CH': 'tʃ', 'D': 'd', 'DH': 'ð', 'F': 'f', 'G': 'ɡ', 'HH': 'h', 'JH': 'dʒ', 'K': 'k', 'L': 'l',
    'M': 'm', 'N': 'n', 'NG': 'ŋ', 'P': 'p', 'R': 'r', 'S': 's', 'SH': 'ʃ', 'T': 't', 'TH': 'θ', 'V': 'v',
    'W': 'w', 'Y': 'j', 'Z': 'z', 'ZH': 'ʒ',
}
# Türkçe yaklaşık karşılıklar
TR = {
    'AA': 'a', 'AE': 'e', 'AO': 'o', 'AW': 'au', 'AY': 'ay', 'EH': 'e', 'EY': 'ey',
    'IH': 'i', 'IY': 'i', 'OW': 'o', 'OY': 'oy', 'UH': 'u', 'UW': 'u',
    'B': 'b', 'CH': 'ç', 'D': 'd', 'DH': 'd', 'F': 'f', 'G': 'g', 'HH': 'h', 'JH': 'c', 'K': 'k', 'L': 'l',
    'M': 'm', 'N': 'n', 'NG': 'ng', 'P': 'p', 'R': 'r', 'S': 's', 'SH': 'ş', 'T': 't', 'TH': 't', 'V': 'v',
    'W': 'u', 'Y': 'y', 'Z': 'z', 'ZH': 'j',
}


def telaffuz(kelime):
    global _D
    if _D is None:
        _D = cmudict.dict()
    k = kelime.lower()
    if k in EK:
        return EK[k].split(), 'Cambridge Dictionary'
    if k in TERCIH:
        return TERCIH[k].split(), 'CMU'
    return _D[k][0], 'CMU'


def hecele(fonlar):
    """ARPAbet fonemlerini hecelere böler. Döner: [[fonemler], ...]"""
    p = [(f[:-1], int(f[-1])) if f[-1].isdigit() else (f, None) for f in fonlar]
    cekirdek = [i for i, (f, v) in enumerate(p) if v is not None]
    sinir = [0]
    for a, b in zip(cekirdek, cekirdek[1:]):
        kume = list(range(a + 1, b))
        if not kume:
            sinir.append(b)
            continue
        ad = [p[i][0] for i in kume]
        bas = len(kume) - 1  # en az bir ünsüz sonraki heceye
        if len(ad) >= 2 and (ad[-2], ad[-1]) in ONSET2:
            bas = len(kume) - 2
            # S + patlamalı + R/L/W: "in-struc-tion", "de-mon-strate"
            if len(ad) >= 4 and ad[-3] == 'S' and ad[-2] in ('P', 'T', 'K'):
                bas = len(kume) - 3
        elif len(ad) >= 3 and ad[-2] == 'S' and ad[-1] in ('P', 'T', 'K'):
            # Önünde başka ünsüz varsa S kümesi sonraki heceye: "cir-cum-stance"
            bas = len(kume) - 2
        if ad[-1] == 'NG':  # NG hece başında olmaz
            bas = len(kume)
        sinir.append(kume[0] + bas)
    sinir.append(len(p))
    return [p[s:e] for s, e in zip(sinir, sinir[1:])]


def hece_tr(hece, son, ilk):
    """Bir hecenin Türkçe yaklaşık okunuşu."""
    out = ''
    for i, (f, v) in enumerate(hece):
        if f == 'AH':
            out += 'a' if v == 1 else 'ı'
        elif f == 'ER':
            out += 'ör' if v == 1 else 'ır'
        elif f == 'IH' and v == 0:
            # -ed, -es, -est, -ist gibi eklerde "ı", diğerlerinde "i"
            kalan = [x for x, _ in hece[i + 1:]]
            out += 'ı' if (son and kalan in (['D'], ['Z'], ['S'], ['S', 'T'], ['T'])) else 'i'
        elif f == 'Y' and i + 1 < len(hece) and hece[i + 1][0] == 'UW':
            out += 'y'
        else:
            out += TR[f]
    # W + sesli: "u" zaten yazıldı (wa -> ua); R sonrası ER çiftlenmesin
    return out.replace('rr', 'r')


def hece_ipa(hece):
    vurgu = next((v for f, v in hece if v is not None), 0)
    on = 'ˈ' if vurgu == 1 else 'ˌ' if vurgu == 2 else ''
    s = ''
    for f, v in hece:
        if f == 'AH' and v == 0:
            s += 'ə'
        elif f == 'ER' and v == 0:
            s += 'ɚ'
        elif f == 'IY' and v == 0:
            s += 'i'
        else:
            s += IPA[f]
    return on + s


def analiz(kelime):
    fon, kaynak = telaffuz(kelime)
    hc = hecele(fon)
    vurgu = next(i for i, h in enumerate(hc) if any(v == 1 for _, v in h))
    tr = [hece_tr(h, i == len(hc) - 1, i == 0) for i, h in enumerate(hc)]
    # "-ır" + sesliyle başlayan hece: R sonraki heceye geçer (mis-tır-i -> mis-tı-ri)
    for i in range(len(tr) - 1):
        if tr[i].endswith(('ır', 'ör')) and tr[i + 1][:1] in 'aeıioöuü':
            tr[i] = tr[i][:-1]
            tr[i + 1] = 'r' + tr[i + 1]
    ipa = [hece_ipa(h) for h in hc]
    return {'arpabet': ' '.join(fon), 'kaynak': kaynak, 'tr': tr, 'ipa': ipa, 'vurgu': vurgu}
