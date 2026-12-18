# "Harflerin Sesleri" sayfasının verisini üretir ve doğrular (yalnızca Amerikan İngilizcesi).
# Her harfin kelime içindeki sesleri js/alfabe.js'ten (malzeme) gelir. Her ses için en fazla 6 örnek kelime seçilir:
# önce alfabe verisindeki örnekler, sonra İngilizcede en sık kullanılan kısa kelimeler (wordfreq + Webster 1934 sözlüğü).
# Her kelimede harf TEK BAŞINA (başka harfle birleşmeden) o sesi vermeli: CMU sözlüğü + harf-ses hizalamasıyla kontrol edilir.
# Türkçe okunuşlar 2 harfli heceler sayfasıyla aynı kuralla yazılır (bir ses her yerde aynı harf: /æ/ ä, /ɪ/ ė, /oʊ/ ou…).
# Çıktı: ../../js/harfsesleri.js   Çalıştırma: cd bak-yaz/malzeme && python3 tools/harf-sesi-uret.py
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sozluk, harf

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALFABE = json.loads(open(os.path.join(KOK, 'js', 'alfabe.js'), encoding='utf-8').read().split('window.ALFABE = ', 1)[1].strip().rstrip(';'))

TR = dict(sozluk.TR, OW='ou', TH='th', DH='th', IH='ė', AE='ä')


def kelime_tr(fon, isaretli):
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
            if i in isaretli:
                if bas is None:
                    bas = len(yazi)
                son = len(yazi) + len(t)
            yazi += t
            i += 1
    return yazi, bas, son


ENGEL = set('''FUCK SHIT DAMN HELL BITCH ASS SEX SEXY KILL GUN DRUG MURDER DEATH DEAD DIE NAZI GAY PORN BOMB HEROIN UGH GONNA WANNA
GOTTA YEAH OK HAHA LOL TV JOE BOB TED KEN JIM TOM SAM BEN DAN MAX JACK OH AH GRAHAM EH KHAN SINGH BLAH'''.split())
_ADAY = None


def adaylar():
    global _ADAY
    if _ADAY is None:
        from wordfreq import top_n_list
        from english_words import get_english_words_set
        web2 = {w for w in get_english_words_set(['web2'], lower=False) if w.islower()}
        _ADAY = [w.upper() for w in top_n_list('en', 30000) if w.isalpha() and 2 <= len(w) <= 7 and w in web2 and w.upper() not in ENGEL]
    return _ADAY


def ornek(w, L, ipa):
    """Harf L'nin kelimedeki ilk tek-harfli geçişi beklenen sesi veriyorsa [kelime, yeri, Türkçe, tr başı, tr uzunluğu]."""
    try:
        fon = sozluk.telaffuz(w)[0]
        h = harf.hizala(w, fon)
    except Exception:
        return None
    if not h:
        return None
    konum = fi = 0
    for g, fl in h:
        tek = g == L or (L == 'Q' and g == 'QU')
        if L in g and not tek:
            return None  # harf bu kelimede bir birleşimin parçası (ilk geçiş): uygun örnek değil
        if tek:
            ses = ''.join(harf.ses_ipa(f) for f in fl)
            if (ipa == 'okunmaz' and fl) or (ipa != 'okunmaz' and ses != ipa):
                return None
            try:
                wtr, bas, son = kelime_tr(fon, set(range(fi, fi + len(fl))))
            except KeyError:
                return None
            if ipa == 'okunmaz':
                return [w, konum, wtr, -1, 0]
            return [w, konum, wtr, bas, son - bas]
        fi += len(fl)
        konum += len(g)
    return None


def parcalar(w, k, wtr):
    """Kelimeyi ses parçalarına böler: [[harfler, Türkçe okunuş, örnek harf mi 1/0], ...]; okunmayanın okunuşu ''."""
    fon = sozluk.telaffuz(w)[0]
    trs = []
    for hi, hece in enumerate(sozluk.hecele(fon)):
        for j, (f, v) in enumerate(hece):
            t = ('a' if v == 1 else 'ı') if f == 'AH' else 'ır' if f == 'ER' else \
                'y' if f == 'Y' and j + 1 < len(hece) and hece[j + 1][0] == 'UW' else TR[f]
            trs.append(('-' if hi and j == 0 else '') + t)
    out, konum, fi = [], 0, 0
    for g, fl in harf.hizala(w, fon):
        out.append([g, ''.join(trs[fi:fi + len(fl)]), 1 if konum == k else 0])
        fi += len(fl); konum += len(g)
    assert ''.join(x[1] for x in out) == wtr and ''.join(x[0] for x in out) == w, (w, out, wtr)
    return out


out = []
hata = 0
for L in sorted(ALFABE['harfler']):
    h = ALFABE['harfler'][L]
    sesler = []
    for s in h['sesler']:
        ipa = s['ipa'].strip('/')
        liste = []
        for w in [o['w'] for o in s['ornekler']] + adaylar():
            if len(liste) >= 6:
                break
            if L not in w or any(w == o[0] or (min(len(w), len(o[0])) >= 4 and (w.startswith(o[0]) or o[0].startswith(w))) or w in (o[0] + 'S', o[0] + 'ES') for o in liste):
                continue
            o = ornek(w, L, ipa)
            if o:
                liste.append(o)
        if not liste:
            print('HATA', L, ipa, 'örnek bulunamadı'); hata += 1; continue
        trler = {o[2][o[3]:o[3] + o[4]].replace('-', '') for o in liste if o[3] >= 0}  # EXCEPT: ek-sept
        if ipa != 'okunmaz' and len(trler) != 1:
            print('HATA', L, ipa, 'Türkçe okunuşlar farklı:', trler); hata += 1
        tr = trler.pop() if trler else ''
        liste = [o + [parcalar(o[0], o[1], o[2])] for o in liste]
        sesler.append({'ipa': '/' + ipa + '/' if ipa != 'okunmaz' else '', 'tr': tr, 'etiket': s['etiket'], 'acik': s['tr'], 'ornek': liste})
        print(L, ipa, tr, ' '.join(o[0] for o in liste))
    out.append({'L': L, 'ad': h['ad_tr'], 'not': h['not'], 'sesler': sesler})

if hata:
    sys.exit('Doğrulanamayan ses var; dosya yazılmadı.')
yol = os.path.join(KOK, '..', 'js', 'harfsesleri.js')
with open(yol, 'w', encoding='utf-8') as f:
    f.write('// tools/harf-sesi-uret.py tarafından üretildi (bak-yaz/malzeme/tools). Elle değiştirme.\n')
    f.write('// [{ L: harf, ad: harfin adının Türkçe okunuşu, not, sesler: [{ ipa, tr: Türkçe yaklaşık, etiket, acik: nasıl çıkarılır,\n')
    f.write('//   ornek: [[kelime, harfin yeri, Türkçe okunuş, sesin okunuştaki yeri (-1 okunmaz), uzunluğu,\n//     ses parçaları [[harfler, Türkçe okunuş, örnek harf mi]]]] }] }]\n')
    f.write('window.HARF_SESLERI = ' + json.dumps(out, ensure_ascii=False) + ';\n')
print('yazıldı:', sum(len(x['sesler']) for x in out), 'ses')
