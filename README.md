# Halka Çöz

Kelepçelerle birbirine takılmış renkli halkaları tek tek kurtardığın bir bulmaca oyunu.

Oyna: https://kayakaspa-hub.github.io/carkci/

## Kurallar

- Halkalar kelepçelerle birbirine takılı. **Kelepçe, kendi rengindeki halkaya aittir** ve komşu halkayı tutar.
- **Bir halkaya dokun:** Halka saat yönünde döner. Açıklığı kendisini tutan bir kelepçeye gelince kelepçeden kayıp kurtulur, kelepçe düşer.
- Kendi kelepçesi hâlâ başka bir halkayı tutan halka **kilitlidir**, dönemez. Kilitli halkaya dokunmak hata sayılır.
- **Kapalı halkaların** açıklığı yoktur. Tuttukları halkalar kurtulunca kendiliğinden uçarlar.
- Hiçbir bağı kalmayan halka uçup gider. Bütün halkalar gidince bölüm biter.
- Yıldızlar hataya göre: hatasız 3 yıldız, 1-2 hata 2 yıldız, daha fazlası 1 yıldız.
- Bölüm bitince alttaki zıplayan ok bir sonraki bölüme geçirir.
- **Sen çöz:** Oyun bölümü kendisi çözer. Ekrana dokunursan durur. Bu şekilde çözülen bölüme yıldız verilmez (🔑), ama sonraki bölümün kilidi açılır.

## Dosyalar

| Dosya | Görevi |
| --- | --- |
| `index.html` | Ekran düzeni ve stiller |
| `js/engine.js` | Oyun kuralları (dokunma, kilit, kelepçe düşmesi, halka uçması) ve çözücü |
| `js/game.js` | Çizim, animasyonlar, ses, dokunma, geri al, ipucu, sen çöz, ilerleme kaydı |
| `js/levels.js` | Bölümler (otomatik üretilir) |
| `tools/bolum-uret.js` | Bölüm üretici ve doğrulayıcı |

## Bölüm üretme

`node tools/bolum-uret.js`

Halkalar petek düzeninde rastgele büyüyen bir küme olarak yerleşir. Komşular arasına kelepçeler konur; her kelepçenin sahibi rastgele bir sıraya göre seçildiği için kilit döngüsü oluşmaz ve her bölüm kesin çözülebilir. Üretici her bölüm için çok sayıda aday dener; başlangıçta serbest halkası az ve kilit zinciri derin olanları seçer. Bölüm boyutları dosyanın başındaki `BOYUTLAR` listesindedir (şu an 3'ten 48 halkaya, 30 bölüm).

## Yol haritası

- [x] 1. aşama: 30 bölüm, kilit ve kapalı halka, animasyonlar, ses, ipucu, sen çöz, yıldızlar, hareketli sonraki-bölüm oku
- [ ] 2. aşama: 100+ bölüm, zorluk kademeleri, toplanabilir objeler, güçlendirmeler
- [ ] 3. aşama: Maskot, puan, ayarlar, görsel cila
- [ ] 4. aşama: Capacitor ile Android, ikon, imzalı AAB, Play Store kapalı testi

Önceki denemeler (Çarkçı ve Işık Ustası) git geçmişinde duruyor.
