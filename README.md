# Çarkçı

Dişli çarklarla oynanan bir bulmaca oyunu. Her çarkın renkli ibresini, aynı renkteki hedef noktaya getir.

## Kurallar

- Bir çarka dokununca çark **bir diş** saat yönünde döner.
- O çarka geçmiş komşu çarklar **bir diş ters yöne** döner. Daha uzaktaki çarklar dönmez.
- Diş sayısı az olan çark, bir dişte daha büyük açıyla döner (6 dişli çark 60°, 12 dişli çark 30°).
- Kilit işaretli çarklara dokunulamaz. Onları yalnızca komşuları çevirebilir.
- Bütün ibreler hedefe gelince bölüm biter. En az hamleyle bitirirsen 3 yıldız alırsın.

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

Araç, üst üste binen çarkları yakalar. Her bölümü çözülmüş durumdan geriye karıştırarak kurduğu için her bölüm kesin çözülebilir. En az hamle sayısını da kendisi hesaplar.

## Yol haritası

- [x] 1. aşama: Prototip. Çark motoru, animasyon, hamle sayacı, geri al, ipucu, 10 bölüm
- [ ] 2. aşama: Otomatik bölüm üretici ile 50+ bölüm, paslı çark, kayış
- [ ] 3. aşama: Ses ve görsel cila, ayarlar, gece modu
- [ ] 4. aşama: Capacitor ile Android, ikon, imzalı AAB, Play Store kapalı testi
