# Işık Ustası

Aynalarla oynanan bir ışık bulmacası. Aynaları döndür, lazer ışınlarını yansıt ve bütün kristalleri kendi renginde yak.

Oyna: https://kayakaspa-hub.github.io/carkci/

## Kurallar

- Lazerler sabit bir yöne kırmızı, mavi ya da sarı ışık gönderir.
- **Aynaya dokun:** Ayna 90° döner (`/` ↔ `\`) ve ışığı başka yöne yansıtır.
- Her kristal **kendi renginde** yanmalı. Işıklar karışır: kırmızı + mavi = mor, mavi + sarı = yeşil, kırmızı + sarı = turuncu.
- Kristaller şeffaftır; ışık içinden geçip yoluna devam eder. Fazladan bir ışık kristalin rengini bozar.
- **Cıvatalı ayna:** Kilitli, döndürülemez.
- **Bölücü cam:** Işığın bir kısmı düz geçer, bir kısmı yansır. O da dokununca döner.
- Duvarlar ve lazer gövdeleri ışığı durdurur.
- En az dokunuşla bitirirsen 3 yıldız alırsın.
- **Sen çöz:** Oyun çözümü adım adım oynar. Ekrana dokunursan durur. Bu şekilde çözülen bölüme yıldız verilmez (🔑), ama sonraki bölümün kilidi açılır.

## Dosyalar

| Dosya | Görevi |
| --- | --- |
| `index.html` | Ekran düzeni ve stiller |
| `js/engine.js` | Işın izleme, renk karışımı, çözüm arama |
| `js/game.js` | Çizim, animasyon, ses, dokunma, geri al, ipucu, sen çöz, ilerleme kaydı |
| `js/levels.js` | Bölümler (otomatik üretilir) |
| `tools/bolum-uret.js` | Bölüm üretici ve doğrulayıcı |

## Bölüm üretme

`node tools/bolum-uret.js`

Üretici aynaları rastgele bir çözüm yönelimiyle yerleştirir, ışınları izler ve kristalleri ışığın geçtiği yerlere oradaki renk karışımıyla koyar. Sonra aynaların bütün yönelim kombinasyonlarını deneyerek her çözümü bulur ve mümkün olduğunca **tek çözümlü** bölümleri seçer. En az hamle sayısı, başlangıçtan en yakın çözüme olan dokunuş sayısıdır. Bölüm planı (ızgara boyutu, lazer renkleri, ayna/bölücü/kristal/duvar sayıları) dosyanın başındaki `PLAN` listesindedir.

## Yol haritası

- [x] 1. aşama: 20 bölüm, renk karışımı, bölücü cam, kilitli ayna, ipucu, sen çöz, yıldızlar
- [ ] 2. aşama: 100+ bölüm, bölüm kademeleri, yeni parçalar (renk filtresi, prizma, ışık kapısı)
- [ ] 3. aşama: Maskot, ses ve görsel cila, ayarlar
- [ ] 4. aşama: Capacitor ile Android, ikon, imzalı AAB, Play Store kapalı testi
