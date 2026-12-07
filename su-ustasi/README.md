# Su Ustası

Vanaları doğru dizip suyu doğru depolara ulaştırdığın bir mantık oyunu.

Oyna: https://kayakaspa-hub.github.io/carkci/su-ustasi/

## Kurallar

- Üstteki **Ana Vana** açılınca kaynak, bölümde yazan miktarda su verir; su borulardan aşağı akar.
- Vanalar karışık yerlerde: **yeşil** (açık) vana suyu geçirir, **kırmızı** (kapalı) vana keser.
- **İki vanaya sırayla dokun**, yerleri değişsin. Vana sayısı sabit; yalnızca yerleri değişir. Kilitli (asma kilitli) vanalar yerinden oynamaz.
- Su bir kavşakta açık yollar arasında **eşit** bölünür. Hiç açık yol yoksa orada durur.
- Depo dolunca fazlası, varsa ve vanası açıksa **taşma borusundan** yandaki depoya akar; yoksa depo taşar.
- **Görev:** her depo tam hedef seviyesinde olmalı. Hedefi 0 olan (✕) depoya bir damla bile girerse ya da bir depo taşarsa bölüm başarısız olur; su boşalır, vanaları yeniden dizersin.
- Yıldızlar: en az hamleyle ve ilk denemede 3 yıldız; en az +2 hamle ve en çok 1 başarısız denemeyle 2 yıldız. İpucu kullanılırsa en çok 2 yıldız.
- İpucu, yerini değiştirmen gereken iki vanayı parlatır. Geri al son değişikliği geri alır.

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

Her bölüm için depolar alt sırada dizilir, üstlerine kesişmeyen bir boru ağacı kurulur, vana yuvaları ve taşma boruları eklenir. Rastgele bir doğru dizilimin sonucu depo hedefleri olur. Ardından bütün açık/kapalı dizilimler denenir: 30 bölümün hepsinin **tek bir çözümü** var. En az hamle, başlangıçtan çözüme gereken yer değiştirme sayısıdır; doğrulayıcı ipucunu takip ederek her bölümü baştan sona çözer. Zorluk planı (depo, vana, taşma, kilit sayısı, hamle aralığı) dosyanın başındaki `PLAN` listesindedir.
