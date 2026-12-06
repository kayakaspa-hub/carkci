# Çarkçı

Dişli çarklarla oynanan bir bulmaca oyunu. Her çarkın renkli ibresini, aynı renkteki hedef noktaya getir.

## Kurallar

- **Krank:** Kollu çark. Oyuncu yalnızca onu çevirir: **Sola çevir / Sağa çevir** butonlarıyla ya da krankın sol/sağ yarısına dokunarak. Her hamle 1 diş.
- Gerçek dişliler gibi bağlı bütün çarklar birlikte döner, her geçişte yön değişir. Küçük çark bir dişte daha büyük açıyla döner.
- **Mandallı çark** (gri, oklu): Sadece ok yönünde döner. Ters yöne itilirse boşa kayar; kendisi durur ve arkasındaki çarkları döndürmez.
- **Eksik dişli çark:** Bir bölümünde diş yoktur. Dişsiz kısım komşusuna denk gelince o iki çark birbirini döndürmez. Bu yüzden hamle sırası önemlidir.
- Bütün ibreler hedefe gelince bölüm biter. En az hamleyle bitirirsen 3 yıldız alırsın.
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

1. `tools/bolum-uret.js` içindeki `DUZENLER` listesine yeni düzen ekle (`t` diş sayısı, `p` bağlı olduğu çark, `a` açı, `krank`, `mandal: 1 / -1`, `eksik: [ilk diş, adet]`).
2. `node tools/bolum-uret.js` çalıştır.

Araç, üst üste binen çarkları ve halka şeklinde bağlanmış çarkları yakalar. Bütün durumların hamle grafiğini çıkarıp hedeften geriye tarar. Böylece her bölüm kesin çözülebilir ve en az hamle sayısı kesin olarak bilinir. Mümkün olduğunda yön değiştirmeyi en çok gerektiren başlangıç seçilir.

## Yol haritası

- [x] 1. aşama: Prototip. Krank, mandallı ve eksik dişli çarklar, animasyon, hamle sayacı, geri al, ipucu, sen çöz, 10 bölüm
- [ ] 2. aşama: Otomatik bölüm üretici ile 50+ bölüm, paslı çark, kayış
- [ ] 3. aşama: Ses ve görsel cila, ayarlar, gece modu
- [ ] 4. aşama: Capacitor ile Android, ikon, imzalı AAB, Play Store kapalı testi
