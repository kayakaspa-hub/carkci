# "İngilizce Kitaplar" verisini üretir ve doğrular (yalnızca Amerikan İngilizcesi, CMU sözlüğü).
# Her kelime "Kelime|anlam" biçiminde yazılır; anlamdaki boşluk için "_" kullanılır, karşılığı olmayan kelime için "—".
# Okunuş, uygulamanın geri kalanıyla aynı kuralla (harf-sesi-uret.py) sözlükten üretilir. Sözlükte olmayan kelime hata verir.
# Hikâyeler özgündür (Pingoli için yazıldı). Çıktı: ../../js/kitaplar.js
# Çalıştırma: cd bak-yaz/malzeme && python3 tools/kitap-uret.py
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sozluk

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TR = dict(sozluk.TR, OW='ou', TH='th', DH='th', IH='ė', AE='ä')
# Sözlükte ilk okunuşu bu metindeki anlama uymayan kelimeler (eşsesli yazımlar)
ELLE = {'wind': 'uėnd'}

KITAPLAR = [
  {'id': 'tom', 'ad': 'Tom and the Red Ball', 'tr': 'Tom ve Kırmızı Top', 'renk': 'turuncu', 'simge': 'top', 'seviye': 1, 'sayfalar': [
    (['This|bu is|-dır Tom.|Tom',
      'Tom|Tom is|-dır seven|yedi years|yıl old.|yaşında',
      'He|o lives|yaşar in|-de a|bir small|küçük house.|ev',
      'The|— house|ev is|-dır near|yakın a|bir big|büyük park.|park',
      'Tom|Tom has|sahip a|bir red|kırmızı ball.|top',
      'He|o loves|sever his|onun ball|top very|çok much.|fazla'],
     "Bu Tom. Tom yedi yaşında. Küçük bir evde yaşıyor. Ev büyük bir parkın yakınında. Tom'un kırmızı bir topu var. Topunu çok seviyor."),
    (['Every|her morning,|sabah Tom|Tom goes|gider to|-e the|— park.|park',
      'He|o kicks|tekmeler the|— ball|top high.|yükseğe',
      'The|— sun|güneş is|-dır warm|sıcak and|ve the|— sky|gökyüzü is|-dır blue.|mavi',
      'Birds|kuşlar sing|şarkı_söyler in|-de the|— trees.|ağaçlar',
      'Tom|Tom laughs|güler and|ve runs|koşar after|peşinden his|onun ball.|top'],
     'Her sabah Tom parka gider. Topa yükseğe vurur. Güneş sıcak, gökyüzü mavi. Ağaçlarda kuşlar şarkı söyler. Tom güler ve topunun peşinden koşar.'),
    (['One|bir day,|gün the|— wind|rüzgâr is|-dır very|çok strong.|güçlü',
      'Tom|Tom kicks|tekmeler the|— ball,|top and|ve it|o flies|uçar away!|uzağa',
      'It|o goes|gider over|üzerinden the|— fence.|çit',
      'Tom|Tom looks|bakar and|ve looks,|bakar but|ama the|— ball|top is|-dır gone.|kaybolmuş',
      'He|o is|-dır very|çok sad.|üzgün'],
     'Bir gün rüzgâr çok sert eser. Tom topa vurur ve top uçup gider! Çitin üzerinden geçer. Tom bakar da bakar ama top kaybolmuştur. Çok üzülür.'),
    (['Tom|Tom walks|yürür home|eve slowly.|yavaşça',
      'His|onun mom|annesi sees|görür his|onun face.|yüz',
      '"What|ne is|-dır wrong,|yanlış Tom?"|Tom she|o asks.|sorar',
      '"I|ben lost|kaybettim my|benim red|kırmızı ball,"|top says|der Tom.|Tom',
      'Mom|annesi gives|verir him|ona a|bir big|büyük hug.|sarılma'],
     'Tom eve yavaş yavaş yürür. Annesi yüzünü görür. "Ne oldu, Tom?" diye sorar. "Kırmızı topumu kaybettim," der Tom. Annesi ona sıkıca sarılır.'),
    (['The|— next|ertesi morning,|sabah someone|biri knocks|vurur on|-e the|— door.|kapı',
      'Tom|Tom opens|açar the|— door.|kapı',
      'A|bir girl|kız and|ve a|bir dog|köpek are|-dır there.|orada',
      'The|— dog|köpek has|sahip a|bir red|kırmızı ball|top in|-de its|onun mouth!|ağız'],
     'Ertesi sabah biri kapıyı çalar. Tom kapıyı açar. Kapıda bir kız ve bir köpek var. Köpeğin ağzında kırmızı bir top var!'),
    (['"Is|mı this|bu your|senin ball?"|top the|— girl|kız asks.|sorar',
      '"Yes,|evet it|o is!"|-dır says|der Tom.|Tom',
      '"My|benim name|isim is|-dır Lily,|Lily and|ve this|bu is|-dır Max,"|Max she|o says.|der',
      '"Max|Max found|buldu it|onu in|-de our|bizim garden."|bahçe'],
     '"Bu senin topun mu?" diye sorar kız. "Evet, benim!" der Tom. "Benim adım Lily, bu da Max," der kız. "Max onu bizim bahçede buldu."'),
    (['Tom|Tom smiles|gülümser a|bir big|büyük smile.|gülümseme',
      '"Thank|teşekkür you,|sana Max!"|Max he|o says.|der',
      'Max|Max wags|sallar his|onun tail.|kuyruk',
      'Lily|Lily laughs.|güler',
      '"Do|— you|sen want|istemek to|-mek play|oynamak with|ile us?"|biz Tom|Tom asks.|sorar'],
     'Tom kocaman gülümser. "Teşekkür ederim, Max!" der. Max kuyruğunu sallar. Lily güler. "Bizimle oynamak ister misin?" diye sorar Tom.'),
    (['The|— three|üç friends|arkadaşlar go|gider to|-e the|— park.|park',
      'They|onlar play|oynar with|ile the|— red|kırmızı ball|top all|bütün day.|gün',
      'Now|şimdi Tom|Tom has|sahip a|bir ball|top and|ve two|iki new|yeni friends.|arkadaşlar',
      'It|o is|-dır the|— best|en_iyi day|gün ever!|şimdiye_kadar',
      'The|— End.|son'],
     'Üç arkadaş parka gider. Bütün gün kırmızı topla oynarlar. Artık Tom\'un bir topu ve iki yeni arkadaşı var. Şimdiye kadarki en güzel gün! Son.'),
  ]},
  {'id': 'mia', 'ad': 'Mia and the Little Cat', 'tr': 'Mia ve Küçük Kedi', 'renk': 'mavi', 'simge': 'kedi', 'seviye': 1, 'sayfalar': [
    (['Mia|Mia is|-dır eight|sekiz years|yıl old.|yaşında',
      'She|o lives|yaşar on|-de a|bir quiet|sessiz street.|sokak',
      'She|o has|sahip a|bir blue|mavi bike.|bisiklet',
      'Every|her day|gün she|o rides|sürer her|onun bike|bisiklet to|-e school.|okul',
      'Mia|Mia is|-dır a|bir kind|iyi_kalpli girl.|kız'],
     'Mia sekiz yaşında. Sessiz bir sokakta yaşıyor. Mavi bir bisikleti var. Her gün bisikletiyle okula gider. Mia iyi kalpli bir kız.'),
    (['One|bir afternoon,|öğleden_sonra Mia|Mia hears|duyar a|bir small|küçük sound.|ses',
      '"Meow!|miyav Meow!"|miyav',
      'The|— sound|ses comes|gelir from|-den a|bir box.|kutu',
      'Mia|Mia opens|açar the|— box|kutu slowly.|yavaşça',
      'Inside,|içinde there|— is|var a|bir tiny|minicik white|beyaz cat!|kedi'],
     'Bir öğleden sonra Mia küçük bir ses duyar. "Miyav! Miyav!" Ses bir kutudan geliyor. Mia kutuyu yavaşça açar. İçinde minicik beyaz bir kedi var!'),
    (['The|— cat|kedi is|-dır cold|üşümüş and|ve hungry.|aç',
      'It|o looks|bakar at|-e Mia|Mia with|ile big|büyük green|yeşil eyes.|gözler',
      '"Poor|zavallı little|küçük cat,"|kedi says|der Mia.|Mia',
      'She|o holds|tutar the|— cat|kedi in|-de her|onun arms.|kollar',
      'Then|sonra she|o runs|koşar home.|eve'],
     'Kedi üşümüş ve aç. Büyük yeşil gözleriyle Mia\'ya bakar. "Zavallı küçük kedi," der Mia. Kediyi kollarına alır. Sonra eve koşar.'),
    (['"Mom!|anne Look!"|bak says|der Mia.|Mia',
      '"I|ben found|buldum a|bir little|küçük cat."|kedi',
      'Mom|annesi looks|bakar at|-e the|— cat.|kedi',
      '"It|o needs|ihtiyaç_duyar milk|süt and|ve a|bir warm|sıcak bed,"|yatak she|o says.|der',
      'Mia|Mia smiles.|gülümser'],
     '"Anne! Bak!" der Mia. "Küçük bir kedi buldum." Annesi kediye bakar. "Süte ve sıcak bir yatağa ihtiyacı var," der. Mia gülümser.'),
    (['Mia|Mia gives|verir the|— cat|kedi some|biraz warm|ılık milk.|süt',
      'The|— cat|kedi drinks|içer it|onu all.|hepsini',
      'Then|sonra Mia|Mia makes|yapar a|bir bed|yatak with|ile a|bir soft|yumuşak blanket.|battaniye',
      'The|— cat|kedi sleeps|uyur all|bütün night.|gece'],
     'Mia kediye biraz ılık süt verir. Kedi hepsini içer. Sonra Mia yumuşak bir battaniyeyle bir yatak yapar. Kedi bütün gece uyur.'),
    (['In|-de the|— morning,|sabah the|— cat|kedi is|-dır happy|mutlu and|ve strong.|güçlü',
      'It|o plays|oynar with|ile a|bir small|küçük ball.|top',
      'It|o jumps|zıplar on|üzerine the|— bed.|yatak',
      'Mia|Mia laughs|güler and|ve laughs.|güler'],
     'Sabah kedi mutlu ve güçlü. Küçük bir topla oynar. Yatağın üstüne zıplar. Mia güler de güler.'),
    (['"What|ne is|-dır its|onun name?"|isim asks|sorar Dad.|babası',
      'Mia|Mia thinks|düşünür for|için a|bir moment.|an',
      '"Its|onun name|isim is|-dır Snow,"|Kar she|o says.|der',
      '"It|o is|-dır white|beyaz like|gibi snow!"|kar'],
     '"Adı ne?" diye sorar babası. Mia bir an düşünür. "Adı Kar," der. "Kar gibi beyaz!"'),
    (['Now|şimdi Snow|Kar lives|yaşar with|ile Mia.|Mia',
      'Every|her day,|gün Snow|Kar waits|bekler for|— Mia|Mia at|-de the|— door.|kapı',
      'When|-ınca Mia|Mia comes|gelir home,|eve Snow|Kar runs|koşar to|-e her.|ona',
      'Mia|Mia and|ve Snow|Kar are|-dır best|en_iyi friends.|arkadaşlar',
      'The|— End.|son'],
     'Artık Kar, Mia ile yaşıyor. Kar her gün kapıda Mia\'yı bekler. Mia eve gelince Kar ona koşar. Mia ile Kar en iyi arkadaş. Son.'),
  ]},
  {'id': 'sam', 'ad': 'Sam on the Farm', 'tr': 'Sam Çiftlikte', 'renk': 'yesil', 'simge': 'ahir', 'seviye': 1, 'sayfalar': [
    (['Sam|Sam lives|yaşar in|-de a|bir big|büyük city.|şehir',
      'There|— are|var many|birçok cars|arabalar and|ve tall|yüksek buildings.|binalar',
      'This|bu summer,|yaz Sam|Sam visits|ziyaret_eder his|onun grandpa.|dedesi',
      'Grandpa|dedesi lives|yaşar on|-de a|bir farm.|çiftlik'],
     'Sam büyük bir şehirde yaşıyor. Orada birçok araba ve yüksek bina var. Bu yaz Sam dedesini ziyaret ediyor. Dedesi bir çiftlikte yaşıyor.'),
    (['The|— farm|çiftlik is|-dır green|yeşil and|ve quiet.|sessiz',
      'There|— is|var a|bir red|kırmızı barn|ahır and|ve a|bir small|küçük pond.|gölet',
      'Grandpa|dedesi waves|el_sallar at|-e Sam.|Sam',
      '"Welcome|hoş_geldin to|-e the|— farm!"|çiftlik he|o says.|der'],
     'Çiftlik yeşil ve sessiz. Kırmızı bir ahır ve küçük bir gölet var. Dedesi Sam\'e el sallar. "Çiftliğe hoş geldin!" der.'),
    (['In|-de the|— morning,|sabah Sam|Sam wakes|uyanır up|— early.|erken',
      'A|bir rooster|horoz sings|öter loudly.|yüksek_sesle',
      'Sam|Sam and|ve Grandpa|dedesi go|gider to|-e the|— barn.|ahır',
      'They|onlar feed|besler the|— cows|inekler and|ve the|— pigs.|domuzlar',
      'The|— pigs|domuzlar are|-dır very|çok noisy!|gürültücü'],
     'Sabah Sam erkenden uyanır. Bir horoz yüksek sesle öter. Sam ve dedesi ahıra gider. İnekleri ve domuzları beslerler. Domuzlar çok gürültücü!'),
    (['Next,|sonra they|onlar visit|ziyaret_eder the|— chickens.|tavuklar',
      'Sam|Sam finds|bulur six|altı brown|kahverengi eggs.|yumurtalar',
      'He|o puts|koyar them|onları in|-e a|bir basket.|sepet',
      '"Good|iyi job,|iş Sam!"|Sam says|der Grandpa.|dedesi'],
     'Sonra tavukları ziyaret ederler. Sam altı kahverengi yumurta bulur. Onları bir sepete koyar. "Aferin Sam!" der dedesi.'),
    (['After|sonra lunch,|öğle_yemeği Sam|Sam sees|görür a|bir horse.|at',
      'The|— horse|at is|-dır tall|uzun and|ve brown.|kahverengi',
      '"Can|-ebilir_mi I|ben ride|binmek it?"|ona asks|sorar Sam.|Sam',
      '"Yes,|evet but|ama slowly,"|yavaşça says|der Grandpa.|dedesi',
      'Sam|Sam sits|oturur on|üzerine the|— horse.|at'],
     'Öğle yemeğinden sonra Sam bir at görür. At uzun boylu ve kahverengi. "Ona binebilir miyim?" diye sorar Sam. "Evet, ama yavaşça," der dedesi. Sam ata biner.'),
    (['The|— horse|at walks|yürür around|etrafında the|— field.|tarla',
      'Sam|Sam feels|hisseder like|gibi a|bir cowboy!|kovboy',
      'The|— sun|güneş is|-dır warm|sıcak on|üzerinde his|onun face.|yüz',
      'He|o is|-dır very|çok happy.|mutlu'],
     'At tarlanın etrafında yürür. Sam kendini bir kovboy gibi hisseder! Güneş yüzünü ısıtır. Çok mutludur.'),
    (['In|-de the|— evening,|akşam they|onlar sit|otururlar by|yanında the|— pond.|gölet',
      'Frogs|kurbağalar jump|zıplar into|içine the|— water.|su',
      'The|— sky|gökyüzü turns|döner orange|turuncu and|ve pink.|pembe',
      'Grandpa|dedesi tells|anlatır Sam|Sam a|bir story.|hikâye'],
     'Akşam göletin kenarında otururlar. Kurbağalar suya zıplar. Gökyüzü turuncu ve pembeye döner. Dedesi Sam\'e bir hikâye anlatır.'),
    (['At|-de the|— end|son of|-ın the|— summer,|yaz Sam|Sam goes|gider home.|eve',
      'He|o hugs|sarılır Grandpa.|dedesi',
      '"I|ben love|severim the|— farm,"|çiftlik he|o says.|der',
      '"Come|gel back|geri next|gelecek summer!"|yaz says|der Grandpa.|dedesi',
      'The|— End.|son'],
     'Yazın sonunda Sam eve döner. Dedesine sarılır. "Çiftliği çok seviyorum," der. "Gelecek yaz yine gel!" der dedesi. Son.'),
  ]},
]


def okunus(w):
    if w in ELLE:
        return ELLE[w]
    fon = sozluk.telaffuz(w.upper())
    if not fon:
        return None
    out = []
    for hi, hece in enumerate(sozluk.hecele(fon[0])):
        for j, (f, v) in enumerate(hece):
            t = ('a' if v == 1 else 'ı') if f == 'AH' else 'ır' if f == 'ER' else \
                'y' if f == 'Y' and j + 1 < len(hece) and hece[j + 1][0] == 'UW' else TR[f]
            out.append(('-' if hi and j == 0 else '') + t)
    return ''.join(out)


hata, cikti, kelimeler = [], [], set()
for k in KITAPLAR:
    sayfalar = []
    for pi, (cumleler, ceviri) in enumerate(k['sayfalar'], 1):
        cs = []
        for si, c in enumerate(cumleler, 1):
            kel, metin = [], []
            for tok in c.split():
                if '|' not in tok:
                    hata.append(f'{k["id"]} s{pi}: anlamsız kelime {tok}'); continue
                w, anlam = tok.split('|', 1)
                sade = re.sub(r"[^A-Za-z']", '', w).lower()
                ok = okunus(sade)
                if not ok:
                    hata.append(f'{k["id"]} s{pi}: sözlükte yok: {w}')
                kel.append([w, anlam.replace('_', ' '), ok or ''])
                kelimeler.add(sade)
                metin.append(w)
            cs.append({'id': f'{k["id"]}-{pi}-{si}', 'metin': ' '.join(metin), 'k': kel})
        sayfalar.append({'c': cs, 't': ceviri})
    cikti.append({**{x: k[x] for x in ('id', 'ad', 'tr', 'renk', 'simge', 'seviye')}, 'sayfalar': sayfalar})
    print(k['id'], len(sayfalar), 'sayfa,', sum(len(s['c']) for s in sayfalar), 'cümle')
if hata:
    print('\n'.join(hata)); sys.exit(f'{len(hata)} hata')
with open(os.path.join(os.path.dirname(KOK), 'js', 'kitaplar.js'), 'w', encoding='utf-8') as f:
    f.write('// tools/kitap-uret.py tarafından üretildi (bak-yaz/malzeme/tools). Elle değiştirme.\n')
    f.write('// [{ id, ad, tr, renk, simge, seviye, sayfalar: [{ c: [{ id, metin, k: [[kelime, anlam, okunuş]] }], t: sayfanın Türkçesi }] }]\n')
    f.write('window.KITAPLAR = ' + json.dumps(cikti, ensure_ascii=False) + ';\n')
print('yazıldı ·', len(kelimeler), 'farklı kelime')
