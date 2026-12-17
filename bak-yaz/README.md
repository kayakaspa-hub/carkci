# İngilizce Telaffuz

Sıfırdan İngilizce okuma ve telaffuz eğitim uygulaması (eski adı: Bak & Yaz hafıza oyunu).
Amaç: İngilizceyi hiç bilmeyen birinin harfleri, harf seslerini, heceleri ve vurguyu öğrenip daha önce görmediği kelimeleri okuyabilmesi.

Aç: https://kayakaspa-hub.github.io/carkci/bak-yaz/

## Yapı

Kütüphanesiz, derleme adımı olmayan HTML/CSS/JavaScript; GitHub Pages'te yayınlanır, ana ekrana uygulama olarak eklenebilir.
Sunucu, hesap ve API anahtarı yoktur; ilerleme yalnızca telefonda (localStorage) saklanır.

Alt menü: **Ana Sayfa · Kelimeler · Pratik · İlerleme**

- **Ana Sayfa:** ince bir "Devam et" satırı ve **5 ana eğitim bölümü** alt alta. Bölüme dokununca açılır; içinde üniteler ve sıralı dersler (✅ biten, ▶ sıradaki). Alfabe bölümünde 26 harf ızgara olarak gösterilir. Kaldığın bölüm açık gelir. İstatistik yok (İlerleme sekmesinde).
- **5 bölüm** (`js/bolumler.js`, dersler `js/alfabe.js` ve `js/mufredat.js`'ten):
  1. **İngilizce Alfabesi** — 26 harf, her biri ayrı ders (`h-A` … `h-Z`): büyük/küçük yazılış, İngilizce adı, IPA, kelimedeki sesleri ve örnekleri; alfabe tekrarı; harflerin kelime içindeki sesleri (eski Seviye 2).
  2. **Birleşik Harfler** — SH, CH, PH, CK, TH (/θ/ ve /ð/ ayrı), NG, WH, QU; IGH, TCH, DGE, EIGH, OUGH (eski Seviye 5-6).
  3. **Okunmayan Harfler** — KN, WR, MB, H, S, T, L (eski Seviye 8).
  4. **Hece ve Ses Kalıpları** — sesleri birleştirerek okuma (/k/+/æ/+/t/ = CAT), kısa-uzun sesliler ve Silent E, **kelime aileleri** (ACK, ING, OCK, ELL, AKE, IGHT, EAT, OOK; aynı yazım-farklı ses: AVE, OST, INT, OVE), heceleme ve vurgu.
  5. **Kelime Analizi** — bir kelimeyi analiz etmek (LANGUAGE…), zor kelimeler, bağımsız okuma, Amerikan-İngiliz farkları, cümle okuma; ayrıca 262 kelimelik analiz ekranına bağlantı.
- **Her ders:** Öğren → Dinle → Anla → **Uygula** → Test et (üstte aşama göstergesi). Uygula adımında her öğe için Dinle, 🎙️ Kaydet ve "Kendini dinle" var; kayıt yalnızca o ekranda bellekte tutulur, gönderilmez, puanlanmaz.
- **Aksan:** ilk açılışta Amerikan (General American) ya da İngiliz (Standard Southern British) seçilir; İlerleme sekmesinden değiştirilir. **Bir aksanın sesi yoksa yerine öbür aksanın sesi çalınmaz** (telefonun sesi de, ses dosyası da); kullanıcıya nedeni yazılır.
- **İlerleme taşıma (v2):** eski "Harfler A–E" gibi grup dersini geçenler o harflerin derslerini geçmiş sayılır; diğer ders kimlikleri değişmedi. Geçişten önceki kayıt bir kez `ingtel-v1-yedek-bolum` anahtarına yedeklenir.
  - Harf ekranı: büyük-küçük harf, İngilizce harf adı (Amerikan/İngiliz IPA, Türkçe yaklaşık okunuş), harfin kelime içindeki farklı sesleri ve örnek kelimeler, dinle / yavaş / sen söyle, Amerikan-İngiliz ses seçimi (telefonda İngiliz sesi yoksa Amerikan sesiyle çalar).
  - Mini sınav: dinlediğin harfi seç, küçük harfin büyüğünü bul, harfin adını seç, kelimedeki sesi seç (harf adıyla karıştırmamak için). Yanlış sorular sınavın sonunda bir kez daha sorulur; hata yapılan harfler tekrar dersinde öne alınır.
  - Dersi geçmek için ilk denemede en az %80 doğru gerekir; geçilmeden sonraki ders açılmaz.
  - Örnek kelimelerin hepsinde harfin gerçekten o sesi verdiği CMU sözlüğünden otomatik doğrulanır (`tools/alfabe-uret.py`).
- **Seviye 2 (harflerin sesleri), 7 ders:** ünsüz sesleri (2 ders), birden çok sesi olan ünsüzler (C, G, S, X, QU), kısa sesliler, uzun sesliler, zayıf ses (schwa), tekrar + sınav.
  Her ses ekranında: harf → IPA (Amerikan/İngiliz), Türkçe yaklaşık karşılık, "nasıl söylenir" ağız tarifi, harfin adıyla sesinin farkı, örnek kelimeler ve kelimenin bütün sesleri.
- **Seviye 3 (sesleri birleştirme), 5 ders:** CVC kelimeler (CAT, BED, HOT…), dört sesli kelimeler (STOP, HAND…), tekrar + sınav.
- **Seviye 4 (sesli harf kalıpları), 5 ders:** sessiz E (CAP/CAPE, KIT/KITE…), açık ve kapalı hece (GO/GOT, ME/MET…), sesli birleşimleri (AI, AY, EE, EA, OA, IE; OO, OW, OU, OI, OY, AW ve EA'nın kısa sesi), tekrar + sınav. Kelime çiftleri yan yana karşılaştırılır.
- **Seviye 5 (iki harfin oluşturduğu sesler), 4 ders:** SH, CH, PH, CK; TH'nin iki sesi (/θ/ THINK, /ð/ THIS); NG, WH, QU; tekrar + sınav.
- **Seviye 6 (karmaşık birleşimler), 3 ders:** IGH, TCH, DGE; EIGH ve OUGH'ın beş okunuşu (THOUGH, THROUGH, ENOUGH, THOUGHT, PLOUGH); tekrar + sınav.
- **Seviye 7 (heceleme ve vurgu), 6 ders:** tek, iki, üç ve çok heceli kelimeler, vurgusu ilk hecede olmayan kelimeler, tekrar + sınav. Hece ve vurgu verisi `js/heceler.js`'ten (CMU) gelir. Sınav: kaç hece, vurgu hangi hecede, dinlediğin kelime.
- **Seviye 8 (okunmayan harfler), 3 ders:** KN, WR, MB, H (HOUR); ISLAND, LISTEN, CASTLE, WALK; tekrar + sınav.
- **Seviye 9 (zor kelimeler), 4 ders:** yazıldığı gibi okunmayan sık kelimeler (SAID, ONE, WOMEN, PEOPLE…), konuşmada kısalan kelimeler (DIFFERENT, VEGETABLE, WEDNESDAY…), ezber gerektirenler (COLONEL, ENOUGH, THROUGH…), tekrar + sınav. Her kelimede "kurala uymayan kısım" notu var (`tools/duzensiz-elle.txt`). Yeni 15 kelime `tools/deneme.txt`'e eklendi (oyunda yok, analiz sayfasında açılır).
- **Seviye 10 (Amerikan ve İngiliz telaffuzu), 6 ders:** R sesi, iki sesli arasındaki T, A sesi (BATH, DANCE), O sesi (HOT, GO), U'dan önce /j/ ve kelimeye özgü farklar (TOMATO, SCHEDULE, GARAGE, EITHER), tekrar + sınav. Amerikan IPA CMU'dan, İngiliz IPA Britfone'dan; iki okunuş aynı çıkarsa üretim durur. İngiliz sesi yüklü değilse "hangi aksan?" dinleme sorusu sorulmaz.
- **Seviye 11 (cümle okuma), 5 ders:** vurgulu ve vurgusuz kelimeler, zayıf okunuşlar (a /ə/, of /əv/, to /tə/, can /kən/…; Roach'un zayıf biçim listesi), tonlama (düz cümle ve soru kelimeli soru ↘, evet/hayır sorusu ↗), virgüllerde durak, tekrar + sınav.
- **Seviye 12 (bağımsız okuma), 4 ders:** daha önce hiçbir derste geçmemiş kelimeler; önce kullanıcı kendisi okumayı dener, sonra "Çözümü göster" ile hece, vurgu, kalıplar ve kurala uymayan kısım açılır. Son sınav.
- Bütün örnek kelimelerin okunuşu ve hangi harfin hangi sesi verdiği üretim sırasında CMU sözlüğü ile hizalanarak doğrulanır (`tools/mufredat-uret.py`); uymayan kelime olursa üretim durur.
  Birleştirme ekranı: sesler tek tek (C → /k/, A → /æ/, T → /t/), sonra kartlar birleşir: /k/ + /æ/ + /t/ → CAT; kelime önce yavaş, sonra normal hızda okunur.
- Seviye 2-3 sınav soruları: kelimede turuncu harfin sesi, bu ses hangi kelimede var, dinlediğin kelime, kelimenin ilk/son sesi, kısa-uzun-zayıf, sesler hangi kelimeyi oluşturur, eksik sesli harf.
- Bütün örnekler CMU sözlüğünden doğrulanır (`tools/mufredat-uret.py`).

### Kelime analizi (Aşama 5)

Kelimeler sekmesinden ya da sıradaki kelimeden açılan sayfa:
- Kelime, Türkçe anlam, **Amerikan IPA** (CMU) ve **İngiliz IPA** (Britfone; sözlükte olmayan 37 kelimede "sözlükte yok" yazar). IPA'ya dokununca o aksanla dinlenir.
- Hece sayısı, vurgulu hece, zorluk seviyesi (1-5).
- **Öğrenme sırası:** 1) bütün kelimeyi dinle, 2) heceleri dinle, 3) harflerin seslerini incele, 4) vurguyu öğren, 5) tekrar birleştir, 6) kendin oku (Kendini dene, mikrofon).
- Harf harf · Hece hece · Bütün kelime modları.
- **Okunuş notları:** okunmayan harfler, yazım kalıpları (SH, -TION, sessiz E…), düzensiz okuma açıklamaları (otomatik + `tools/duzensiz-elle.txt`).
- **Örnek cümle** ve Türkçe çevirisi; normal ve yavaş dinleme (`tools/cumleler.txt`).

Kelime veri yapısı (`js/heceler.js`, alan karşılıkları):

| İstenen alan | Veride |
| --- | --- |
| word / meaning_tr | anahtar / `js/kelimeler.js` (deneme kelimelerinde `anlam`) |
| ipa_us / ipa_uk | `ipa` (CMU) / `ipa_uk` (Britfone, yoksa `null`) |
| syllables / stress_position | `h` (heceler) / `vurgu` |
| phoneme_mapping | `hf` (harf grubu → IPA) |
| spelling_patterns / silent_letters | `kaliplar` / `sessiz` |
| irregularity_notes | `duzensiz` |
| example_sentence | `cumle` {en, tr} |
| difficulty_level | `seviye` (1-5), `zorluk` (puan) |
| pronunciation_audio_us/uk | telefonun seslendirmesi (en-US / en-GB); kayıt dosyası yok |

### Telaffuz değerlendirme (Aşama 6)

Pratik sekmesindeki "Telaffuz değerlendirme" kartından ya da kelime analizindeki 6. adımdan ("Kendin oku") açılır.
- **Kurulu olduğunda** (Microsoft Azure Speech, Pronunciation Assessment): kelime mikrofona söylenir; genel puan (0-100), doğruluk/akıcılık/tamlık,
  hece analizi, ses (fonem) analizi ve zorlanılan sesler için "nasıl düzeltirsin" ipuçları gösterilir. Puanlar İlerleme ekranına işlenir.
- **Kurulu değilken:** ekran bunu açıkça yazar ve puan üretmez; yalnızca telefonun ses tanımasının kelimeyi anlayıp anlamadığı gösterilir (puan değildir).
- Kurulum: `sunucu/azure-token/README.md` (Azure Speech kaynağı + Cloudflare Worker). Azure anahtarı yalnızca Worker'da durur; uygulamaya sadece
  Worker adresi yazılır (`js/ayar.js` > `tokenAdresi`). Azure tarayıcı SDK'sı yalnızca değerlendirme başlatılınca yüklenir.

### Tek tek seslerin ses dosyaları

Telefonun seslendirmesi /æ/ gibi tek bir sesi okuyamaz. Bu sesler `ses/us/<ses>.mp3` ve `ses/uk/<ses>.mp3` dosyalarından çalınır.
Dosyalar Google Cloud Text-to-Speech ile üretilir (yapay ses, insan kaydı değil): `.github/workflows/ingilizce-ses.yml` iş akışı
`tools/ses-uret.py` betiğini çalıştırır. Gerekli: depo sırrı `GOOGLE_TTS_API_KEY`. Anahtar uygulamaya girmez.
Dosyalar yokken uygulama tek tek sesleri çalmaz, "ses kaydı hazırlanıyor" yazar; kelimelerin tamamı telefonun sesiyle çalınır.
- **Kelimeler:** 247 kelime; arama, harf sayısına göre filtre, tekrar/öğrenilen filtresi. Dokununca kelime ders sayfası açılır.
- **Pratik:** sıradaki kelimeyle "Kendini dene", günlük tekrar (aralıklı tekrar), Bak & Yaz hafıza oyunu.
- **İlerleme:** öğrenilen/incelenen kelime, tekrar bekleyen, beceri yüzdeleri (harf bilgisi, okuma, heceleme, dinleme, söyleme).

Bir kelime "Kendini dene"de bütün adımlar doğru yapılınca **öğrenildi** sayılır.

**Aralıklı tekrar:** her kelime bir kutuda durur. Hata yapılırsa ilk kutuya döner ve hemen tekrar listesine girer; tam doğru yapıldıkça bir üst kutuya geçer ve 1, 3, 7, 14, 30 gün sonra yeniden sorulur (`js/ilerleme.js`, `veri.srs`).

| Dosya | Görevi |
| --- | --- |
| `css/tema.css` | Tasarım sistemi: renkler, kartlar, düğmeler, alt menü |
| `css/oyun-ders.css` | Bak & Yaz oyunu, ders sayfası ve Kendini dene stilleri |
| `js/ilerleme.js` | Kullanıcı ilerlemesi (localStorage, anahtar `ingtel-v1`) |
| `js/ortak.js` | Ortak yardımcılar ve ses altyapısı (seslendirme, efekt sesleri) |
| `js/alfabe.js` | Seviye 1 verisi: harf adları, sesler, örnek kelimeler (üretilir: `python3 tools/alfabe-uret.py`) |
| `js/dersler.js` | Ders motoru: ders ekranı, harf ekranı, mini sınav, kilit sistemi (`Dersler.ac(id)`) |
| `css/dersler.css` | Ders ekranı stilleri |
| `js/mufredat.js` | Seviye 2-3 verisi (üretilir: `python3 tools/mufredat-uret.py`) |
| `js/ses-dosyalari.js` | Hangi seslerin ses dosyası var (iş akışı üretir) |
| `tools/ses-listesi.json`, `tools/ses-uret.py` | Ses dosyası listesi ve Google Cloud TTS ile üretim |
| `js/ders.js` | Kelime ders sayfası ve Kendini dene (`Ders.ac(KELIME)`) |
| `js/oyun.js` | Bak & Yaz hafıza oyunu (`Oyun.ac()`) |
| `js/uygulama.js` | Uygulama kabuğu: alt menü ve ekranlar |

# Bak & Yaz hafıza oyunu (Pratik sekmesinde)

## Bölümler

- 30 bölüm, her bölümde 8 kelime (toplam 240 kelime).
- 1. bölüm 6 harfli, 2. bölüm 7 harfli, 3. bölüm 8 harfli, 4. bölüm 9 harfli kelimeler.
- 5-30. bölümler: 10, 11, 12 ve 13 harfli kelimeler karışık.
- Her bölümün içi kolaydan zora sıralı: hece sayısı, birlikte ses veren harfler ve okunmayan harflerden bir zorluk puanı hesaplanır.
- Telaffuz verisi CMU Pronouncing Dictionary'den gelir (sözlükte olmayan SANDCASTLE ve ONOMATOPOEIA için Cambridge Dictionary).

## Ders kilidi

Şu an **bütün dersler açık** (`js/dersler.js` içinde `const KILITLI = false;`). Mini sınav ve %80 sınırı yine çalışır; geçilen dersler ✅ olur.
**Play Store'a çıkmadan önce `KILITLI = true` yap:** dersler yeniden sırayla açılır, bir dersin açılması için önceki dersin sınavında en az %80 gerekir.

## Ses dosyaları

`tools/ses-uret.py` (GitHub Actions: `.github/workflows/ingilizce-ses.yml`, depo sırrı `GOOGLE_TTS_API_KEY`) Google Cloud Text-to-Speech Neural2 sesleriyle üretir:

| Klasör | İçerik | Aksan |
|---|---|---|
| `ses/us`, `ses/uk` | Tek tek sesler (fonemler), SSML IPA | ayrı ayrı |
| `ses/kelime/us`, `ses/kelime/uk` | Uygulamadaki ~477 kelime | ayrı ayrı |
| `ses/parca` | Hece ve harf grubu sesleri (~468), SSML IPA; dosya adı = vurgu işaretleri atılmış IPA'nın UTF-8 onaltılık kodu | yalnızca Amerikan |

Daha önce üretilen dosya yeniden üretilmez (`URET_HEPSI=1` ile hepsi yenilenir). Bunlar yapay seslerdir, insan kaydı değildir. Dosyası olmayan kelime telefonun o aksandaki sesiyle okunur; dosyası olmayan hece/harf grubu için İngilizce ses çalınmış gibi gösterilmez (hecede Türkçe yaklaşık okunuş, ekranda bunu söyleyen notla).

## Test ve yayın kontrolü

- `python3 tools/test-tarama.py 360` — 58 dersin bütün adımlarını ve sınavlarını, 262 kelimenin analiz sayfasını 360 px genişlikte açar; taşan öğe, sayfa hatası ya da geçilemeyen ders varsa hata verir.
- **Önbellek:** `index.html` içindeki CSS/JS bağlantıları dosya içeriğine göre `?v=…` etiketi taşır. Bir css/ ya da js/ dosyası değişince `python3 tools/surum.py` çalıştır; telefon yeni sürümü eski dosyalarla karıştırmaz. Ses üretim iş akışı bunu kendisi yapar.
- Kayıt bozulursa (yarım yazılmış ya da eksik alanlı kayıt) uygulama açılmaya devam eder; yalnızca bozuk alan sıfırlanır.
- Ses (seslendirme) ya da ses tanıma olmayan cihazda uygulama çalışır; mikrofon düğmesi kapanır ve nedeni yazılır.
- Uzun kelimeler (13 harfe kadar) 320 px ekranda bile tek satıra sığacak şekilde küçültülür.

## Kurallar

- Kartta İngilizce bir kelime **3 saniye** görünür; bu sırada ses yoktur, yalnızca halka ve sayaç geri sayar. Hazırsan karta dokunup erken kapatabilirsin.
- Kart kapanınca kaç harf olduğu yazar; alttaki kutulara kelimeyi yaz, **Kontrol Et**'e bas.
- Tek harf bile yanlışsa kutular kırmızı titrer, **1 can** gider ve kelime yeniden gösterilir.
- Her bölümde toplam **5 can** var (8 kelime boyunca). Canlar biterse doğru kelime gösterilir ve **bölüm baştan başlar**.
- Doğru yazınca kelimenin altında Türkçe anlamı turuncu, onun altında İngilizce okunuşu hecelere ayrılmış olarak (o-rınç) çıkar.
  - Sağ alt köşedeki 🔊 önce İngilizce okunuşu, sonra Türkçe anlamı seslendirir.
  - Sol alt köşedeki 📖 ders sayfasını açar. Üstte üç mod var: **Harf harf · Hece hece · Bütün kelime**.
    - **Harf harf** (yazılı, harf sesi çalınmaz): her harf ya da birlikte tek ses veren harf grubu (SH, CH, TH, PH, EE, OO, EA, IGH…) ayrı kartta; kartta IPA, dokununca Türkçe yaklaşık açıklama ve harfin alfabe adıyla bu kelimedeki sesinin farkı. Okunmayan harfler üstü çizili. "Sıradaki harf" ile sırayla ilerlenir; "Birleştir" harfleri adım adım birleştirir (C + A → CA, CA + T → CAT), sonra kelimeyi önce yavaş, sonra normal hızda çalar. Harf-ses eşleştirmesi her kelimenin kendi sözlük telaffuzundan yapılır (tools/harf.py).
    - **Bütün kelime**: heceler vurgulu hece turuncu olacak şekilde, IPA, yaklaşık okunuş ve anlam; normal ve yavaş dinleme.
    - **Hece hece** (aşağıdaki bölümler):
    - Kelime, Türkçe anlamı, IPA gösterimi ve vurgulu hece.
    - Hece kartları: üstte İngilizce harfler, ortada Türkçe yaklaşık okunuş, altta hecenin IPA'sı. Vurgulu hecede "VURGU" etiketi var. Karta dokununca yalnız o hece okunur.
    - "Hece hece": heceler sırayla parlayıp okunur, kartlar birleşir, sonra kelime İngilizce çalar. "Bütün kelime": yalnız İngilizce kelime. "Yavaş": daha yavaş okur, sonunda kelimeyi bir de normal hızda çalar.
    - "Harfler nasıl okunuyor?": her hecenin harf-ses açıklaması; birlikte tek ses veren harfler mor, okunmayanlar üstü çizili.
    - "Kendini dene": heceleri sıraya koy, dinlediğin heceyi seç, eksik harfi tamamla, doğru okunuşu seç ve (telefon destekliyorsa) mikrofonla söyle. Mikrofon adımı yalnızca telefonun ses tanımasının kelimeyi anlayıp anlamadığını gösterir; telaffuz puanı değildir.
  - Türkçe okunuşlar yaklaşıktır; İngilizce sesleri birebir karşılamaz.
- Bölüm bitince alttaki zıplayan okla sonraki bölüme geçilir.
- Yıldız: hatasız ve ipuçsuz 3, en çok 1 hata 2, daha fazlası 1. Puan kelime uzunluğuna göre artar.
- Altın: her doğru kelime +1, 3 yıldız +1 daha. **İpucu** (3 altın) bir harfi açar, **Geç** (2 altın) kelimeyi atlar.
- Seslendirme telefonun kendi metin okuma özelliğiyle çalışır.

## Ders sayfasını deneme

Oyunu açmadan herhangi bir kelimenin ders sayfası adres çubuğundan açılabilir: `https://kayakaspa-hub.github.io/carkci/bak-yaz/?ders=CAT`.
Oyunda olmayan deneme kelimeleri (CAT, DOG, SHIP, PHONE, TEACH, NIGHT, BOOK) `tools/deneme.txt` içindedir; oyundaki kelimeler de (ör. `?ders=CALENDAR`) açılır.

## Dosyalar

| Dosya | Görevi |
| --- | --- |
| `index.html` | Ekran iskeleti |
| `js/kelimeler.js` | 30 bölüm × 8 kelime: `['KELIME', 'anlamı', 'o-ku-nu-şu']` |
| `js/heceler.js` | Her kelimenin IPA'sı, vurgusu, zorluk puanı, heceleri ve açıklamaları (üretilir, elle düzenlenmez) |
| `tools/harf.py` | Harf harf modu: harfleri kelimenin sözlük telaffuzundaki seslerle eşleştirir |
| `tools/deneme.txt` | Yalnızca `?ders=` ile açılan deneme kelimeleri |
| `js/ayar.js` | Dış servis adresleri (gizli anahtar yok) |
| `js/telaffuz.js` | Telaffuz değerlendirme ekranı (Azure Speech ya da ses tanıma kontrolü) |
| `../sunucu/azure-token/` | Azure Speech belirteç sunucusu (Cloudflare Worker) ve kurulum adımları |
| `tools/analiz.py` | İngiliz IPA, yazım kalıpları, okunmayan harfler, düzensiz okuma |
| `tools/britfone/` | Britfone İngiliz telaffuz sözlüğünden seçim (MIT lisansı) |
| `tools/cumleler.txt`, `tools/duzensiz-elle.txt` | Örnek cümleler, elle yazılmış düzensiz okuma notları |
| `tools/sozluk.py` | CMU Pronouncing Dictionary'den hece, IPA, vurgu ve Türkçe yaklaşık okunuş üretir |
| `tools/heceler.txt` | Her kelimenin İngilizce hecelere bölünüşü (`GAR\|DEN`) |
| `tools/hece-elle.txt` | Kurala uymayan heceler için elle yazılmış açıklamalar |
| `tools/hece-uret.py` | Hepsini üretir ve her bölümün içini kolaydan zora sıralar: `pip install cmudict && python3 tools/hece-uret.py` |
| `manifest.webmanifest`, `icons/` | Ana ekrana ekleme ve logo |
