# İngilizce Telaffuz

Sıfırdan İngilizce okuma ve telaffuz uygulaması. Adres: https://kayakaspa-hub.github.io/carkci/bak-yaz/

## Şu anki durum (17 Aralık 2026)

Uygulama baştan, adım adım yeniden kuruluyor. Şimdilik yalnızca:

- **Alt menü:** Ana Sayfa · Kelimeler · Pratik · İlerleme
- **Ana Sayfa:** en üstte **ALFABE** kartı (harf küpleri görseli). Karta dokununca **Alfabe** sayfası açılır: 26 harf, bulmaca tablosu gibi eşit kare kutularda (4 sütun); her kutuda büyük harf ve altında Türkçe okunuşu. Harfe dokununca harfin İngilizce adı Amerikan sesiyle okunur.
- **2 HARFLİ HECELERİN OKUNUŞU** kartı (Alfabe kartıyla aynı boyda): yan yana gelip **tek ses** veren 64 harf ikilisi, 8 başlıkta — ünsüz ikilileri (SH, CH, TH ×2, PH, WH, CK, NG, GH), biri okunmayan ikililer (KN, WR, MB, GN; okunmayan harf üstü çizili), çift harfler (LL, SS, FF, ZZ, TT, PP), sesli ikilileri (AI, AY, EE, EA ×2, OA, OO ×2, OW ×2, OU, OI, OY, AW, AU, EW, IE, UE), R'li sesler (ER, IR, UR); ayrıca daha az görülenler: ünsüz (SC, GU, GH, RH, PS), çift harf (BB, DD, GG, MM, NN, RR, CC), sesli (EY ×2, EI ×2, IE, EA, UI, OE, UY, OU ×2, OO) — toplam 64 kutu. Her kutuda 4 satır: ikili, Türkçe yaklaşık okunuşu, örnek kelime (ikilisi turuncu) ve örnek kelimenin Türkçe okunuşu (aynı ses turuncu). Bir ses her yerde aynı Türkçe harflerle yazılır (/ɪ/ ė, /oʊ/ ou, /ɔ/ o, /ɝ/ ır, TH'nin iki sesi th); üretim aracı ikilinin okunuşu kelimenin okunuşunda birebir geçmiyorsa hata verir; dokununca örnek kelime Amerikan sesiyle okunur. QU iki ses (/kw/) verdiği için yok. Veri `js/ikililer.js`, `malzeme/tools/ikili-uret.py` ile CMU sözlüğü ve harf-ses hizalamasıyla doğrulanarak üretilir.
- Kelimeler, Pratik, İlerleme: **"Yapım aşamasında"**
- **Yalnızca Amerikan İngilizcesi** öğretilir. Telefonda Amerikan (en-US) sesi yoksa başka aksanla okunmaz; kullanıcıya nedeni yazılır.
- Uygulama adı, logosu (`icons/`) ve telefona ekleme (`manifest.webmanifest`)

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
