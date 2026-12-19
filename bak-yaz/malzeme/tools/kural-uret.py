# "Okuma Kuralları" sayfalarının verisini üretir ve doğrular (yalnızca Amerikan İngilizcesi, CMU sözlüğü).
# Kelimede kurala giren harf(ler) köşeli parantezle yazılır: FA[C]E. O parçanın Türkçe okunuşu "beklenen" olmalı.
# Ses parçaları ve Türkçe okunuş harf-sesi-uret.py ile aynı kuralla yazılır (işaretli parça turuncu).
# Çıktı: ../../js/kurallar.js   Çalıştırma: cd bak-yaz/malzeme && python3 tools/kural-uret.py
# (Sessiz E kuralı ayrı: tools/sessiz-e-uret.py)
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sozluk, harf

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TR = dict(sozluk.TR, OW='ou', TH='th', DH='th', IH='ė', AE='ä')

KURALLAR = {
    'yumusak': {
        'ad': 'Yumuşak C ve G',
        'ozet': 'C ve G, arkalarından <b>E, I veya Y</b> gelirse yumuşar: C <b>"s"</b>, G çoğu zaman <b>"c"</b> okunur. Başka harf gelirse sert kalır: <b>"k"</b> ve <b>"g"</b>.',
        'kutu': [['[C]AT', 'k'], ['[C]ITY', 's']],
        'bolumler': [
            {'bas': 'C + E, I, Y', 'tr': 's', 'alt': 'Yumuşak C: "s" okunur.',
             'k': ['[C]ENT', '[C]ELL', '[C]ITY', 'FA[C]E', 'I[C]E', 'PEN[C]IL'], 'b': 's'},
            {'bas': 'C + A, O, U, ünsüz', 'tr': 'k', 'alt': 'Sert C: "k" okunur.',
             'k': ['[C]AT', '[C]AR', '[C]OLD', '[C]UP', '[C]LAP', '[C]RY'], 'b': 'k'},
            {'bas': 'G + E, I, Y', 'tr': 'c', 'alt': 'Yumuşak G: çoğu zaman "c" okunur.',
             'k': ['[G]EM', '[G]YM', '[G]IANT', 'PA[G]E', 'A[G]E', 'LAR[G]E'], 'b': 'c'},
            {'bas': 'G + A, O, U, ünsüz', 'tr': 'g', 'alt': 'Sert G: "g" okunur.',
             'k': ['[G]O', '[G]AME', '[G]UM', '[G]LAD', '[G]REEN', 'BI[G]'], 'b': 'g'},
        ],
        'istisna': {'bas': 'G + E, I ama "g"', 'alt': 'G, C kadar düzenli değil: bu sık kelimelerde E veya I gelse de sert "g" kalır. Bunları ezberle.',
                    'k': ['[G]ET', '[G]IVE', '[G]IRL', '[G]IFT', 'BE[G]IN', 'TI[G]ER'], 'b': 'g'},
    },
    'rli': {
        'ad': "R'li Ünlüler",
        'ozet': 'Ünlüden sonra <b>R</b> gelirse ünlünün sesi değişir ve R ile birlikte tek ses gibi okunur. Amerikan İngilizcesinde R her zaman net söylenir. <b>ER, IR, UR</b> üçü de aynı sesi verir: <b>"ır"</b>.',
        'kutu': [['C[A]T', 'ä'], ['C[AR]', 'ar']],
        'bolumler': [
            {'bas': 'AR', 'tr': 'ar', 'alt': '"ar" okunur.', 'k': ['C[AR]', 'F[AR]M', 'ST[AR]', 'P[AR]K', 'H[AR]D', 'ST[AR]T'], 'b': 'ar'},
            {'bas': 'OR', 'tr': 'or', 'alt': '"or" okunur.', 'k': ['F[OR]', 'C[OR]N', 'SH[OR]T', 'H[OR]SE', 'ST[OR]M', 'SP[OR]T'], 'b': 'or'},
            {'bas': 'ER · IR · UR', 'tr': 'ır', 'alt': 'Üç farklı yazılış, tek ses: "ır".',
             'k': ['H[ER]', 'T[ER]M', 'B[IR]D', 'G[IR]L', 'SH[IR]T', 'F[IR]ST', 'T[UR]N', 'H[UR]T', 'N[UR]SE', 'CH[UR]CH'], 'b': 'ır'},
            {'bas': 'Kelime sonunda -ER, -OR, -AR', 'tr': 'ır', 'alt': 'Vurgusuz sonda üçü de "ır" okunur.',
             'k': ['TEACH[ER]', 'SIST[ER]', 'DOCT[OR]', 'COL[OR]', 'DOLL[AR]', 'SUG[AR]'], 'b': 'ır'},
        ],
        'istisna': {'bas': 'W + OR, W + AR', 'alt': 'W, R\'li ünlüyü değiştirir: WOR "uır", WAR "uor" okunur. Bunları ezberle.',
                    'k': ['W[OR]K=ır', 'W[OR]D=ır', 'W[OR]LD=ır', 'W[AR]=or', 'W[AR]M=or', 'W[AR]N=or'], 'b': ''},
    },
    'y': {
        'ad': "Y'nin Sesleri",
        'ozet': 'Y bazen ünsüz, bazen ünlü gibi davranır. Okunuşu <b>kelimedeki yerine</b> bağlıdır: başta <b>"y"</b>, kısa kelimenin sonunda <b>"ay"</b>, uzun kelimenin sonunda <b>"i"</b>.',
        'kutu': [['M[Y]', 'ay'], ['BAB[Y]', 'i']],
        'bolumler': [
            {'bas': 'Kelimenin başında', 'tr': 'y', 'alt': 'Ünsüzdür, Türkçedeki gibi "y".', 'k': ['[Y]ES', '[Y]ELLOW', '[Y]EAR', '[Y]ARD', '[Y]OUNG', '[Y]ET'], 'b': 'y'},
            {'bas': 'Tek heceli kelimenin sonunda', 'tr': 'ay', 'alt': 'I harfinin adı gibi okunur: "ay".', 'k': ['M[Y]', 'B[Y]', 'FL[Y]', 'CR[Y]', 'SK[Y]', 'WH[Y]'], 'b': 'ay'},
            {'bas': 'Uzun kelimenin sonunda', 'tr': 'i', 'alt': 'İki ve daha çok heceli kelimenin sonunda "i".', 'k': ['HAPP[Y]', 'BAB[Y]', 'FUNN[Y]', 'LAD[Y]', 'VER[Y]', 'STOR[Y]'], 'b': 'i'},
            {'bas': 'Kelimenin ortasında', 'tr': 'ė / ay', 'alt': 'Kısa I gibi "ė"; sonda sessiz E varsa "ay" (Sessiz E kuralı).', 'k': ['G[Y]M=ė', 'M[Y]TH=ė', 'S[Y]STEM=ė', 'T[Y]PE=ay', 'ST[Y]LE=ay', 'B[Y]TE=ay'], 'b': ''},
            {'bas': 'Ünlüden sonra: AY, EY, OY', 'tr': 'ey / oy', 'alt': 'Önündeki ünlüyle birlikte tek ses verir (2 harfli heceler).', 'k': ['D[AY]=ey', 'PL[AY]=ey', 'TH[EY]=ey', 'K[EY]=i', 'B[OY]=oy', 'T[OY]=oy'], 'b': ''},
        ],
    },
    'ed-s': {
        'ad': '-ED ve -S Sonları',
        'ozet': 'Geçmiş zaman <b>-ED</b> ve çoğul/fiil <b>-S</b> eki üç farklı okunur. Hangisi olduğuna <b>ekten önceki ses</b> karar verir. Sert sesler: <b>p, k, s, ş, ç, f</b> (ses tellerin titremez).',
        'kutu': [['WALK[ED]', 't'], ['PLAY[ED]', 'd']],
        'bolumler': [
            {'bas': '-ED · sert sesten sonra', 'tr': 't', 'alt': 'p, k, s, ş, ç, f sesinden sonra "t".', 'k': ['WALK[ED]', 'JUMP[ED]', 'HELP[ED]', 'LOOK[ED]', 'WASH[ED]', 'MISS[ED]'], 'b': 't'},
            {'bas': '-ED · diğer seslerden sonra', 'tr': 'd', 'alt': 'Ünlüden ve yumuşak ünsüzden sonra "d".', 'k': ['PLAY[ED]', 'OPEN[ED]', 'CALL[ED]', 'LIV[ED]', 'CLEAN[ED]', 'SMIL[ED]'], 'b': 'd'},
            {'bas': '-ED · T veya D sesinden sonra', 'tr': 'ıd', 'alt': 'Ayrı bir hece olur: "ıd".', 'k': ['HAT[ED]', 'MELT[ED]', 'NEED[ED]', 'END[ED]', 'ADD[ED]', 'LAND[ED]'], 'b': 'ıd'},
            {'bas': '-S · sert sesten sonra', 'tr': 's', 'alt': 'p, k, t, f sesinden sonra "s".', 'k': ['CAT[S]', 'BOOK[S]', 'CUP[S]', 'HAT[S]', 'MAP[S]', 'WALK[S]'], 'b': 's'},
            {'bas': '-S · diğer seslerden sonra', 'tr': 'z', 'alt': 'Ünlüden ve yumuşak ünsüzden sonra "z".', 'k': ['DOG[S]', 'BED[S]', 'CAR[S]', 'BOY[S]', 'EGG[S]', 'PEN[S]'], 'b': 'z'},
            {'bas': '-ES · s, z, ş, ç, c sesinden sonra', 'tr': 'ız', 'alt': 'Ayrı bir hece olur: "ız".', 'k': ['CLASS[ES]', 'BOX[ES]', 'WATCH[ES]', 'DISH[ES]', 'PAG[ES]', 'SIZ[ES]'], 'b': 'ız'},
        ],
    },
    'vurgusuz': {
        'ad': 'Vurgusuz Ünlü',
        'ozet': 'Çok heceli kelimede bir hece <b>vurgulu</b> (güçlü), diğerleri vurgusuz söylenir. Vurgusuz hecedeki ünlü, <b>hangi harf yazılırsa yazılsın</b> çoğu zaman kısa ve belirsiz bir <b>"ı"</b> olur. İngilizcenin en sık sesi budur.',
        'kutu': [['[A]BOUT', 'ı'], ['LEM[O]N', 'ı']],
        'bolumler': [
            {'bas': 'Vurgusuz A', 'tr': '"ı"', 'alt': 'Türkçedeki ı gibi, kısa.', 'k': ['[A]BOUT', '[A]GO', '[A]WAY', 'SOF[A]', 'PAND[A]', 'ZEBR[A]'], 'b': 'ı'},
            {'bas': 'Vurgusuz E', 'tr': '"ı"', 'alt': 'Türkçedeki ı gibi, kısa.', 'k': ['OP[E]N', 'TAK[E]N', 'SEV[E]N', 'PROBL[E]M', 'MOM[E]NT', 'HAPP[E]N'], 'b': 'ı'},
            {'bas': 'Vurgusuz I', 'tr': '"ı"', 'alt': 'Türkçedeki ı gibi, kısa.', 'k': ['PENC[I]L', 'POSS[I]BLE', 'RAP[I]D', 'FAM[I]LY', 'CAP[I]TAL', 'PUP[I]L'], 'b': 'ı'},
            {'bas': 'Vurgusuz O', 'tr': '"ı"', 'alt': 'Türkçedeki ı gibi, kısa.', 'k': ['LEM[O]N', 'MEL[O]N', 'SEC[O]ND', 'PIL[O]T', 'CARR[O]T', 'BAC[O]N'], 'b': 'ı'},
            {'bas': 'Vurgusuz U', 'tr': '"ı"', 'alt': 'Türkçedeki ı gibi, kısa.', 'k': ['MIN[U]S', 'CIRC[U]S', 'FOC[U]S', 'BON[U]S', 'VIR[U]S', 'CACT[U]S'], 'b': 'ı'},
        ],
    },
    't': {
        'ad': "Amerikan T'si",
        'ozet': 'Amerikan İngilizcesinde T her zaman "t" okunmaz. <b>İki ünlü arasında</b> (vurgusuz hecede) dilin hızlıca dokunduğu yumuşak bir <b>"d"</b> olur; <b>NT</b> içinde çoğu zaman <b>hiç okunmaz</b>. Sözlük bu farkı yazmaz, ama günlük konuşmada hep böyle duyulur.',
        'kutu': [['[T]EN', 't'], ['WA[T]ER', 't>d']],
        'bolumler': [
            {'bas': 'İki ünlü arasında', 'tr': 'd', 'alt': 'Yumuşak, hızlı bir "d".', 'k': ['WA[T]ER', 'BU[TT]ER', 'CI[T]Y', 'PRE[TT]Y', 'LE[TT]ER', 'BE[TT]ER'], 'b': 't>d'},
            {'bas': 'R ile ünlü arasında', 'tr': 'd', 'alt': 'R\'den sonra da yumuşar.', 'k': ['PAR[T]Y', 'AR[T]IST', 'FOR[T]Y', 'DIR[T]Y', 'SHOR[T]ER', 'REPOR[T]ER'], 'b': 't>d'},
            {'bas': 'NT içinde', 'tr': '–', 'alt': 'N\'den sonra T çoğu zaman okunmaz.', 'k': ['CEN[T]ER', 'WIN[T]ER', 'TWEN[T]Y', 'PLEN[T]Y', 'PAIN[T]ER', 'HUN[T]ER'], 'b': 't>'},
            {'bas': 'Başta ve vurgulu hecede', 'tr': 't', 'alt': 'Burada T net bir "t" okunur.', 'k': ['[T]EN', '[T]ABLE', '[T]OP', 'A[TT]ACK', 'RE[T]URN', 'HO[T]EL'], 'b': 't'},
        ],
    },
}


def cozumle(isaretli, beklenen):
    """beklenen 'x>y': sözlükteki okunuş x olmalı, sayfada y gösterilir (Amerikan T'si: sözlük flap T yazmaz)."""
    if '=' in isaretli:
        isaretli, beklenen = isaretli.split('=')
    if '>' in beklenen:
        x, y = beklenen.split('>')
        w, tr, p, ok, bul = cozumle(isaretli, x)
        for parca in p:
            if parca[2]:
                tire = '-' if parca[1].startswith('-') else ''
                parca[1] = tire + y  # okunmazsa yalnız hece ayırıcı kalır
        return w, ''.join(q[1] for q in p), p, ok, bul
    a = isaretli.index('['); b = isaretli.index(']')
    w = isaretli.replace('[', '').replace(']', '')
    bas, son = a, b - 1
    fon = sozluk.telaffuz(w)[0]
    trs = []
    for hi, hece in enumerate(sozluk.hecele(fon)):
        for j, (f, v) in enumerate(hece):
            t = ('a' if v == 1 else 'ı') if f == 'AH' else 'ır' if f == 'ER' else \
                'y' if f == 'Y' and j + 1 < len(hece) and hece[j + 1][0] == 'UW' else TR[f]
            trs.append(('-' if hi and j == 0 else '') + t)
    h = harf.hizala(w, fon)
    if not h:
        return w, ''.join(trs), [], False, 'hizalanamadı'
    out, konum, fi = [], 0, 0
    for g, fl in h:
        t = ''.join(trs[fi:fi + len(fl)])
        isaret = 1 if konum >= bas and konum + len(g) <= son else 0
        if isaret and out and out[-1][2]:
            out[-1][0] += g; out[-1][1] += t
        else:
            out.append([g, t, isaret])
        fi += len(fl); konum += len(g)
    im = [x for x in out if x[2]]
    bulundu = im[0][1].lstrip('-') if len(im) == 1 and im[0][0] == w[bas:son] else None
    tr = ''.join(trs)
    return w, tr, out, bulundu == beklenen, bulundu


veri, hata = {}, 0
for kid, k in KURALLAR.items():
    def liste(kelimeler, beklenen):
        global hata
        out = []
        for x in kelimeler:
            w, tr, p, ok, bul = cozumle(x, beklenen)
            print(kid, w, tr, 'TAMAM' if ok else f'HATA ({bul} ≠ {beklenen})')
            hata += 0 if ok else 1
            out.append([w, tr, p])
        return out
    v = {'ad': k['ad'], 'ozet': k['ozet'],
         'kutu': [[*cozumle(x, b)[:3]] for x, b in k['kutu']],
         'bolumler': [{'bas': b['bas'], 'tr': b['tr'], 'alt': b['alt'], 'k': liste(b['k'], b['b'])} for b in k['bolumler']]}
    if k.get('istisna'):
        i = k['istisna']
        v['istisna'] = {'bas': i['bas'], 'alt': i['alt'], 'k': liste(i['k'], i['b'])}
    veri[kid] = v
if hata:
    sys.exit(f'{hata} hata')
with open(os.path.join(os.path.dirname(KOK), 'js', 'kurallar.js'), 'w', encoding='utf-8') as f:
    f.write('// tools/kural-uret.py tarafından üretildi (bak-yaz/malzeme/tools). Elle değiştirme.\n')
    f.write('// { kural: { ad, ozet (HTML), kutu: [[kelime, okunuş, parçalar] x2], bolumler: [{ bas, tr, alt, k: [[kelime, okunuş, parçalar]] }], istisna? } }\n')
    f.write('// parçalar: [[harfler, Türkçe okunuş, kurala giren 1/0]]\n')
    f.write('window.KURALLAR = ' + json.dumps(veri, ensure_ascii=False) + ';\n')
print('yazıldı')
