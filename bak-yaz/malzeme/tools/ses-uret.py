# İngilizce Telaffuz: uygulamadaki sesleri Google Cloud Text-to-Speech ile üretir (yalnızca Amerikan İngilizcesi).
# Üretilenler: 26 harfin adı (ses/harf/A.mp3 ...), uygulamada geçen bütün kelimeler (ses/kelime/cat.mp3 ...)
# ve kitaplardaki her cümle (ses/cumle/<kimlik>-<özet>.mp3).
# Kelimeler js/ikililer.js, js/harfsesleri.js, js/sessize.js ve js/kurallar.js'ten okunur. Çıktı listesi: js/ses-dosyalari.js
# GitHub Actions'ta çalışır (.github/workflows/ingilizce-ses.yml); anahtar GOOGLE_TTS_API_KEY sırrından okunur,
# uygulamaya hiçbir anahtar girmez. Elle: GOOGLE_TTS_API_KEY=... python3 malzeme/tools/ses-uret.py
import base64, hashlib, json, os, re, sys, urllib.request, urllib.error

UYG = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))  # bak-yaz
ANAHTAR = os.environ.get('GOOGLE_TTS_API_KEY', '').strip()
if not ANAHTAR:
    sys.exit('GOOGLE_TTS_API_KEY tanımlı değil.')
DIL = 'en-US'
SES_ADI = os.environ.get('SES_US', 'en-US-Neural2-F')
URL = 'https://texttospeech.googleapis.com/v1/text:synthesize?key=' + ANAHTAR
YENILE = os.environ.get('URET_HEPSI') == '1'  # 1 ise var olan dosyalar da yeniden üretilir


def iste(girdi, hiz):
    govde = {'input': girdi, 'voice': {'languageCode': DIL, 'name': SES_ADI},
             'audioConfig': {'audioEncoding': 'MP3', 'sampleRateHertz': 24000, 'speakingRate': hiz}}
    req = urllib.request.Request(URL, data=json.dumps(govde).encode(), headers={'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return base64.b64decode(json.load(r)['audioContent'])
    except urllib.error.HTTPError as e:
        sys.exit(f'Google hata verdi ({e.code}): {e.read().decode(errors="replace")[:500]}')


def js_veri(dosya):
    metin = open(os.path.join(UYG, dosya), encoding='utf-8').read()
    return json.loads(metin.split('window.', 1)[1].split('= ', 1)[1].strip().rstrip(';'))


def kitaplar():
    # Kitaplık şimdilik kaldırıldı; veri malzeme/kitap/kitaplar.js'te saklanıyor (yoksa atlanır)
    yol = 'malzeme/kitap/kitaplar.js'
    return js_veri(yol) if os.path.exists(os.path.join(UYG, yol)) else []


def kelimeler():
    w = set()
    for _, liste in js_veri('js/ikililer.js'):
        for e in liste:
            w.add(e['w'])
            w.update(o[0] for o in e.get('ornek', []))
    for h in js_veri('js/harfsesleri.js'):
        for s in h['sesler']:
            w.update(o[0] for o in s['ornek'])
    se = js_veri('js/sessize.js')
    for b in se['bolum']:
        for a, c in b['cift']:
            w.update([a[0], c[0]])
    w.update(x[0] for x in se['istisna'])
    for k in js_veri('js/kurallar.js').values():
        for b in k['bolumler'] + ([k['istisna']] if k.get('istisna') else []):
            w.update(x[0] for x in b['k'])
        w.update(x[0] for x in k['kutu'])
    w.add('HI')  # ana sayfadaki penguene dokununca
    for k in kitaplar():
        for sy in k['sayfalar']:
            for c in sy['c']:
                w.update(re.sub(r"[^A-Za-z]", '', x[0]) for x in c['k'])
    return sorted(x.lower() for x in w if x.isalpha())


def yaz(yol, veri):
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    with open(yol, 'wb') as f:
        f.write(veri)


uretilen = 0
for L in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ':
    yol = os.path.join(UYG, 'ses', 'harf', L + '.mp3')
    if YENILE or not os.path.exists(yol):
        ssml = f'<speak><say-as interpret-as="characters">{L}</say-as></speak>'
        yaz(yol, iste({'ssml': ssml}, 0.85)); uretilen += 1
for w in kelimeler():
    yol = os.path.join(UYG, 'ses', 'kelime', w + '.mp3')
    if YENILE or not os.path.exists(yol):
        yaz(yol, iste({'text': w}, 0.85)); uretilen += 1


# Kitap cümleleri: dosya adı = cümle kimliği + metnin kısa özeti (metin değişirse ses yeniden üretilir)
cumle = {}
for k in kitaplar():
    for sy in k['sayfalar']:
        for c in sy['c']:
            ad = c['id'] + '-' + hashlib.sha1(c['metin'].encode()).hexdigest()[:6]
            yol = os.path.join(UYG, 'ses', 'cumle', ad + '.mp3')
            if YENILE or not os.path.exists(yol):
                yaz(yol, iste({'text': c['metin']}, 0.9)); uretilen += 1
            cumle[c['id']] = ad


def mevcut(k):
    k = os.path.join(UYG, 'ses', k)
    return sorted(f[:-4] for f in os.listdir(k) if f.endswith('.mp3')) if os.path.isdir(k) else []


hazir = {'ses': SES_ADI, 'harf': mevcut('harf'), 'kelime': mevcut('kelime'), 'cumle': cumle}
with open(os.path.join(UYG, 'js/ses-dosyalari.js'), 'w', encoding='utf-8') as f:
    f.write('// malzeme/tools/ses-uret.py tarafından üretildi (GitHub Actions). Elle değiştirme.\n')
    f.write('// Google Cloud Text-to-Speech ile üretilmiş Amerikan İngilizcesi sesleri (insan kaydı değil).\n')
    f.write('window.SES_DOSYALARI = ' + json.dumps(hazir) + ';\n')
print('Bitti. Yeni üretilen:', uretilen, '· harf:', len(hazir['harf']), '· kelime:', len(hazir['kelime']))
