# Ebru Ustası

Türk ebru sanatından doğan bir bulmaca oyunu. Hedef deseni, kartları **doğru sırayla** oynayarak teknede yeniden yarat.

Oyna: https://kayakaspa-hub.github.io/carkci/

## Kurallar

- Sağ üstte hedef desen var (dokununca büyür).
- Alttaki kartlara dokun. Her kart teknede belli bir yerde belli bir iş yapar:
  - **Damla / Serpme:** Boya damlatır. Yeni damla, altındaki boyayı iterek açılır.
  - **İğne:** Tek bir çizgi boyunca boyayı çeker.
  - **Dikey / Yatay tarak:** Paralel dişlerle boyayı tarar.
  - **Gelgit:** Dişleri sırayla bir ileri bir geri çeker.
  - **Dalga:** Boyayı dalgalandırır.
  - **Burgu:** Merkezine yakın boyayı daha çok döndürür.
- Asıl sır **sıra**: önce damlatıp sonra tararsan damla uzar; önce tarayıp sonra damlatırsan yuvarlak kalır.
- Her kartı kullanmak zorunda değilsin; bazıları tuzaktır.
- Benzerlik çubuğu canlı gösterir. %80 = 1 yıldız, %90 = 2 yıldız, %98 = 3 yıldız (otomatik biter). %80'i geçince "Bitir" ile daha az yıldızla da bitirebilirsin.
- Bölüm bitince alttaki zıplayan ok bir sonraki bölüme geçirir.
- **İpucu** sıradaki doğru kartı parlatır. **Sen çöz** bölümü kartları oynayarak gösterir (yıldız verilmez, 🔑).

## Nasıl çalışıyor?

Her araç, boyayı yırtmadan esneten tersinir bir matematiksel dönüşümdür. Bir pikselin rengi, hamleler sondan başa doğru geri alınarak bulunur: piksel geriye taşınır; yolda bir damlanın içine düşerse o damlanın rengini alır.

| Dosya | Görevi |
| --- | --- |
| `index.html` | Ekran düzeni ve stiller |
| `js/engine.js` | Ebru dönüşümleri, piksel rengi, benzerlik ölçümü |
| `js/game.js` | Tekne çizimi, animasyon, kartlar, ses, ipucu, sen çöz, ilerleme kaydı |
| `js/levels.js` | Bölümler (araç tarafından yazılır) |
| `tools/bolum-uret.js` | Bölüm tasarımları ve doğrulayıcı |

## Bölüm ekleme

Bölümler `tools/bolum-uret.js` içinde elle tasarlanır (kartlar + doğru sıra). `node tools/bolum-uret.js` çalıştırınca doğrulayıcı:

- çözüm kartlarının **bütün sıralamalarını** dener ve 3 yıldız verenleri kaydeder (her bölümde şu an tek doğru sıra var),
- yanlış sıraların en iyisinin kaç puan aldığını raporlar,
- tuzak kartların çözüme karışınca deseni gerçekten bozduğunu kontrol eder.

## Yol haritası

- [x] Eğlence testi: 10 bölüm, 8 araç
- [ ] Beğenilirse: 100+ bölüm, geleneksel motifler (lale, gelgit, hatip, şal, kumlu), serbest çizim modu ve duvar kâğıdı olarak kaydetme
- [ ] Maskot, ses ve görsel cila
- [ ] Capacitor ile Android, Play Store

Önceki denemeler (Çarkçı, Işık Ustası, Halka Çöz) git geçmişinde duruyor.
