# Çarkçı

Dişli çarklarla oynanan bir bulmaca oyunu. Her çarkın renkli ibresini, aynı renkteki hedef noktaya getir.

## Kurallar

- **Dokun:** Çark 1 diş saat yönünde döner. Gerçek dişlilerdeki gibi ona dişleriyle bağlı **bütün** çarklar da birlikte döner ve her geçişte yön değişir.
- **Basılı tut:** Çark yerinden kalkar ve zincirden ayrılır. Kalkık çark dönmez ve hareketi iletmez. Tekrar dokununca yerine oturur.
- Diş sayısı az olan çark bir dişte daha büyük açıyla döner (6 dişli çark 60°, 12 dişli çark 30°).
- Kilit işaretli çarklar yerinden kaldırılamaz.
- Bütün çarklar yerindeyken bütün ibreler hedefe gelirse bölüm biter. Kaldırma ve indirme de hamle sayılır. En az hamleyle bitirirsen 3 yıldız alırsın.
- **Sen çöz:** Oyun en kısa çözümü adım adım oynar. Ekrana dokunursan durur. Bu şekilde çözülen bölüme yıldız verilmez (🔑), ama sonraki bölümün kilidi açılır.

## Çalıştırma

Kurulum gerekmez. `index.html` dosyasını tarayıcıda açman yeterli.
GitHub Pages açılırsa telefondan da oynanabilir.

## Dosyalar

| Dosya | Görevi |
| --- | --- |
| `index.html` | Ekran düzeni ve stiller |
| `js/engine.js` | Oyun kuralları, çark yerleşimi ve en kısa çözüm (BFS) |
| `js/game.js` | Çizim, animasyon, ses, dokunma, geri al, ipucu, ilerleme kaydı |
| `js/levels.js` | Bölümler (otomatik üretilir) |
| `tools/bolum-uret.js` | Bölüm üretici ve doğrulayıcı |

## Bölüm ekleme

1. `tools/bolum-uret.js` içindeki `DUZENLER` listesine yeni düzen ekle (`t` diş sayısı, `p` bağlı olduğu çark, `a` açı).
2. `node tools/bolum-uret.js` çalıştır.

Araç, üst üste binen çarkları yakalar. Hedeften geriye doğru tüm durumları tarar. Böylece her bölüm kesin çözülebilir ve en az hamle sayısı kesin olarak bilinir. 2. bölümden itibaren yalnızca çevirerek çözülemeyen başlangıçlar seçilir, yani kaldırmak gerekir.

## Yol haritası

- [x] 1. aşama: Prototip. Gerçek dişli fiziği, kaldırma/indirme, animasyon, hamle sayacı, geri al, ipucu, sen çöz, 10 bölüm
- [ ] 2. aşama: Otomatik bölüm üretici ile 50+ bölüm, paslı çark, kayış
- [ ] 3. aşama: Ses ve görsel cila, ayarlar, gece modu
- [ ] 4. aşama: Capacitor ile Android, ikon, imzalı AAB, Play Store kapalı testi
