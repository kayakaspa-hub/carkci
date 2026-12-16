# Harf harf modu için: kelimenin harflerini (ya da birlikte tek ses veren harf gruplarını)
# CMU telaffuzundaki seslerle eşleştirir. Her harfe sabit bir ses atanmaz; eşleştirme
# her kelimenin kendi sözlük telaffuzundan yapılır.

SESLI_FON = {'AA', 'AE', 'AH', 'AO', 'AW', 'AY', 'EH', 'ER', 'EY', 'IH', 'IY', 'OW', 'OY', 'UH', 'UW'}
SESLI_HARF = set('AEIOUY')

# Harf grubu -> olası ses dizileri ve maliyet (küçük = tercih edilir)
def _tablo():
    t = {}

    def ekle(g, fonlar, maliyet=0):
        t.setdefault(g, []).append((tuple(fonlar), maliyet))

    tek = {
        'B': ['B'], 'C': ['K', 'S', 'SH', 'CH'], 'D': ['D', 'JH', 'T'], 'F': ['F'], 'G': ['G', 'JH', 'ZH'], 'H': ['HH'],
        'J': ['JH', 'Y'], 'K': ['K'], 'L': ['L'], 'M': ['M'], 'N': ['N', 'NG'], 'P': ['P'], 'Q': ['K'], 'R': ['R'],
        'S': ['S', 'Z', 'SH', 'ZH'], 'T': ['T', 'SH', 'CH', 'D'], 'V': ['V'], 'W': ['W'], 'Z': ['Z', 'S', 'ZH'],
    }
    for h, fl in tek.items():
        for i, f in enumerate(fl):
            ekle(h, [f], 0 if i == 0 else 1)
    ekle('X', ['K', 'S']); ekle('X', ['G', 'Z']); ekle('X', ['Z'], 1); ekle('X', ['K', 'SH'], 1); ekle('X', ['G', 'ZH'], 1)
    ekle('Y', ['Y'])
    ekle('W', ['HH'], 2)
    for h in 'AEIOUY':
        for f in SESLI_FON:
            ekle(h, [f], 0)
        ekle(h, ['Y', 'UW'], 1); ekle(h, ['Y', 'AH'], 1); ekle(h, ['Y', 'UH'], 1); ekle(h, ['W', 'AH'], 2)
        ekle(h, ['Y', 'ER'], 2); ekle(h, ['Y', 'IH'], 2)
        for f in SESLI_FON:
            ekle(h, ['W', f], 2)
    # Çift ünsüzler tek ses
    for h in 'BCDFGKLMNPRSTVZ':
        for fl, m in t[h]:
            ekle(h + h, list(fl), m)
    ekle('CC', ['K', 'S']); ekle('SS', ['SH'])
    ekle('U', ['W'], 1)            # GU, QU içinde
    ekle('M', ['AH', 'M'], 2)      # -SM: "enthusiasm"
    ekle('LE', ['AH', 'L'])        # -BLE, -TLE, -CLE: "bıl"
    ekle('GH', ['F'], 1)
    ekle('OUGH', ['AH', 'F']); ekle('OUGH', ['AO', 'F']); ekle('AUGH', ['AE', 'F'])  # ENOUGH, COUGH, LAUGH
    # İki-üç harfli ünsüz grupları
    for g, fl in [('SH', ['SH']), ('CH', ['CH']), ('CH', ['K']), ('CH', ['SH']), ('TH', ['TH']), ('TH', ['DH']), ('TH', ['T']),
                  ('PH', ['F']), ('GH', ['G']), ('CK', ['K']), ('NG', ['NG']), ('NG', ['NG', 'G']), ('NK', ['NG', 'K']),
                  ('QU', ['K', 'W']), ('QU', ['K']), ('WH', ['W']), ('WH', ['HH']), ('GN', ['N']),
                  ('TCH', ['CH']), ('DG', ['JH']), ('SC', ['S']), ('PS', ['S']), ('RH', ['R']),
                  ('TI', ['SH']), ('SI', ['SH']), ('SI', ['ZH']), ('CI', ['SH']), ('SSI', ['SH']), ('TU', ['CH', 'UW']), ('TU', ['CH', 'AH']),
                  ('TU', ['CH', 'ER']), ('DU', ['JH', 'UW']), ('DU', ['JH', 'AH']), ('SU', ['ZH', 'ER']), ('SU', ['SH', 'ER'])]:
        ekle(g, fl, 0)
    # Sesli harf grupları: tek bir sesli (ya da Y+UW) olarak okunur
    for g in ['EE', 'EA', 'AI', 'AY', 'OA', 'OO', 'OU', 'OW', 'IE', 'EI', 'EY', 'AU', 'AW', 'OI', 'OY', 'UE', 'UI', 'EW', 'EU',
              'EAU', 'IEU', 'OE', 'IGH', 'EIGH', 'AUGH', 'OUGH', 'UA', 'AE', 'IA', 'IO', 'EO', 'OUR', 'EAR', 'AIR', 'AO']:
        for f in SESLI_FON:
            ekle(g, [f], 0)
        ekle(g, ['Y', 'UW'], 0)
    # Sesli + R -> tek ER sesi
    for g in ['ER', 'IR', 'UR', 'OR', 'AR', 'YR', 'EAR', 'OUR', 'URE', 'ERE']:
        ekle(g, ['ER'], 0)
    for g in ['AR', 'OR', 'ER', 'IR', 'UR', 'EAR', 'OUR', 'AIR', 'ARE']:
        for f in SESLI_FON:
            ekle(g, [f, 'R'], 0)
    return t


TABLO = _tablo()
# Okunmayabilen harfler ve maliyeti
SESSIZ = {'E': 2, 'H': 2, 'K': 4, 'W': 4, 'B': 4, 'T': 4, 'D': 4, 'U': 3, 'A': 3, 'O': 3, 'I': 3, 'G': 4, 'P': 4, 'S': 5, 'C': 5, 'L': 5, 'N': 5, 'R': 5, 'Y': 4}


def hizala(kelime, fonlar):
    """kelime: 'BALANCE', fonlar: ['B','AE1','L','AH0','N','S'] -> [('B',['B']),('A',['AE1']),...] ya da None"""
    W = kelime.upper()
    F = list(fonlar)
    cip = [f.rstrip('012') for f in F]
    n, m = len(W), len(F)
    INF = 10 ** 9
    best = [[INF] * (m + 1) for _ in range(n + 1)]
    geri = [[None] * (m + 1) for _ in range(n + 1)]
    best[0][0] = 0
    for i in range(n + 1):
        for j in range(m + 1):
            c = best[i][j]
            if c == INF:
                continue
            for L in range(1, 5):
                if i + L > n:
                    break
                g = W[i:i + L]
                # Okunmayan tek harf
                if L == 1 and g in SESSIZ:
                    mc = SESSIZ[g]
                    if g == 'E' and i == n - 1:
                        mc = 0  # sondaki E
                    if c + mc < best[i + 1][j]:
                        best[i + 1][j] = c + mc; geri[i + 1][j] = (i, j, g, ())
                for fl, mc in TABLO.get(g, []):
                    k = len(fl)
                    if j + k <= m and tuple(cip[j:j + k]) == fl:
                        # Uzun ve bilinen grupları biraz tercih et
                        yeni = c + mc - (0.5 if L > 1 else 0)
                        if yeni < best[i + L][j + k]:
                            best[i + L][j + k] = yeni; geri[i + L][j + k] = (i, j, g, tuple(F[j:j + k]))
    if best[n][m] == INF:
        return None
    out = []
    i, j = n, m
    while (i, j) != (0, 0):
        pi, pj, g, fl = geri[i][j]
        out.append((g, list(fl)))
        i, j = pi, pj
    out.reverse()
    # Arka arkaya gelen okunmayan harfleri birleştir (GH gibi)
    son = []
    for g, fl in out:
        if not fl and son and not son[-1][1] and not (g == 'E'):
            son[-1] = (son[-1][0] + g, [])
        else:
            son.append((g, fl))
    return son


IPA = {
    'AA': 'ɑ', 'AE': 'æ', 'AH': 'ʌ', 'AO': 'ɔ', 'AW': 'aʊ', 'AY': 'aɪ', 'EH': 'ɛ', 'ER': 'ɝ', 'EY': 'eɪ',
    'IH': 'ɪ', 'IY': 'i', 'OW': 'oʊ', 'OY': 'ɔɪ', 'UH': 'ʊ', 'UW': 'u',
    'B': 'b', 'CH': 'tʃ', 'D': 'd', 'DH': 'ð', 'F': 'f', 'G': 'ɡ', 'HH': 'h', 'JH': 'dʒ', 'K': 'k', 'L': 'l',
    'M': 'm', 'N': 'n', 'NG': 'ŋ', 'P': 'p', 'R': 'r', 'S': 's', 'SH': 'ʃ', 'T': 't', 'TH': 'θ', 'V': 'v',
    'W': 'w', 'Y': 'j', 'Z': 'z', 'ZH': 'ʒ',
}

# Türkçe yaklaşık açıklamalar (kesin karşılık değil)
TR = {
    'AA': '"a" sesi; ağız iyice açılır',
    'AE': 'Türkçedeki "e" ile "a" arası; ağız geniş açılır',
    'AH1': 'kısa ve kalın bir "a"',
    'AH0': 'zayıf, belirsiz bir "ı" (vurgusuz)',
    'AO': '"o" ile "a" arası, dudaklar yuvarlak',
    'AW': '"a"dan "u"ya kayan ses: "au"',
    'AY': '"ay" gibi',
    'EH': 'Türkçedeki "e"',
    'ER1': '"ör" gibi; R ile kaynaşmış',
    'ER0': 'zayıf bir "ır"; R ile kaynaşmış',
    'EY': '"ey" gibi',
    'IH': 'kısa bir "i"; "ı"ya yakın',
    'IY': 'uzun bir "i"',
    'OW': '"o"dan "u"ya kayan ses: "ou"',
    'OY': '"oy" gibi',
    'UH': 'kısa bir "u"',
    'UW': 'uzun bir "u"',
    'B': '"b" sesi', 'CH': '"ç" sesi', 'D': '"d" sesi',
    'DH': '"d" ile "z" arası; dil ucu dişlerin arasında, ses titreşir',
    'F': '"f" sesi', 'G': '"g" sesi', 'HH': '"h" sesi, hafif nefes gibi', 'JH': '"c" sesi', 'K': '"k" sesi', 'L': '"l" sesi',
    'M': '"m" sesi', 'N': '"n" sesi', 'NG': 'genizden "ng"; sonda "g" pek duyulmaz', 'P': '"p" sesi',
    'R': 'İngilizce "r": dil ucu damağa değmez, yuvarlanmaz', 'S': '"s" sesi', 'SH': '"ş" sesi', 'T': '"t" sesi',
    'TH': '"t" ile "s" arası; dil ucu dişlerin arasında, üflenir', 'V': '"v" sesi',
    'W': 'dudaklar yuvarlanır, kısa bir "u" gibi başlar', 'Y': '"y" sesi', 'Z': '"z" sesi', 'ZH': '"j" sesi',
}


def ses_ipa(fon):
    t, v = (fon[:-1], fon[-1]) if fon[-1].isdigit() else (fon, None)
    if t == 'AH' and v == '0':
        return 'ə'
    if t == 'ER' and v == '0':
        return 'ɚ'
    return IPA[t]


def ses_tr(fon):
    t, v = (fon[:-1], fon[-1]) if fon[-1].isdigit() else (fon, None)
    if t in ('AH', 'ER'):
        return TR[t + ('0' if v == '0' else '1')]
    return TR[t]


def birimler(kelime, fonlar):
    """Harf harf modu verisi: [[harfler, ipa, açıklama, vurgulu(0/1)], ...]; okunmayanlarda ipa ''."""
    h = hizala(kelime, fonlar)
    if h is None:
        return None
    out = []
    for g, fl in h:
        if not fl:
            out.append([g, '', 'okunmaz', 0])
            continue
        ipa = '/' + ''.join(ses_ipa(f) for f in fl) + '/'
        acik = ' + '.join(ses_tr(f) for f in fl)
        vurgu = 1 if any(f.endswith('1') for f in fl) else 0
        out.append([g, ipa, acik, vurgu])
    return out
