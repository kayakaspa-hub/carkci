# "Sessiz E Kuralı" sayfasının verisini üretir ve doğrular (yalnızca Amerikan İngilizcesi, CMU sözlüğü).
# Her çift: E'siz kelime (kısa ünlü) → sonuna E eklenmiş kelime (ünlü harfin adıyla okunur, E okunmaz).
# Ses parçaları ve Türkçe okunuş harf-sesi-uret.py ile aynı kuralla yazılır.
# Çıktı: ../../js/sessize.js   Çalıştırma: cd bak-yaz/malzeme && python3 tools/sessiz-e-uret.py
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sozluk, harf

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TR = dict(sozluk.TR, OW='ou', TH='th', DH='th', IH='ė', AE='ä')

CIFTLER = {
    'A': ('ey', ['HAT HATE', 'CAP CAPE', 'MAN MANE', 'PLAN PLANE', 'TAP TAPE', 'MAD MADE']),
    'I': ('ay', ['KIT KITE', 'BIT BITE', 'PIN PINE', 'RID RIDE', 'FIN FINE', 'HID HIDE']),
    'O': ('ou', ['HOP HOPE', 'NOT NOTE', 'ROB ROBE', 'COD CODE', 'ROD RODE', 'COP COPE']),
    'U': ('yu', ['CUT CUTE', 'CUB CUBE', 'HUG HUGE', 'US USE', 'TUB TUBE', 'DUD DUDE']),
}
ISTISNA = ['HAVE', 'GIVE', 'LOVE', 'ABOVE', 'COME', 'SOME', 'DONE', 'MOVE']


def cozumle(w, unlu):
    """[[harfler, Türkçe, işaret 1/0]], Türkçe okunuş. İşaretli: kelimedeki son ünlü harf ve sondaki E."""
    fon = sozluk.telaffuz(w)[0]
    trs = []
    for hi, hece in enumerate(sozluk.hecele(fon)):
        for j, (f, v) in enumerate(hece):
            t = ('a' if v == 1 else 'ı') if f == 'AH' else 'ır' if f == 'ER' else \
                'y' if f == 'Y' and j + 1 < len(hece) and hece[j + 1][0] == 'UW' else TR[f]
            trs.append(('-' if hi and j == 0 else '') + t)
    h = harf.hizala(w, fon)
    assert h, w
    yer = w.rfind(unlu, 0, len(w) - 1 if w.endswith('E') else len(w))
    out, konum, fi = [], 0, 0
    for g, fl in h:
        isaret = 1 if (konum == yer and g == unlu) or (konum == len(w) - 1 and g == 'E' and w.endswith('E')) else 0
        out.append([g, ''.join(trs[fi:fi + len(fl)]), isaret])
        fi += len(fl); konum += len(g)
    return out, ''.join(trs)


bolum, hata = [], 0
for U, (beklenen, ciftler) in CIFTLER.items():
    liste = []
    for c in ciftler:
        a, b = c.split()
        pa, ta = cozumle(a, U)
        pb, tb = cozumle(b, U)
        ua = [x for x in pa if x[2]]; ub = [x for x in pb if x[2]]
        ok = len(ua) == 1 and len(ub) == 2 and ub[1][1] == '' and ub[0][1] in (beklenen, beklenen[1:] if U == 'U' else beklenen)
        print(U, a, ta, '→', b, tb, 'TAMAM' if ok else 'HATA', ub)
        if not ok:
            hata += 1
        liste.append([[a, ta, pa], [b, tb, pb]])
    bolum.append({'u': U, 'tr': beklenen, 'cift': liste})
ist = []
for w in ISTISNA:
    U = [ch for ch in w[:-1] if ch in 'AEIOU'][-1]
    p, t = cozumle(w, U)
    print('istisna', w, t)
    ist.append([w, t, p])
if hata:
    sys.exit(f'{hata} hata')
with open(os.path.join(os.path.dirname(KOK), 'js', 'sessize.js'), 'w', encoding='utf-8') as f:
    f.write('// tools/sessiz-e-uret.py tarafından üretildi (bak-yaz/malzeme/tools). Elle değiştirme.\n')
    f.write('// bolum: [{ u: ünlü harf, tr: E eklenince okunuşu, cift: [[E\'siz [kelime, okunuş, parçalar], E\'li [...]]] }]\n')
    f.write('// istisna: [[kelime, okunuş, parçalar]] · parçalar: [[harfler, Türkçe okunuş, işaretli 1/0]]\n')
    f.write('window.SESSIZ_E = ' + json.dumps({'bolum': bolum, 'istisna': ist}, ensure_ascii=False) + ';\n')
print('yazıldı')
