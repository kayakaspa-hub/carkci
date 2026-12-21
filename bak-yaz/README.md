# Pingoli (İngilizce Telaffuz)

Sıfırdan Amerikan İngilizcesi okuma ve telaffuz uygulaması. Logo: icons/pingo-256.png (kaynak: malzeme/logo/pingoli-kaynak.png, yazı: malzeme/logo/pingoli-yazi-uret.py). Adres: https://kayakaspa-hub.github.io/carkci/bak-yaz/

## Şu anki durum (17 Aralık 2026)

Uygulama baştan, adım adım yeniden kuruluyor. Şimdilik yalnızca:

- **Alt menü:** Ana Sayfa · Kelimeler · Pratik · İlerleme
- **Ana Sayfa:** en üstte **ALFABE** kartı (harf küpleri görseli). Karta dokununca **Alfabe** sayfası açılır: 26 harf, bulmaca tablosu gibi eşit kare kutularda (4 sütun); her kutuda büyük harf ve altında Türkçe okunuşu. Harfe dokununca harfin İngilizce adı Amerikan sesiyle okunur.
- **HARFLERİN SESLERİ** kartı (Alfabe ile 2 harfli heceler arasında): 26 harf ızgarası, her kutuda harf ve kelime içindeki seslerinin Türkçe okunuşları; harfe dokununca **harf sayfası** (`#h-A`): harfin adı, açıklama, her ses için başlık (Türkçe okunuş, IPA, nasıl çıkarılır) ve en fazla 6 örnek kelime (harften önce yeşil, harf turuncu, sonra mavi; Türkçe okunuşta aynı renkler; okunmayan harf gri ve üstü çizili), önceki/sonraki harf düğmeleri. Veri `js/harfsesleri.js`; `malzeme/tools/harf-sesi-uret.py` sesleri `malzeme/js/alfabe.js`'ten alır, örnek kelimelerde harfin TEK BAŞINA o sesi verdiğini CMU + hizalamayla doğrular. Türkçe yazımda /æ/ (CAT) **ä**, /ɪ/ (SIT) **ė** ile yazılır.
- **2 HARFLİ HECELERİN OKUNUŞU** kartı (Alfabe kartıyla aynı boyda): yan yana gelip **tek ses** veren harf ikilileri, **76 kutu**, ses sayısına göre 3 başlıkta (ünlü/ünsüz gibi kategoriler yok): **tek sesi olanlar** (39, alfabetik), **iki sesi olanlar** (TH, WH, GH, SS, AI, OA, OW, EY, UI; her satırda 2 ikili), **üç ve dört sesi olanlar** (CH, EA, OO, OU, IE, EI; her satır bir ikili, 3'lü daha büyük kutular). Aynı ikilinin sesleri renkle ayrılır: 1. ses mor, 2. mavi, 3. yeşil, 4. pembe (yalnız OU). Kutuda ikili, Türkçe yaklaşık okunuşu ve örnek kelime sayısı; okunmayan harf üstü çizili. **Kutuya dokununca o sesin örnek kelimeler sayfası açılır** (`#k-<bölüm>-<sıra>`): en fazla 10 yaygın kelime, her biri Türkçe okunuşuyla; kelimede ikiliden önceki harfler yeşil, ikili turuncu, sonraki harfler mavi, Türkçe okunuşta da aynı renkler; dokununca Amerikan sesiyle okunur. Kelimeler wordfreq sıklık listesi + Webster (1934) sözlüğünün küçük harfli kelimelerinden (özel isim ve çekimli biçimleri eler) seçilir, engel listesi argo/kaba/şiddet kelimelerini çıkarır, aynı kökten kelimeler tekrar etmez; her kelime CMU ile doğrulanır. Nadir seslerde 10'dan az kelime olabilir (örn. GH 'f': yalnız COUGH). Üretim için `pip install wordfreq english-words cmudict` gerekir. Bir ses her yerde aynı Türkçe harflerle yazılır (/ɪ/ ė, /oʊ/ ou, /ɔ/ o, /ɝ/ ır, TH'nin iki sesi th). Dokununca örnek kelime Amerikan sesiyle okunur. QU, EU (Avrupa'daki gibi /jʊ/) ve Amerikan AR/OR iki ses verdiği için yok. Veri `js/ikililer.js`; `malzeme/tools/ikili-uret.py` CMU sözlüğü ve harf-ses hizalamasıyla her kutuyu doğrular, Türkçe okunuşlar uyuşmazsa ya da bir ikili iki bölüme dağılırsa hata verir.
- **Kendini Sına** (2 harfli heceler sayfasının en altındaki buton, `js/sinav.js`): oyun tarzı sınav — 10 soru, 3 can, seri bonusu (3+ seride +5), sonuçta 1–3 yıldız, en yüksek puan ve yanlış yapılan ikililer telefonda saklanır (`ingtel-sinav-ikili`); yanlış yapılanlar sonraki oyunlarda daha sık gelir. İlk 4 soru tek sesli ikililerden. 7 soru türü: dinle ve bul, eksik ikili, nasıl okunur, Türkçe okunuştan kelime, okunmayan harf, farklı olanı bul, aynı mı farklı mı. Sorular yalnızca doğrulanmış veriden üretilir ve o sesin örnek kelimelerinden rastgele seçer; her sorunun tek doğru cevabı olur (dinlemede aynı sesi veren ikililer, eksik ikilide yerine konunca sözlükte gerçek kelime oluşturanlar, okunmaz sorusunda okunmayan başka harfler şık olmaz).
- Kelimeler, Pratik, İlerleme: **"Yapım aşamasında"**
- **Yalnızca Amerikan İngilizcesi** öğretilir. Telefonda Amerikan (en-US) sesi yoksa başka aksanla okunmaz; kullanıcıya nedeni yazılır.
- Uygulama adı **İngilizce Telaffuz**, logosu (`icons/logo.svg`: mor zeminde beyaz konuşma balonu, içinde "Aa", yanında turuncu ses dalgaları; PNG'ler `rsvg-convert` ile üretildi) ve telefona ekleme (`manifest.webmanifest`)
- **Ana sayfanın en üstünde uygulama kartı:** logo, ad, kısa açıklama ve öğrenme sırası (1 Alfabe · 2 Harf sesleri · 3 İkili harfler)

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Uygulama kabuğu ve alt menü |
| `css/tema.css` | Renkler, yazı tipi, alt menü, "Yapım aşamasında" görünümü |
| `js/uygulama.js` | Sayfa geçişi (#ana, #alfabe, #kelimeler, #pratik, #ilerleme); telefonun geri tuşu önceki sayfaya döner |
| `js/alfabe.js` | 26 harf ve Türkçe okunuşları |
| `js/ikililer.js` | 2 harfli hecelerin (tek ses veren ikililer) verisi — üretilir, elle değiştirilmez |
| `js/ses.js` | Seslendirme (yalnızca en-US) ve kısa bilgi mesajı |

Önceki sürümün dersleri, ekranları, Bak & Yaz oyunu ve bütün kodu silindi; hepsi git geçmişinde duruyor
(son tam sürüm: `2048baf` commit'i).

## Saklanan malzeme (`malzeme/`)

Uygulama şu an bunları **kullanmıyor**; yeni adımlarda hazır malzeme olarak kullanılabilir:

| Yer | İçerik |
|---|---|
| `malzeme/js/heceler.js` | 262 kelimenin analizi: Amerikan IPA (CMU), İngiliz IPA (Britfone), heceler, vurgu, harf-ses eşleşmesi, okunmayan harfler, düzensiz okuma notları, örnek cümle |
| `malzeme/js/kelimeler.js` | 240 kelime ve Türkçe anlamları (30 bölüm × 8) |
| `malzeme/js/alfabe.js` | 26 harfin adı (US/UK IPA) ve kelime içindeki sesleri, örnekleriyle |
| `malzeme/js/mufredat.js`, `bolumler.js` | Önceki 84 dersin içeriği ve 5 bölümlük düzen |
| `malzeme/js/ses-dosyalari.js` | Üretilmiş ses dosyalarının listesi (şu an boş) |
| `malzeme/tools/` | Üretim ve doğrulama araçları: `sozluk.py` (CMU), `harf.py` (harf-ses hizalama), `analiz.py` (Britfone, kalıplar), `hece-uret.py`, `alfabe-uret.py`, `mufredat-uret.py`, `ses-uret.py` (Google Cloud TTS) |

Araçlar `malzeme/` klasöründen çalıştırılır, örneğin: `cd malzeme && python3 tools/hece-uret.py`.
Ses üretimi: `.github/workflows/ingilizce-ses.yml` (depo sırrı `GOOGLE_TTS_API_KEY`) çıktıyı `malzeme/ses/` içine yazar.
Telaffuz puanı için Azure belirteç sunucusu: depo kökünde `sunucu/azure-token/`.

## Kurallar

- Değişiklikler küçük adımlarla ve onayla yapılır.
- API anahtarları uygulamaya konmaz (GitHub sırları / sunucu tarafında kalır).
- Gerçek olmayan ses kaydı, test sonucu veya telaffuz puanı gösterilmez.

## İngilizce Kitaplar (şimdilik kaldırıldı)
Aralık 2026'da denenen kitaplık ve yaprak çevirmeli okuyucu ana sayfadan kaldırıldı; daha iyisi yapılınca yeniden kullanılmak üzere saklanıyor:
`malzeme/kitap/kitap.js` (okuyucu), `malzeme/kitap/kitaplar.js` (3 hikâye), `malzeme/tools/kitap-uret.py` (üretici). Cümle sesleri `ses/cumle/` altında duruyor.
