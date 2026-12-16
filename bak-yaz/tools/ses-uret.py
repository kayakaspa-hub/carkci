# Tek tek İngilizce seslerin (/æ/, /k/ ...) ses dosyalarını Google Cloud Text-to-Speech ile üretir.
# GitHub Actions'ta çalışır (.github/workflows/ingilizce-ses.yml); API anahtarı GOOGLE_TTS_API_KEY sırrından okunur,
# uygulamaya hiçbir anahtar girmez. Çıktı: ses/us/<kimlik>.mp3, ses/uk/<kimlik>.mp3 ve js/ses-dosyalari.js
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


hazir = {'us': [], 'uk': []}
for aksan, (dil, ad) in SESLER.items():
    klasor = os.path.join(KOK, 'ses', aksan)
    os.makedirs(klasor, exist_ok=True)
    for kimlik, ipa in liste.items():
        cevap = uret(ipa[aksan], dil, ad)
        with open(os.path.join(klasor, kimlik + '.mp3'), 'wb') as f:
            f.write(base64.b64decode(cevap['audioContent']))
        hazir[aksan].append(kimlik)
        print(aksan, kimlik, ipa[aksan])

with open(os.path.join(KOK, 'js/ses-dosyalari.js'), 'w', encoding='utf-8') as f:
    f.write('// .github/workflows/ingilizce-ses.yml tarafından üretildi: hangi seslerin ses dosyası var.\n')
    f.write('// Dosyalar ses/us ve ses/uk içindedir (Google Cloud Text-to-Speech ile üretilmiş yapay ses, insan kaydı değil).\n')
    f.write('window.SES_DOSYALARI = ' + json.dumps(hazir) + ';\n')
print('Bitti:', len(hazir['us']), 'ses')
