# İngilizce ses dosyalarını Google Cloud Text-to-Speech ile üretir: tek tek sesler (/æ/, /k/ ...), bütün kelimeler
# (Amerikan ve İngiliz ayrı ayrı), heceler ve harf grupları (Amerikan, IPA'dan).
# GitHub Actions'ta çalışır (.github/workflows/ingilizce-ses.yml); API anahtarı GOOGLE_TTS_API_KEY sırrından okunur,
# uygulamaya hiçbir anahtar girmez. Çıktı: ses/us, ses/uk, ses/kelime/us, ses/kelime/uk, ses/parca ve js/ses-dosyalari.js
# Elle çalıştırmak için: GOOGLE_TTS_API_KEY=... python3 tools/ses-uret.py
import base64, json, os, sys, urllib.request, urllib.error

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ANAHTAR = os.environ.get('GOOGLE_TTS_API_KEY', '').strip()
if not ANAHTAR:
    sys.exit('GOOGLE_TTS_API_KEY tanımlı değil. GitHub > Settings > Secrets and variables > Actions bölümüne ekleyin.')

SESLER = {
    'us': ('en-US', os.environ.get('SES_US', 'en-US-Neural2-F')),
    'uk': ('en-GB', os.environ.get('SES_UK', 'en-GB-Neural2-A')),
}
liste = json.load(open(os.path.join(KOK, 'tools/ses-listesi.json'), encoding='utf-8'))
URL = 'https://texttospeech.googleapis.com/v1/text:synthesize?key=' + ANAHTAR


def iste(govde):
    req = urllib.request.Request(URL, data=json.dumps(govde).encode(), headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def uret(ipa, dil, ad):
    # Tek bir ses: SSML phoneme etiketiyle IPA'dan okutulur; biraz yavaş ve kısa sessizlikle
    ssml = f'<speak><prosody rate="85%"><phoneme alphabet="ipa" ph="{ipa}">a</phoneme></prosody></speak>'
    govde = {'input': {'ssml': ssml}, 'voice': {'languageCode': dil, 'name': ad},
             'audioConfig': {'audioEncoding': 'MP3', 'sampleRateHertz': 24000}}
    try:
        return iste(govde)
    except urllib.error.HTTPError as e:
        if e.code == 400:  # ses adı bulunamazsa dilin varsayılan sesiyle dene
            govde['voice'] = {'languageCode': dil}
            return iste(govde)
        raise


def js_veri(dosya):
    metin = open(os.path.join(KOK, dosya), encoding='utf-8').read()
    return json.loads(metin.split('window.', 1)[1].split('= ', 1)[1].strip().rstrip(';'))


def kelime_listesi():
    """Uygulamada seslendirilen bütün tek kelimeler: kelime analizi, ders örnekleri ve alfabe örnekleri."""
    w = set(js_veri('js/heceler.js'))  # oyundaki 240 kelime ve deneme kelimeleri burada
    for o in json.dumps(js_veri('js/alfabe.js')).split('"w": "')[1:]:
        w.add(o.split('"', 1)[0])
    for o in json.dumps(js_veri('js/mufredat.js')).split('"w": "')[1:]:
        w.add(o.split('"', 1)[0])
    return sorted(x for x in w if x.isalpha())


def parca_listesi():
    """Hecelerin ve harf gruplarının IPA'ları (Amerikan). Kimlik: vurgu işaretleri atılmış IPA'nın UTF-8 onaltılık kodu."""
    out = {}
    for v in js_veri('js/heceler.js').values():
        for ipa in [h[2] for h in v['h']] + [x[1] for x in v['hf'] if x[1]]:
            temiz = re.sub(r'[/ˈˌ.]', '', ipa)
            if temiz:
                out[temiz.encode('utf-8').hex()] = temiz
    return out


def kelime_uret(w, dil, ad):
    govde = {'input': {'text': w.lower()}, 'voice': {'languageCode': dil, 'name': ad},
             'audioConfig': {'audioEncoding': 'MP3', 'sampleRateHertz': 24000, 'speakingRate': 0.9}}
    try:
        return iste(govde)
    except urllib.error.HTTPError as e:
        if e.code == 400:
            govde['voice'] = {'languageCode': dil}
            return iste(govde)
        raise


def yaz(yol, cevap):
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    with open(yol, 'wb') as f:
        f.write(base64.b64decode(cevap['audioContent']))


import re
# Daha önce üretilmiş dosyalar yeniden üretilmez (kota tasarrufu); ÜRET_HEPSİ=1 ile hepsi yenilenir.
YENILE = os.environ.get('URET_HEPSI') == '1'
var = lambda yol: os.path.exists(yol) and not YENILE

# 1) Tek tek sesler (fonemler): her aksan kendi sesiyle ve kendi IPA'sıyla
for aksan, (dil, ad) in SESLER.items():
    for kimlik, ipa in liste.items():
        yol = os.path.join(KOK, 'ses', aksan, kimlik + '.mp3')
        if not var(yol):
            yaz(yol, uret(ipa[aksan], dil, ad)); print(aksan, kimlik, ipa[aksan])
# 2) Kelimeler: Amerikan ve İngiliz sesleri ayrı ayrı (biri öbürünün yerine kullanılmaz)
for aksan, (dil, ad) in SESLER.items():
    for w in kelime_listesi():
        yol = os.path.join(KOK, 'ses', 'kelime', aksan, w + '.mp3')
        if not var(yol):
            yaz(yol, kelime_uret(w, dil, ad)); print('kelime', aksan, w)
# 3) Heceler ve harf grupları: yalnızca Amerikan (İngiliz hece IPA'sı kaynakta yok)
dil, ad = SESLER['us']
for kimlik, ipa in parca_listesi().items():
    yol = os.path.join(KOK, 'ses', 'parca', kimlik + '.mp3')
    if not var(yol):
        yaz(yol, uret(ipa, dil, ad)); print('parca', ipa)


def mevcut(klasor):
    k = os.path.join(KOK, 'ses', klasor)
    return sorted(f[:-4] for f in os.listdir(k) if f.endswith('.mp3')) if os.path.isdir(k) else []


hazir = {'us': mevcut('us'), 'uk': mevcut('uk'), 'kelime_us': mevcut('kelime/us'), 'kelime_uk': mevcut('kelime/uk'), 'parca': mevcut('parca')}
with open(os.path.join(KOK, 'js/ses-dosyalari.js'), 'w', encoding='utf-8') as f:
    f.write('// .github/workflows/ingilizce-ses.yml tarafından üretildi: hangi ses dosyaları var.\n')
    f.write('// us/uk: tek tek sesler · kelime_us/kelime_uk: kelimeler · parca: hece ve harf grupları (Amerikan).\n')
    f.write('// Google Cloud Text-to-Speech ile üretilmiş yapay sesler (insan kaydı değil). Aksanlar birbirinin yerine kullanılmaz.\n')
    f.write('window.SES_DOSYALARI = ' + json.dumps(hazir) + ';\n')
print('Bitti:', {k: len(v) for k, v in hazir.items()})
