# Bak & Yaz heceleme açıklamalarını üretir.
# Girdi: js/kelimeler.js (okunuşlar) + tools/heceler.txt (İngilizce heceler, | ile)
#        + tools/hece-elle.txt (kurala uymayan heceler için elle yazılmış açıklamalar)
# Çıktı: js/heceler.js
# Çalıştır: python3 tools/hece-uret.py   (gerekli: pip install cmudict)
import json, re, os

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TR_SESLI = 'aeıioöuü'
EN_SESLI = 'AEIOU'

# ---- Kelimeleri oku ----
js = open(os.path.join(KOK, 'js/kelimeler.js'), encoding='utf-8').read()
kelimeler = re.findall(r'\["([A-Z]+)", "([^"]*)", "([^"]*)"\]', js)
heceler = {}
for satir in open(os.path.join(KOK, 'tools/heceler.txt'), encoding='utf-8').read().split('\n'):
    if satir.strip():
        heceler[satir.replace('|', '')] = satir.split('|')

# Elle yazılmış açıklamalar: KELIME#hece_no|not1;not2   (hece_no 1'den başlar)
elle = {}
yol = os.path.join(KOK, 'tools/hece-elle.txt')
if os.path.exists(yol):
    for satir in open(yol, encoding='utf-8').read().split('\n'):
        if satir.strip() and not satir.startswith('#'):
            anahtar, isaret, notlar = satir.split('|', 2)
            elle[anahtar.strip()] = (isaret.strip(), [n.strip() for n in notlar.split('||') if n.strip()])


def tr_cekirdek(t):
    """Türkçe okunuştaki sesli harf çekirdeği: 'keyt' -> 'ey', 'maun' -> 'au', 'byu' -> 'yu'."""
    m = re.search(r'y?[' + TR_SESLI + r']+y?', t)
    return m.group(0) if m else ''


def aciklama(en, tr, son_hece, ilk_hece):
    """Bir İngilizce hece ile Türkçe okunuşu için (parçalar, notlar) döndürür.
    parçalar: [[metin, tip]]  tip: 'n' normal, 'g' birlikte tek ses, 's' okunmaz"""
    E = en
    notlar = []
    parcalar = []
    i = 0
    cek = tr_cekirdek(tr)
    # W, WH ve QU'nun verdiği "u" sesi sesli çekirdeğe sayılmaz
    if len(cek) > 1 and cek[0] == 'u' and (E.startswith(('W', 'WH')) or 'QU' in E or 'GU' in E):
        cek = cek[1:]
    sesli_kullanildi = False

    def ekle(metin, tip):
        if parcalar and parcalar[-1][1] == tip == 'n':
            parcalar[-1][0] += metin
        else:
            parcalar.append([metin, tip])

    while i < len(E):
        kalan = E[i:]
        sonraki = E[i + 1] if i + 1 < len(E) else ''

        # --- Uzun kalıplar ---
        if kalan.startswith(('TION', 'SION', 'SSION', 'SSIO', 'TIO', 'SIO', 'TIOUS', 'CIOUS', 'TIAL', 'SIAL', 'CIAL')):
            for k in ('TIOUS', 'CIOUS', 'SSION', 'TION', 'SION', 'SSIO', 'TIAL', 'SIAL', 'CIAL', 'TIO', 'SIO'):
                if kalan.startswith(k):
                    break
            ses = 'j' if 'j' in tr else ('ç' if 'ç' in tr else 'ş')
            okunus = {'TIOUS': 'şıs', 'CIOUS': 'şıs', 'TIAL': 'şıl', 'SIAL': 'şıl', 'CIAL': 'şıl'}.get(k, ses + 'ın' if k.endswith('N') else ses + 'ı')
            if k in ('TION', 'SION', 'SSION'):
                notlar.append(f'{k} birlikte "{okunus}" okunur. İngilizcede çok sık görülen bir ektir.')
            elif k in ('TIOUS', 'CIOUS'):
                notlar.append(f'{k} birlikte "şıs" okunur.')
            elif k in ('TIAL', 'SIAL', 'CIAL'):
                notlar.append(f'{k} birlikte "şıl" okunur.')
            else:
                notlar.append(f'{k} birlikte "{ses}ı" sesi verir.')
            ekle(k, 'g'); i += len(k); sesli_kullanildi = True; continue
        if kalan.startswith('TURE'):
            notlar.append('TURE birlikte "çır" okunur.')
            ekle('TURE', 'g'); i += 4; sesli_kullanildi = True; continue
        if kalan.startswith('OUS') and len(kalan) == 3:
            notlar.append('OUS eki "ıs" okunur.')
            ekle('OUS', 'g'); i += 3; sesli_kullanildi = True; continue
        if kalan.startswith('IGH'):
            notlar.append('IGH birlikte "ay" okunur; GH okunmaz.')
            ekle('I', 'n'); ekle('GH', 's'); i += 3; sesli_kullanildi = True; continue
        if kalan.startswith('EIGH'):
            notlar.append('EIGH birlikte "ey" okunur; GH okunmaz.')
            ekle('EI', 'g'); ekle('GH', 's'); i += 4; sesli_kullanildi = True; continue
        if kalan.startswith('TCH'):
            notlar.append('TCH birlikte "ç" okunur; T okunmaz.')
            ekle('T', 's'); ekle('CH', 'g'); i += 3; continue
        if kalan.startswith('DGE'):
            notlar.append('DGE birlikte "c" okunur; D ve sondaki E okunmaz.')
            ekle('D', 's'); ekle('G', 'n'); ekle('E', 's'); i += 3; continue
        if kalan.startswith('QU'):
            notlar.append('QU birlikte "ku" gibi okunur.')
            ekle('QU', 'g'); i += 2; continue
        if kalan in ('BLE', 'TLE', 'CLE', 'PLE', 'GLE', 'DLE', 'KLE'):
            if kalan == 'TLE' and i > 0 and E[i - 1] == 'S':
                notlar.append('STLE içindeki T okunmaz; LE sonda "ıl" okunur.')
                ekle('T', 's'); ekle('LE', 'g'); i += 3; continue
            notlar.append(f'Sondaki {kalan} "{tr}" okunur: L\'den önce kısa bir "ı" sesi duyulur, E okunmaz.')
            ekle(kalan[0], 'n'); ekle('LE', 'g'); i += 3; sesli_kullanildi = True; continue

        # --- İki harfli ünsüzler ---
        iki = kalan[:2]
        if iki == 'CH':
            if 'k' in tr and 'ç' not in tr:
                notlar.append('CH burada "k" okunur (Yunanca kökenli kelimelerde böyle).')
            else:
                notlar.append('CH birlikte "ç" okunur.')
            ekle('CH', 'g'); i += 2; continue
        if iki == 'SH':
            notlar.append('SH birlikte "ş" okunur.'); ekle('SH', 'g'); i += 2; continue
        if iki == 'PH':
            notlar.append('PH birlikte "f" okunur.'); ekle('PH', 'g'); i += 2; continue
        if iki == 'TH':
            s = 'd' if 'd' in tr else 't'
            notlar.append(f'TH birlikte "{s}" sesine yakın okunur (dil dişlerin arasında).'); ekle('TH', 'g'); i += 2; continue
        if iki == 'WH':
            notlar.append('WH birlikte "u" gibi okunur; H duyulmaz.'); ekle('WH', 'g'); i += 2; continue
        if iki == 'CK':
            notlar.append('CK birlikte tek "k" okunur.'); ekle('CK', 'g'); i += 2; continue
        if iki == 'KN':
            notlar.append('KN ile başlayınca K okunmaz, sadece "n" duyulur.'); ekle('K', 's'); ekle('N', 'n'); i += 2; continue
        if iki == 'WR':
            notlar.append('WR ile başlayınca W okunmaz.'); ekle('W', 's'); ekle('R', 'n'); i += 2; continue
        if iki == 'PS' and i == 0 and ilk_hece:
            notlar.append('PS ile başlayınca P okunmaz, "s" ile başlar.'); ekle('P', 's'); ekle('S', 'n'); i += 2; continue
        if iki == 'GN' and (i + 2 == len(E) or E[i + 2] not in EN_SESLI):
            notlar.append('GN içindeki G okunmaz, sadece "n" duyulur.'); ekle('G', 's'); ekle('N', 'n'); i += 2; continue
        if iki == 'GH':
            if 'f' in tr:
                notlar.append('GH burada "f" okunur.'); ekle('GH', 'g')
            else:
                notlar.append('GH okunmaz.'); ekle('GH', 's')
            i += 2; continue
        if iki == 'NG' and 'ng' in tr:
            notlar.append('NG birlikte genizden "ng" okunur.'); ekle('NG', 'g'); i += 2; continue
        if len(iki) == 2 and iki[0] == iki[1] and iki[0] not in EN_SESLI:
            if iki == 'CC' and 'ks' in tr:
                notlar.append('CC burada "ks" okunur.'); ekle('CC', 'g')
            else:
                notlar.append(f'Çift {iki[0]} tek {iki[0]} gibi okunur.'); ekle(iki, 'g')
            i += 2; continue

        # --- Sesli harf grupları ---
        ses = re.match(r'[AEIOUY]+(?:W(?![AEIOUY]))?', kalan)
        if ses and not (kalan[0] == 'Y' and i == 0 and len(E) > 1 and E[1] in EN_SESLI):
            grup = ses.group(0)
            # Kelime sonundaki sessiz E
            if grup == 'E' and i == len(E) - 1 and i > 0 and sesli_kullanildi:
                notlar.append('Sondaki E okunmaz.')
                ekle('E', 's'); i += 1; continue
            if grup.endswith('E') and len(grup) > 1 and i + len(grup) == len(E) and grup not in ('EE', 'IE', 'UE', 'OE'):
                grup = grup[:-1]
            hedef = cek or '?'
            if len(grup) > 1:
                if grup.lower() == hedef:
                    notlar.append(f'{grup} harfleri ayrı ayrı okunur: "{hedef}".')
                    ekle(grup, 'n')
                else:
                    notlar.append(f'{grup} birlikte tek ses verir: "{hedef}".')
                    ekle(grup, 'g')
            else:
                k = grup
                if k in 'EIUO' and hedef == 'ö' and E[i + 1:i + 2] == 'R':
                    notlar.append(f'{k}R birlikte "ör" gibi okunur.')
                elif k == 'Y':
                    notlar.append(f'Y burada sesli harf gibi "{hedef}" okunur.')
                elif k.lower() == hedef or (k == 'I' and hedef == 'i'):
                    pass  # beklenen ses, not gerekmez
                elif hedef == 'ı':
                    notlar.append(f'{k} vurgusuz hecede zayıf bir "ı" gibi okunur.')
                elif hedef in ('ay', 'ey', 'yu', 'ou', 'au', 'oy') or (len(hedef) == 2):
                    notlar.append(f'{k} burada adı gibi okunur: "{hedef}".')
                else:
                    notlar.append(f'{k} burada "{hedef}" gibi okunur.')
                ekle(k, 'n')
            i += len(grup); sesli_kullanildi = True
            continue

        # --- Tek ünsüzler ---
        h = E[i]
        if h == 'C' and sonraki == 'I' and 'ş' in tr:
            notlar.append('CI burada "şi" okunur.')
        elif h == 'C':
            if sonraki in ('E', 'I', 'Y') and 's' in tr:
                notlar.append('C, E/I/Y harfinden önce "s" okunur.')
            elif 'k' in tr:
                pass
        elif h == 'G' and sonraki in ('E', 'I', 'Y') and 'c' in tr:
            notlar.append('G, E/I/Y harfinden önce burada "c" okunur.')
        elif h == 'T' and tr.startswith('ç') and i == 0:
            notlar.append('T burada "ç" gibi okunur (TU → "çu/çı").')
        elif h == 'D' and tr.startswith('c') and i == 0:
            notlar.append('D burada "c" gibi okunur (DU → "cu").')
        elif h == 'S' and 'j' in tr:
            notlar.append('S burada "j" gibi okunur.')
        elif h == 'C' and sonraki == 'I' and 'ş' in tr:
            notlar.append('CI burada "şi" okunur.')
        elif h == 'J':
            notlar.append('J, İngilizcede "c" okunur.')
        elif h == 'W':
            notlar.append('W, "u" sesine benzer okunur.')
        elif h == 'X':
            notlar.append('X iki ses verir: "' + ('gz' if 'g' in tr else 'ks') + '".')
        elif h == 'Y' and i == 0:
            pass
        elif h == 'S' and 'z' in tr and 's' not in tr:
            notlar.append('S burada "z" gibi okunur.')
        elif h == 'U':
            pass
        ekle(h, 'n')
        i += 1

    # Tekrar eden notları temizle
    tekil = []
    for n in notlar:
        if n not in tekil:
            tekil.append(n)
    if not tekil:
        tekil = ['Harfler yazıldığı gibi okunur.']
    return parcalar, tekil


import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sozluk

# Bölümleri oku
bloklar = re.findall(r'  \[\n(.*?)\n  \],', js, re.S)
bolumler = [re.findall(r'\["([A-Z]+)", "([^"]*)", "([^"]*)"\]', b) for b in bloklar]
assert len(bolumler) == 30 and all(len(b) == 8 for b in bolumler)

import harf, analiz as AN

# Elle yazılmış düzensiz okuma notları: KELIME|not
DUZENSIZ_ELLE = {}
for satir in open(os.path.join(KOK, 'tools/duzensiz-elle.txt'), encoding='utf-8').read().split('\n'):
    if satir.strip() and not satir.startswith('#'):
        w_, n_ = satir.split('|', 1)
        DUZENSIZ_ELLE.setdefault(w_.strip(), []).append(n_.strip())

# Deneme kelimeleri (oyunda yok; ?ders=KELIME ile açılır)
deneme = []
for satir in open(os.path.join(KOK, 'tools/deneme.txt'), encoding='utf-8').read().split('\n'):
    if satir.strip() and not satir.startswith('#'):
        w, a, sp = satir.split('|')
        heceler[w] = sp.split('+')
        deneme.append((w, a, ''))

cikti = {}
yeni_okunus = {}
for kelime, anlam, _ in kelimeler + deneme:
    en_list = heceler[kelime]
    sz = sozluk.analiz(kelime)
    tr_list = sz['tr']
    assert len(en_list) == len(tr_list), (kelime, en_list, tr_list)
    satirlar = []
    zorluk = len(en_list)
    for n, (en, tr) in enumerate(zip(en_list, tr_list)):
        parca, notlar = aciklama(en, tr, n == len(en_list) - 1, n == 0)
        anahtar = f'{kelime}#{n + 1}'
        if anahtar in elle:
            isaret, notlar = elle[anahtar]
            if isaret:
                parca = [[m[0] or m[1] or m[2], 'g' if m[0] else 's' if m[1] else 'n']
                         for m in re.findall(r'\[([A-Z]+)\]|\(([A-Z]+)\)|([A-Z]+)', isaret)]
                assert ''.join(x for x, _ in parca) == en, (anahtar, isaret)
        if n == sz['vurgu']:
            notlar = ['Vurgu bu hecede: daha güçlü ve biraz uzun söylenir.'] + notlar
        zorluk += sum(1 for _, t in parca if t == 'g') + 2 * sum(1 for _, t in parca if t == 's')
        satirlar.append([parca, tr, sz['ipa'][n], notlar])
    hf = harf.birimler(kelime, sozluk.telaffuz(kelime)[0])
    assert hf, kelime
    cikti[kelime] = {'ipa': '/' + '.'.join(sz['ipa']) + '/', 'vurgu': sz['vurgu'], 'kaynak': sz['kaynak'],
                     'zorluk': zorluk, 'h': satirlar, 'hf': hf}
    kaliplar, sessiz, duzensiz = AN.analiz(kelime, hf)
    cikti[kelime].update({
        'ipa_uk': AN.uk_ipa(kelime), 'kaynak_uk': 'Britfone' if AN.uk_ipa(kelime) else None,
        'cumle': AN.CUMLE[kelime], 'kaliplar': kaliplar, 'sessiz': sessiz,
        'duzensiz': DUZENSIZ_ELLE.get(kelime, []) + duzensiz,
    })
    if (kelime, anlam, '') in deneme:
        cikti[kelime]['anlam'] = anlam

    yeni_okunus[kelime] = '-'.join(tr_list)

# Zorluk seviyesi 1-5: zorluk puanının sırasına göre beş eşit dilim
sirali = sorted(cikti, key=lambda w: (cikti[w]['zorluk'], len(w)))
for i, w in enumerate(sirali):
    cikti[w]['seviye'] = 1 + i * 5 // len(sirali)

with open(os.path.join(KOK, 'js/heceler.js'), 'w', encoding='utf-8') as f:
    f.write('// tools/hece-uret.py tarafından üretildi; elle düzenleme için tools/hece-elle.txt kullan.\n')
    f.write('// Telaffuz kaynağı: CMU Pronouncing Dictionary (sözlükte olmayanlar için Cambridge Dictionary).\n')
    f.write('// Her kelime: { ipa, vurgu (hece no, 0dan), kaynak, zorluk, h: [[parçalar, Türkçe yaklaşık, IPA, notlar], ...],\n')
    f.write('//   hf: [[harf(ler), IPA, Türkçe yaklaşık açıklama, vurgulu 0/1], ...] (harf harf modu; okunmayanlarda IPA boş),\n')
    f.write('//   ipa_uk: İngiliz IPA (Britfone; sözlükte yoksa null), cumle: {en, tr} örnek cümle, kaliplar: yazım kalıpları,\n')
    f.write('//   sessiz: [[okunmayan harf(ler), konum]], duzensiz: düzensiz okuma notları, seviye: zorluk 1-5,\n')
    f.write('//   anlam: yalnızca oyunda olmayan deneme kelimelerinde }\n')
    f.write('// Parça tipi: n normal, g birlikte tek ses, s okunmaz\n')
    f.write('window.HECELER = ' + json.dumps(cikti, ensure_ascii=False, separators=(',', ':')) + ';\n')

# kelimeler.js: okunuşları sözlükten güncelle, her bölümün içini kolaydan zora sırala
out = ["// Bak & Yaz: 30 bölüm × 8 kelime. Her kelime: [İngilizce, Türkçe anlamı, yaklaşık okunuş (heceler tireyle)]",
       "// 1-4. bölüm: 6, 7, 8, 9 harf. 5-30. bölüm: 10-13 harf karışık. Bölüm içi kolaydan zora sıralı.",
       "// Okunuşlar tools/hece-uret.py ile CMU telaffuz sözlüğünden üretilir.", "window.BOLUMLER = ["]
for i, b in enumerate(bolumler):
    b = sorted(b, key=lambda r: (cikti[r[0]]['zorluk'], len(r[0])))
    out.append(f"  // {i + 1}. bölüm")
    out.append("  [")
    for w, a, _ in b:
        out.append("    " + json.dumps([w, a, yeni_okunus[w]], ensure_ascii=False).replace('","', '", "') + ",")
    out.append("  ],")
out.append("];")
open(os.path.join(KOK, 'js/kelimeler.js'), 'w', encoding='utf-8').write("\n".join(out) + "\n")
print(len(cikti), 'kelime yazıldı')
