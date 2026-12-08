# Su Ustası

Vanaları doğru dizip suyu doğru depolara ulaştırdığın bir mantık oyunu.

Oyna: https://kayakaspa-hub.github.io/carkci/su-ustasi/

## Kurallar

- Üstteki **Ana Vana** açılınca kaynak, bölümde yazan miktarda su verir; su borulardan aşağı akar.
- **Vanaya dokun**, kolu 90° döner: yeşil açık (suyu geçirir), kırmızı kapalı (keser). Vanalar gerçek tesisattaki gibi yerinde durur. **Paslı** vanalar dönmez.
- **Üç yollu vana** (mavi, oklu) bir kavşakta suyun tamamını sola ya da sağa yollar; dokununca yön değişir.
- Su bir kavşakta açık yollar arasında **eşit** bölünür. Hiç açık yol yoksa orada durur.
- Depo dolunca fazlası, varsa ve vanası açıksa **taşma borusundan** yandaki depoya akar; yoksa depo taşar.
- **Görev:** her depo tam hedef seviyesinde olmalı. Hedefi 0 olan (✕) depoya su girerse, bir depo taşarsa ya da hedef tutmazsa deneme başarısız olur; su boşalır.
- **3 deneme hakkı** var. Yıldız = kalan hak: ilk denemede 3, ikincide 2, üçüncüde 1. Haklar biterse bölüm baştan başlar. İpucu kullanılırsa en çok 2 yıldız.
- İpucu çevrilmesi gereken bir vanayı parlatır. Geri al son çevirmeyi geri alır.

## Dosyalar

| Dosya | Görevi |
| --- | --- |
| `index.html` | Ana menü, bölüm seçimi, oyun ekranı ve stiller |
| `js/motor.js` | Su akışı kuralları, başarı kontrolü, çözüm arama, ipucu |
| `js/oyun.js` | Çizim (metalik borular, akan su, dolan depolar), animasyon, ses, dokunma, kayıt |
| `js/bolumler.js` | 30 bölüm (araç tarafından yazılır) |
| `tools/bolum-uret.js` | Bölüm üretici ve doğrulayıcı |

## Bölüm üretme

`node tools/bolum-uret.js`

Her bölüm için depolar alt sırada dizilir, üstlerine kesişmeyen bir boru ağacı kurulur, vana yuvaları ve taşma boruları eklenir. Kavşaklara üç yollu vanalar konur, bazı vanalar paslı (sabit) olur. Rastgele bir doğru durumun sonucu depo hedefleri olur. Ardından vanaların bütün açık/kapalı kombinasyonları denenir ve çözümü az olan ağlar seçilir (30 bölümün 24'ünün tek çözümü var, en çok 4). Başlangıç durumu çözümden yeterince uzak ve başarısız bir durumdur; doğrulayıcı ipucunu takip ederek her bölümü çözer. Zorluk planı dosyanın başındaki `PLAN` listesindedir.
